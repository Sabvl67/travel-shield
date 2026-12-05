/**
 * Checklist content. Every link points to an official source (government,
 * device maker, account provider or the bank itself). Links checked 2026-12-05.
 *
 * when:  { before: N } = N days before departure, { after: N } = N days after return
 * if:    which profile answers make the item show up (omit = always)
 * priority: 1 = do first, 2 = important, 3 = good to do
 */

var BANKS = {
  rbc: { name: 'RBC', url: 'https://www.rbcroyalbank.com/credit-cards/cardholders/lost-or-stolen-credit-card.html' },
  td: { name: 'TD', url: 'https://www.td.com/ca/en/personal-banking/how-to/manage-my-credit-card/lost-stolen-damaged-credit-card/' },
  scotiabank: { name: 'Scotiabank', url: 'https://www.scotiabank.com/ca/en/personal/bank-your-way/digital-banking-guide/banking-basics/cardcontrols.html' },
  bmo: { name: 'BMO', url: 'https://www.bmo.com/main/personal/credit-cards/report-lost-stolen-card/' },
  cibc: { name: 'CIBC', url: 'https://www.cibc.com/en/personal-banking/credit-cards/articles/stolen-credit-card-tips.html' },
  desjardins: { name: 'Desjardins', url: 'https://www.desjardins.com/en/security/lock-replace-card.html' },
  national: { name: 'National Bank', url: 'https://nbc.ca/personal/help-centre/security-support/lost-stolen/lost-or-stolen-credit-card.html' },
  tangerine: { name: 'Tangerine', url: 'https://www.tangerine.ca/en/faq/my-client-card-and-or-credit-card-is-lost-or-stolen-faqs' }
};

var PHONES = {
  iphone: 'iPhone',
  samsung: 'Samsung Galaxy',
  android: 'Other Android phone',
  other: 'Something else'
};

var SERVICES = {
  google: 'Google (Gmail, Drive)',
  apple: 'Apple (iCloud)',
  microsoft: 'Microsoft (Outlook, Hotmail)'
};

