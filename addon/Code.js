/**
 * Travel Shield: Google Calendar add-on (Apps Script).
 *
 * What it does:
 * - Hourly, looks for flight events in the user's primary calendar.
 * - For each new trip, adds a few short "prep" reminder events before departure.
 * - When the user opens a flight event, shows the personalized checklist.
 *
 * All state lives in this user's UserProperties. Nothing is sent anywhere else.
 */

var PRIVACY_URL = 'https://sabvl67.github.io/travel-shield/privacy.html'; // update when a custom domain is connected
var SCAN_DAYS_AHEAD = 365;
var SAME_TRIP_DAYS = 2;      // connecting flights within this many days = same departure
var RETURN_WINDOW_DAYS = 120; // a flight home within this window ends the trip
// Only these event fields are ever read. No descriptions, attendees or locations.
var EVENT_FIELDS = 'id,summary,start,status,eventType,extendedProperties';
var CAT_ORDER = ['Destination', 'Phone', 'Money', 'Accounts', 'After you return'];

/* ---------------- Storage ---------------- */

function props_() { return PropertiesService.getUserProperties(); }

function getJson_(key, fallback) {
  var raw = props_().getProperty(key);
  return raw ? JSON.parse(raw) : fallback;
}
function setJson_(key, value) { props_().setProperty(key, JSON.stringify(value)); }

function getProfile_() {
  return getJson_('profile', { home: '', phone: '', banks: [], services: [], auto: true, setupDone: false });
}

function getTrip_(id) { return getJson_('trip:' + id, null); }
function saveTrip_(trip) { setJson_('trip:' + trip.id, trip); }
function deleteTrip_(id) { props_().deleteProperty('trip:' + id); }

function allTrips_() {
  var all = props_().getProperties();
  return Object.keys(all)
    .filter(function (k) { return k.indexOf('trip:') === 0; })
    .map(function (k) { return JSON.parse(all[k]); })
    .sort(function (a, b) { return a.start < b.start ? -1 : 1; });
}

function findTripByEvent_(eventId) {
  var trips = allTrips_();
  for (var i = 0; i < trips.length; i++) {
    if (trips[i].flightIds.indexOf(eventId) !== -1) return trips[i];
  }
  return null;
}

function getIgnored_() { return getJson_('ignored', []); }

function tz_() { return props_().getProperty('tz') || Session.getScriptTimeZone(); }

function saveTz_(e) {
  var id = e && e.commonEventObject && e.commonEventObject.timeZone && e.commonEventObject.timeZone.id;
  if (id) props_().setProperty('tz', id);
}

/* ---------------- Dates ---------------- */

function today_() { return Utilities.formatDate(new Date(), tz_(), 'yyyy-MM-dd'); }

function addDays_(ymd, n) {
  var d = new Date(ymd + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function daysBetween_(a, b) {
  return Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 86400000);
}

function eventDate_(ev) {
  if (ev.start.date) return ev.start.date;
  return Utilities.formatDate(new Date(ev.start.dateTime), tz_(), 'yyyy-MM-dd');
}

function startMs_(ev) {
  return new Date(ev.start.dateTime || ev.start.date + 'T00:00:00Z').getTime();
}

function prettyDate_(ymd) {
  return Utilities.formatDate(new Date(ymd + 'T12:00:00Z'), 'UTC', 'EEE, MMM d');
}

/* ---------------- Detection ---------------- */

function isFlight_(ev) {
  var s = ev.summary || '';
  return /\bflights?\b|✈|\bfly(ing)? to\b/i.test(s);
}

function isOurs_(ev) {
  return !!(ev.extendedProperties && ev.extendedProperties.private &&
    ev.extendedProperties.private.travelShield);
}

function destFrom_(ev) {
  var s = ev.summary || '';
  var m = s.match(/(?:flight|fly|flying) to ([^(\n,]+)/i) || s.match(/(?:\u2192|->)\s*([^(\n,]+)/);
  return m ? m[1].trim() : '';
}

function listUpcomingEvents_() {
  var now = new Date();
  var max = new Date(now.getTime() + SCAN_DAYS_AHEAD * 86400000);
  var items = [];
  var pageToken;
  do {
    var res = Calendar.Events.list('primary', {
      timeMin: now.toISOString(),
      timeMax: max.toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
      maxResults: 250,
      pageToken: pageToken,
      fields: 'nextPageToken,items(' + EVENT_FIELDS + ')'
    });
    items = items.concat(res.items || []);
    pageToken = res.nextPageToken;
  } while (pageToken);
  return items.filter(function (ev) { return ev.status !== 'cancelled' && !isOurs_(ev); });
}

/**
 * Group flight events into trips. A flight "to" the user's home city closes the
 * open trip (return). Other flights within SAME_TRIP_DAYS are connecting legs.
 */
function groupTrips_(flights, home) {
  var homeRe = home ? new RegExp('\\b' + home.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i') : null;
  var trips = [];
  var cur = null;
  flights.forEach(function (f) {
    var date = eventDate_(f);
    var dest = destFrom_(f);
    var toHome = homeRe && dest && homeRe.test(dest);
    if (toHome) {
      if (cur && !cur.end && daysBetween_(cur.start, date) <= RETURN_WINDOW_DAYS) {
        cur.end = date;
        cur.flightIds.push(f.id);
      } else if (cur && cur.end && daysBetween_(cur.end, date) <= SAME_TRIP_DAYS) {
        cur.flightIds.push(f.id); // connecting leg home
      }
      return; // a flight home never starts a trip
    }
    if (cur && !cur.end && daysBetween_(cur.start, date) <= SAME_TRIP_DAYS) {
      cur.flightIds.push(f.id);
      cur.dest = dest || cur.dest;
      return;
    }
    cur = { id: f.id, start: date, end: null, dest: dest, flightIds: [f.id] };
    trips.push(cur);
  });
  return trips;
}

/** Hourly trigger entry point. Also run on demand. */
function scanTrips() {
  var lock = LockService.getUserLock();
  if (!lock.tryLock(20000)) return 0;
  try {
    var profile = getProfile_();
    if (!profile.setupDone) return 0;

    var flights = listUpcomingEvents_().filter(isFlight_).sort(function (a, b) {
      return startMs_(a) - startMs_(b);
    });
    var known = {};
    allTrips_().forEach(function (t) { t.flightIds.forEach(function (id) { known[id] = true; }); });
    getIgnored_().forEach(function (id) { known[id] = true; });

    var added = 0;
    groupTrips_(flights, profile.home).forEach(function (t) {
      if (known[t.id]) return;
      var trip = { id: t.id, start: t.start, end: t.end, dest: t.dest, flightIds: t.flightIds,
        done: {}, reminderIds: [], endSetByUser: false };
      if (profile.auto) addReminders_(trip, profile);
      saveTrip_(trip);
      added++;
    });

    cleanupOldTrips_();
    return added;
  } finally {
    lock.releaseLock();
  }
}

function cleanupOldTrips_() {
  var cutoff = addDays_(today_(), -30);
  allTrips_().forEach(function (t) {
    if ((t.end || t.start) < cutoff) deleteTrip_(t.id);
  });
}

/* ---------------- Calendar reminders ---------------- */

/** Due date for an item, or null if it can't be placed. */
function dueDate_(item, trip) {
  if (item.when.before !== undefined) return addDays_(trip.start, -item.when.before);
  if (item.when.after !== undefined && trip.end) return addDays_(trip.end, item.when.after);
  if (item.when.after !== undefined) return null;
  return trip.start;
}

function addReminders_(trip, profile) {
  var today = today_();
  var items = buildChecklist(profile, trip);
  var groups = {};
  items.forEach(function (item) {
    var due = dueDate_(item, trip);
    if (!due) return;
    var isBefore = item.when.before !== undefined;
    if (isBefore && today >= trip.start) return; // trip already started
    if (due < today) due = today;
    (groups[due] = groups[due] || []).push(item);
  });

  var tz = tz_();
  var where = trip.dest || 'your trip';
  Object.keys(groups).sort().forEach(function (date) {
    var list = groups[date];
    var after = list[0].when.after !== undefined;
    var n = list.length;
    var summary = after
      ? 'Travel Shield: ' + n + ' after-trip check' + (n === 1 ? '' : 's')
      : 'Travel Shield: ' + n + ' prep task' + (n === 1 ? '' : 's') + ' for ' + where;
    var lines = list.map(function (it) {
      return '- ' + it.title + (it.link ? '\n  ' + it.link.url : '');
    });
    var description = lines.join('\n') +
      '\n\nOpen your flight in Google Calendar to tick these off in the Travel Shield panel.';

    var startTime = date + 'T09:00:00';
    if (date === today) {
      // 9 AM may have passed. Start a few minutes from now instead.
      var soon = new Date(Date.now() + 5 * 60000);
      startTime = Utilities.formatDate(soon, tz, "yyyy-MM-dd'T'HH:mm:ss");
    }
    var endTime = Utilities.formatDate(
      new Date(Utilities.parseDate(startTime, tz, "yyyy-MM-dd'T'HH:mm:ss").getTime() + 15 * 60000),
      tz, "yyyy-MM-dd'T'HH:mm:ss");

    var created = Calendar.Events.insert({
      summary: summary,
      description: description,
      start: { dateTime: startTime, timeZone: tz },
      end: { dateTime: endTime, timeZone: tz },
      transparency: 'transparent',
      visibility: 'private',
      reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 0 }] },
      extendedProperties: { private: { travelShield: '1', tripId: trip.id } }
    }, 'primary');
    trip.reminderIds.push(created.id);
  });
}

function removeReminders_(trip) {
  (trip.reminderIds || []).forEach(function (id) {
    try { Calendar.Events.remove('primary', id); } catch (err) { /* already deleted by user */ }
  });
  trip.reminderIds = [];
}

/* ---------------- Triggers ---------------- */

function ensureTrigger_() {
  var exists = ScriptApp.getProjectTriggers().some(function (t) {
    return t.getHandlerFunction() === 'scanTrips';
  });
  if (!exists) ScriptApp.newTrigger('scanTrips').timeBased().everyHours(1).create();
}

function removeTriggers_() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
}