var ITEMS = [
  // Destination and government
  {
    id: 'advisory', cat: 'Destination', priority: 1, when: { before: 21 },
    title: 'Read the Government of Canada travel advisory for {dest}',
    how: 'Search your destination on the advisories page. Read the safety, entry requirements and health sections. Check that your passport meets the entry rules.',
    link: { label: 'Travel advice and advisories', url: 'https://travel.gc.ca/travelling/advisories' }
  },
  {
    id: 'insurance', cat: 'Destination', priority: 1, when: { before: 14 },
    title: 'Buy travel health insurance',
    how: 'Your provincial health plan may cover little or nothing outside Canada. Save the policy number and the insurer\'s 24/7 assistance line in your phone and on paper.',
    link: { label: 'Government of Canada: travel insurance', url: 'https://travel.gc.ca/travelling/publications/insurance-factsheet' }
  },
  {
    id: 'roca', cat: 'Destination', priority: 2, when: { before: 7 },
    title: 'Register with Registration of Canadians Abroad',
    how: 'Free. It lets the Government of Canada reach you if there is an emergency or natural disaster where you are.',
    link: { label: 'Registration of Canadians Abroad', url: 'https://travel.gc.ca/travelling/registration' }
  },
  {
    id: 'ewrc', cat: 'Destination', priority: 1, when: { before: 2 },
    title: 'Save the Government of Canada 24/7 emergency contacts',
    how: 'Add to your contacts: +1-613-996-8885 (call collect where available) and SOS@international.gc.ca. The page also lists WhatsApp, Signal, SMS and toll-free numbers by country.',
    link: { label: 'Request emergency assistance outside Canada', url: 'https://travel.gc.ca/emergencies' }
  },

  // Phone
  {
    id: 'ios-sdp', cat: 'Phone', priority: 1, when: { before: 7 }, if: { phone: ['iphone'] },
    title: 'Turn on Stolen Device Protection',
    how: 'Settings > Face ID & Passcode > Stolen Device Protection. It adds a Face ID or Touch ID check and a delay for sensitive changes when you are away from familiar places.',
    link: { label: 'Apple: Stolen Device Protection', url: 'https://support.apple.com/120340' }
  },
  {
    id: 'ios-findmy', cat: 'Phone', priority: 1, when: { before: 7 }, if: { phone: ['iphone'] },
    title: 'Check that Find My is on',
    how: 'Settings > your name > Find My. Turn on Find My iPhone and Send Last Location.',
    link: { label: 'Apple: set up Find My', url: 'https://support.apple.com/102648' }
  },
  {
    id: 'ios-simpin', cat: 'Phone', priority: 3, when: { before: 7 }, if: { phone: ['iphone'] },
    title: 'Add a SIM PIN',
    how: 'Stops a thief from moving your SIM to another phone to receive your text codes. Get your PUK code from your carrier first. Entering the wrong PIN too many times locks the SIM.',
    link: { label: 'Apple: use a SIM PIN', url: 'https://support.apple.com/118228' }
  },
  {
    id: 'android-theft', cat: 'Phone', priority: 1, when: { before: 7 }, if: { phone: ['samsung', 'android'] },
    title: 'Turn on Android theft protection',
    how: 'Settings > Google > All services > Theft protection. Turn on Theft Detection Lock, Offline Device Lock and Identity Check if your phone offers them.',
    link: { label: 'Google: protect your data against theft', url: 'https://support.google.com/android/answer/15146908' }
  },
  {
    id: 'android-find', cat: 'Phone', priority: 1, when: { before: 7 }, if: { phone: ['samsung', 'android'] },
    title: 'Get ready to find a lost phone',
    how: 'Check that Find Hub (formerly Find My Device) is on and that location is on.',
    link: { label: 'Google: be ready to find a lost device', url: 'https://support.google.com/android/answer/3265955' }
  },
  {
    id: 'samsung-find', cat: 'Phone', priority: 2, when: { before: 7 }, if: { phone: ['samsung'] },
    title: 'Set up Samsung SmartThings Find',
    how: 'Samsung phones also have their own finder. Sign in to your Samsung account and turn on remote unlock and Send last location.',
    link: { label: 'Samsung Canada: find a lost Galaxy', url: 'https://www.samsung.com/ca/support/mobile-devices/find-your-samsung-galaxy-devices/' }
  },
  {
    id: 'phone-lock', cat: 'Phone', priority: 2, when: { before: 7 },
    title: 'Use a 6-digit or longer screen lock',
    how: 'Avoid a 4-digit PIN, a pattern, or anything based on your birthday. Shoulder-surfing a passcode and then stealing the phone is a common way accounts get taken over.'
  },
  {
    id: 'phone-backup', cat: 'Phone', priority: 2, when: { before: 2 },
    title: 'Back up your phone',
    how: 'Run a full backup to the cloud or a computer so a lost phone does not mean lost photos, 2-step codes or contacts.'
  },

  // Money
  {
    id: 'bank-lost', cat: 'Money', priority: 1, when: { before: 7 }, perBank: true,
    title: 'Save {bank}\'s lost or stolen card steps',
    how: 'Open {bank}\'s official page and save the lost or stolen card phone number in your contacts and on paper. If your banking app lets you lock a card, find that setting now so you can use it fast.'
  },
  {
    id: 'bank-other', cat: 'Money', priority: 1, when: { before: 7 }, if: { banks: ['other'] },
    title: 'Save your other cards\' lost or stolen numbers',
    how: 'The number is on the back of each card. Write it down on paper too, because the card may be lost with your wallet.'
  },
  {
    id: 'alerts', cat: 'Money', priority: 2, when: { before: 7 },
    title: 'Turn on transaction alerts in your banking apps',
    how: 'Choose alerts for every purchase or withdrawal so you spot fraud within minutes, not weeks.'
  },
  {
    id: 'backup-card', cat: 'Money', priority: 2, when: { before: 2 },
    title: 'Pack a backup card separately',
    how: 'Keep one card in a different bag from your wallet so a single theft does not leave you without money.'
  },
  {
    id: 'rights', cat: 'Money', priority: 3, when: { before: 2 },
    title: 'Know your rights for unauthorized charges',
    how: 'Read what you are and are not liable for if your card is used without your permission.',
    link: { label: 'FCAC: unauthorized transactions', url: 'https://www.canada.ca/en/financial-consumer-agency/services/rights-responsibilities/protection-unauthorized-transactions.html' }
  },

  // Accounts
  {
    id: 'google-2sv', cat: 'Accounts', priority: 1, when: { before: 7 }, if: { services: ['google'] },
    title: 'Print or save Google backup codes',
    how: 'If your phone is lost, backup codes let you still sign in to Gmail. Store them somewhere other than your phone.',
    link: { label: 'Google: sign in with backup codes', url: 'https://support.google.com/accounts/answer/1187538' }
  },
  {
    id: 'apple-2fa', cat: 'Accounts', priority: 1, when: { before: 7 }, if: { services: ['apple'] },
    title: 'Check your Apple Account trusted phone numbers',
    how: 'Add a second trusted number (a family member, for example) so you can still get codes if your phone or SIM is gone.',
    link: { label: 'Apple: trusted numbers and devices', url: 'https://support.apple.com/122621' }
  },
  {
    id: 'apple-2fa-on', cat: 'Accounts', priority: 2, when: { before: 7 }, if: { services: ['apple'] },
    title: 'Confirm two-factor authentication is on for your Apple Account',
    link: { label: 'Apple: two-factor authentication', url: 'https://support.apple.com/102660' }
  },
  {
    id: 'ms-2sv', cat: 'Accounts', priority: 2, when: { before: 7 }, if: { services: ['microsoft'] },
    title: 'Set up two-step verification for your Microsoft account',
    how: 'Save a recovery code while you are at it.',
    link: { label: 'Microsoft: two-step verification', url: 'https://support.microsoft.com/en-ca/help/12408' }
  },
  {
    id: 'paper', cat: 'Accounts', priority: 2, when: { before: 2 },
    title: 'Write key numbers on paper',
    how: 'Bank lost-card lines, insurance assistance line, an emergency contact at home, and the Government of Canada emergency number. Keep it apart from your phone and wallet.'
  },

  // After the trip
  {
    id: 'statements', cat: 'After you return', priority: 1, when: { after: 2 },
    title: 'Check your statements for charges you do not recognize',
    how: 'Go through every card you used on the trip. Report anything odd to your bank quickly.',
    link: { label: 'FCAC: resolving an unauthorized transaction', url: 'https://www.canada.ca/en/financial-consumer-agency/services/resolving-unauthorized-transaction.html' }
  },
  {
    id: 'cafc', cat: 'After you return', priority: 3, when: { after: 2 },
    title: 'Report any scam you ran into',
    how: 'Reports help others avoid the same scam, even if you did not lose money.',
    link: { label: 'Canadian Anti-Fraud Centre: report', url: 'https://antifraudcentre-centreantifraude.ca/report-signalez-eng.htm' }
  }
];