/* ---------------- Cards: entry points ---------------- */

function onHomepage(e) {
  saveTz_(e);
  var profile = getProfile_();
  return profile.setupDone ? homeCard_() : settingsCard_(profile);
}

function onEventOpen(e) {
  saveTz_(e);
  var profile = getProfile_();
  if (!profile.setupDone) return settingsCard_(profile);

  var eventId = e.calendar && e.calendar.id;
  if (!eventId) return messageCard_('Save this event first, then open it again to see your checklist.');

  var trip = findTripByEvent_(eventId);
  if (trip) return tripCard_(trip);

  var ev;
  try {
    ev = Calendar.Events.get(e.calendar.calendarId || 'primary', eventId, { fields: EVENT_FIELDS });
  } catch (err) {
    return messageCard_('Travel Shield only works with events in your main calendar for now.');
  }
  if (isOurs_(ev)) {
    var parent = getTrip_(ev.extendedProperties.private.tripId);
    return parent ? tripCard_(parent) : messageCard_('This reminder belongs to a trip that has ended.');
  }
  if (isFlight_(ev) && getIgnored_().indexOf(ev.id) === -1) {
    trip = createTripFromEvent_(ev, profile);
    return tripCard_(trip);
  }
  return notATripCard_(ev);
}

function createTripFromEvent_(ev, profile) {
  var trip = { id: ev.id, start: eventDate_(ev), end: null, dest: destFrom_(ev),
    flightIds: [ev.id], done: {}, reminderIds: [], endSetByUser: false };
  if (profile.auto && trip.start >= today_()) addReminders_(trip, profile);
  saveTrip_(trip);
  return trip;
}

/* ---------------- Cards: builders ---------------- */

function messageCard_(text) {
  return CardService.newCardBuilder()
    .addSection(CardService.newCardSection().addWidget(CardService.newTextParagraph().setText(text)))
    .build();
}

function settingsCard_(profile) {
  var home = CardService.newTextInput()
    .setFieldName('home')
    .setTitle('Home city (optional)')
    .setHint('Example: Calgary. Flights back here mark the end of a trip.')
    .setValue(profile.home || '');

  var phone = CardService.newSelectionInput()
    .setType(CardService.SelectionInputType.RADIO_BUTTON)
    .setTitle('Your phone')
    .setFieldName('phone');
  Object.keys(PHONES).forEach(function (k) { phone.addItem(PHONES[k], k, profile.phone === k); });

  var banks = CardService.newSelectionInput()
    .setType(CardService.SelectionInputType.CHECK_BOX)
    .setTitle('Banks or cards you will travel with')
    .setFieldName('banks');
  Object.keys(BANKS).forEach(function (k) {
    banks.addItem(BANKS[k].name, k, profile.banks.indexOf(k) !== -1);
  });
  banks.addItem('Another bank or card', 'other', profile.banks.indexOf('other') !== -1);

  var services = CardService.newSelectionInput()
    .setType(CardService.SelectionInputType.CHECK_BOX)
    .setTitle('Accounts you sign in to')
    .setFieldName('services');
  Object.keys(SERVICES).forEach(function (k) {
    services.addItem(SERVICES[k], k, profile.services.indexOf(k) !== -1);
  });

  var auto = CardService.newSelectionInput()
    .setType(CardService.SelectionInputType.CHECK_BOX)
    .setFieldName('auto')
    .addItem('When I add a flight, put prep reminders in my calendar', 'yes', profile.auto !== false);

  var intro = CardService.newTextParagraph().setText(
    'A few questions so your checklist only shows what applies to you. ' +
    'We never ask for card numbers, passwords or account details. Answers stay in your Google account.');

  var privacy = CardService.newTextButton()
    .setText('Read the privacy policy')
    .setOpenLink(CardService.newOpenLink().setUrl(PRIVACY_URL));

  var save = CardService.newTextButton()
    .setText(profile.setupDone ? 'Save changes' : 'Save and start watching for flights')
    .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
    .setOnClickAction(CardService.newAction().setFunctionName('saveSettings'));

  return CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle('Travel Shield setup')
      .setSubtitle('Pre-trip security checklist for Canadian travellers'))
    .addSection(CardService.newCardSection().addWidget(intro).addWidget(privacy))
    .addSection(CardService.newCardSection()
      .addWidget(home).addWidget(phone).addWidget(banks).addWidget(services).addWidget(auto))
    .setFixedFooter(CardService.newFixedFooter().setPrimaryButton(save))
    .build();
}

function homeCard_() {
  var trips = allTrips_().filter(function (t) { return (t.end || t.start) >= today_(); });
  var profile = getProfile_();
  var card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle('Travel Shield')
      .setSubtitle(profile.auto ? 'Watching your calendar for flights' : 'Automatic reminders are off'));

  var section = CardService.newCardSection().setHeader('Upcoming trips');
  if (!trips.length) {
    section.addWidget(CardService.newTextParagraph().setText(
      'No flights found in the next 12 months. When a flight lands in your calendar, ' +
      'including ones Gmail adds from booking emails, it will show up here.'));
  }
  trips.forEach(function (t) {
    var items = buildChecklist(profile, t);
    var done = items.filter(function (it) { return t.done[it.id]; }).length;
    section.addWidget(CardService.newDecoratedText()
      .setTopLabel(prettyDate_(t.start))
      .setText(t.dest ? 'Trip to ' + t.dest : 'Upcoming trip')
      .setBottomLabel(done + ' of ' + items.length + ' done')
      .setOnClickAction(CardService.newAction().setFunctionName('openTrip')
        .setParameters({ tripId: t.id }))
      .setButton(CardService.newTextButton().setText('Open checklist')
        .setOnClickAction(CardService.newAction().setFunctionName('openTrip')
          .setParameters({ tripId: t.id }))));
  });
  card.addSection(section);

  card.addSection(CardService.newCardSection()
    .addWidget(CardService.newTextButton().setText('Check my calendar for flights now')
      .setOnClickAction(CardService.newAction().setFunctionName('scanNow')))
    .addWidget(CardService.newTextButton().setText('Edit my phone, banks and accounts')
      .setOnClickAction(CardService.newAction().setFunctionName('openSettings')))
    .addWidget(CardService.newTextButton().setText('Delete my data and Travel Shield reminders')
      .setOnClickAction(CardService.newAction().setFunctionName('confirmDelete'))));
  return card.build();
}

function notATripCard_(ev) {
  return CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle('Travel Shield'))
    .addSection(CardService.newCardSection()
      .addWidget(CardService.newTextParagraph().setText(
        'This doesn\'t look like a flight. If it is the start of a trip, you can still get a checklist for it.'))
      .addWidget(CardService.newTextButton().setText('Make a travel checklist for this event')
        .setOnClickAction(CardService.newAction().setFunctionName('makeTrip')
          .setParameters({ eventId: ev.id }))))
    .build();
}