/** Build the personalized list for a profile and trip. */
function buildChecklist(profile, trip) {
  var dest = trip.dest || 'your destination';
  var out = [];
  ITEMS.forEach(function (item) {
    if (item.perBank) {
      (profile.banks || []).forEach(function (code) {
        var bank = BANKS[code];
        if (!bank) return;
        out.push(fill_(item, { id: item.id + '-' + code, bank: bank.name, dest: dest,
          link: { label: bank.name + ': lost or stolen cards', url: bank.url } }));
      });
      return;
    }
    if (item.if && !matches_(item.if, profile)) return;
    out.push(fill_(item, { id: item.id, dest: dest }));
  });
  out.sort(function (a, b) { return a.priority - b.priority; });
  return out;
}

function matches_(cond, profile) {
  return Object.keys(cond).every(function (key) {
    var want = cond[key];
    var have = profile[key];
    if (Array.isArray(have)) return have.some(function (v) { return want.indexOf(v) !== -1; });
    return want.indexOf(have) !== -1;
  });
}

function fill_(item, vars) {
  var sub = function (s) {
    return s ? s.replace('{dest}', vars.dest || '').replace(/\{bank\}/g, vars.bank || '') : s;
  };
  return {
    id: vars.id,
    cat: item.cat,
    priority: item.priority,
    when: item.when,
    title: sub(item.title),
    how: sub(item.how),
    link: vars.link || item.link
  };
}