function tripCard_(trip) {
  var profile = getProfile_();
  var items = buildChecklist(profile, trip);
  var done = items.filter(function (it) { return trip.done[it.id]; }).length;

  var card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader()
      .setTitle(trip.dest ? 'Trip to ' + trip.dest : 'Your trip')
      .setSubtitle('Leaves ' + prettyDate_(trip.start) + '  |  ' + done + ' of ' + items.length + ' done'));

  var dates = CardService.newCardSection();
  var picker = CardService.newDatePicker()
    .setTitle('Return date (adds after-trip checks)')
    .setFieldName('returnDate')
    .setOnChangeAction(CardService.newAction().setFunctionName('saveReturnDate')
      .setParameters({ tripId: trip.id }));
  if (trip.end) picker.setValueInMsSinceEpoch(new Date(trip.end + 'T00:00:00Z').getTime());
  dates.addWidget(picker);
  card.addSection(dates);

  CAT_ORDER.forEach(function (cat) {
    var inCat = items.filter(function (it) { return it.cat === cat; });
    if (!inCat.length) return;
    var section = CardService.newCardSection().setHeader(cat).setCollapsible(inCat.length > 4)
      .setNumUncollapsibleWidgets(4);
    inCat.forEach(function (it) {
      var due = dueDate_(it, trip);
      var label = (it.priority === 1 ? 'Do first' : it.priority === 2 ? 'Important' : 'Good to do') +
        (due ? '  |  by ' + prettyDate_(due) : '');
      var row = CardService.newDecoratedText()
        .setTopLabel(label)
        .setText(it.title)
        .setWrapText(true)
        .setSwitchControl(CardService.newSwitch()
          .setControlType(CardService.SwitchControlType.CHECK_BOX)
          .setFieldName(fieldFor_(it.id))
          .setValue('done')
          .setSelected(!!trip.done[it.id])
          .setOnChangeAction(CardService.newAction().setFunctionName('toggleItem')
            .setParameters({ tripId: trip.id, itemId: it.id })));
      if (it.how) row.setBottomLabel(it.how);
      section.addWidget(row);
      if (it.link) {
        section.addWidget(CardService.newTextButton()
          .setText('Open: ' + it.link.label)
          .setOpenLink(CardService.newOpenLink().setUrl(it.link.url)));
      }
    });
    card.addSection(section);
  });

  var actions = CardService.newCardSection();
  if (trip.reminderIds && trip.reminderIds.length) {
    actions.addWidget(CardService.newTextButton().setText('Remove prep reminders from my calendar')
      .setOnClickAction(CardService.newAction().setFunctionName('toggleReminders')
        .setParameters({ tripId: trip.id })));
  } else if (trip.start >= today_()) {
    actions.addWidget(CardService.newTextButton().setText('Add prep reminders to my calendar')
      .setOnClickAction(CardService.newAction().setFunctionName('toggleReminders')
        .setParameters({ tripId: trip.id })));
  }
  actions.addWidget(CardService.newTextButton().setText('This isn\'t a trip, stop tracking it')
    .setOnClickAction(CardService.newAction().setFunctionName('ignoreTrip')
      .setParameters({ tripId: trip.id })));
  card.addSection(actions);
  return card.build();
}

function fieldFor_(id) { return 'item_' + id.replace(/[^A-Za-z0-9]/g, '_'); }

/* ---------------- Actions ---------------- */

function respond_(card, note) {
  var b = CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().updateCard(card));
  if (note) b.setNotification(CardService.newNotification().setText(note));
  return b.build();
}

function pushCard_(card) {
  return CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().pushCard(card)).build();
}

function inputValues_(e, name) {
  var f = e.commonEventObject.formInputs && e.commonEventObject.formInputs[name];
  return f && f.stringInputs ? f.stringInputs.value : [];
}

function saveSettings(e) {
  saveTz_(e);
  var phone = inputValues_(e, 'phone')[0];
  if (!phone) {
    return CardService.newActionResponseBuilder()
      .setNotification(CardService.newNotification().setText('Pick your phone type so we can show the right steps.'))
      .build();
  }
  var profile = getProfile_();
  var firstTime = !profile.setupDone;
  profile.phone = phone;
  profile.home = (inputValues_(e, 'home')[0] || '').trim().slice(0, 60);
  profile.banks = inputValues_(e, 'banks');
  profile.services = inputValues_(e, 'services');
  profile.auto = inputValues_(e, 'auto').indexOf('yes') !== -1;
  profile.setupDone = true;
  setJson_('profile', profile);

  ensureTrigger_();
  var found = scanTrips();
  var note = firstTime
    ? (found ? 'Saved. Found ' + found + ' upcoming trip' + (found > 1 ? 's' : '') + '.' : 'Saved. Watching for flights.')
    : 'Changes saved.';
  return respond_(homeCard_(), note);
}

function openSettings() { return pushCard_(settingsCard_(getProfile_())); }

function openTrip(e) {
  var trip = getTrip_(e.commonEventObject.parameters.tripId);
  return trip ? pushCard_(tripCard_(trip)) : respond_(homeCard_(), 'That trip is no longer tracked.');
}

function scanNow() {
  var found = scanTrips();
  return respond_(homeCard_(), found ? 'Found ' + found + ' new trip' + (found > 1 ? 's' : '') + '.' : 'No new flights found.');
}

function makeTrip(e) {
  var ev = Calendar.Events.get('primary', e.commonEventObject.parameters.eventId, { fields: EVENT_FIELDS });
  var ignored = getIgnored_().filter(function (id) { return id !== ev.id; });
  setJson_('ignored', ignored);
  return respond_(tripCard_(createTripFromEvent_(ev, getProfile_())));
}

function toggleItem(e) {
  var p = e.commonEventObject.parameters;
  var trip = getTrip_(p.tripId);
  if (!trip) return respond_(homeCard_(), 'That trip is no longer tracked.');
  var checked = inputValues_(e, fieldFor_(p.itemId)).indexOf('done') !== -1;
  if (checked) trip.done[p.itemId] = true; else delete trip.done[p.itemId];
  saveTrip_(trip);
  return respond_(tripCard_(trip));
}

function saveReturnDate(e) {
  var trip = getTrip_(e.commonEventObject.parameters.tripId);
  var input = e.commonEventObject.formInputs.returnDate;
  var ms = input && input.dateInput && input.dateInput.msSinceEpoch;
  if (!trip || !ms) return respond_(homeCard_());
  var end = Utilities.formatDate(new Date(Number(ms)), 'UTC', 'yyyy-MM-dd');
  if (end < trip.start) {
    return CardService.newActionResponseBuilder()
      .setNotification(CardService.newNotification().setText('The return date has to be after you leave.')).build();
  }
  trip.end = end;
  trip.endSetByUser = true;
  if (trip.reminderIds.length) {
    removeReminders_(trip);
    addReminders_(trip, getProfile_());
  }
  saveTrip_(trip);
  return respond_(tripCard_(trip), 'Return date saved.');
}

function toggleReminders(e) {
  var trip = getTrip_(e.commonEventObject.parameters.tripId);
  if (!trip) return respond_(homeCard_());
  var note;
  if (trip.reminderIds.length) {
    removeReminders_(trip);
    note = 'Prep reminders removed from your calendar.';
  } else {
    addReminders_(trip, getProfile_());
    note = 'Added ' + trip.reminderIds.length + ' reminder' + (trip.reminderIds.length === 1 ? '' : 's') + ' to your calendar.';
  }
  saveTrip_(trip);
  return respond_(tripCard_(trip), note);
}

function ignoreTrip(e) {
  var trip = getTrip_(e.commonEventObject.parameters.tripId);
  if (trip) {
    removeReminders_(trip);
    var ignored = getIgnored_();
    trip.flightIds.forEach(function (id) { if (ignored.indexOf(id) === -1) ignored.push(id); });
    setJson_('ignored', ignored.slice(-200));
    deleteTrip_(trip.id);
  }
  return respond_(homeCard_(), 'Stopped tracking that event.');
}

function confirmDelete() {
  var card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle('Delete your Travel Shield data?'))
    .addSection(CardService.newCardSection()
      .addWidget(CardService.newTextParagraph().setText(
        'This removes your answers, your checklist progress and every reminder Travel Shield added to your calendar. ' +
        'It stops the hourly flight check. Your own flight events are not touched. This can\'t be undone.'))
      .addWidget(CardService.newTextButton().setText('Yes, delete everything')
        .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
        .setOnClickAction(CardService.newAction().setFunctionName('deleteEverything'))))
    .build();
  return pushCard_(card);
}

function deleteEverything() {
  allTrips_().forEach(function (t) { removeReminders_(t); });
  removeTriggers_();
  props_().deleteAllProperties();
  return CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().popToRoot().updateCard(settingsCard_(getProfile_())))
    .setNotification(CardService.newNotification().setText('All Travel Shield data deleted.'))
    .build();
}
