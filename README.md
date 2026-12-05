# Travel Shield: Phase 1

Google Calendar add-on (Apps Script) plus a small homepage with the legal pages Google needs.

```
addon/
  Code.js           detection, reminders, side panel cards
  Checklist.js      checklist items and official links (checked 2026-12-05)
  appsscript.json   manifest: scopes, triggers, allowed link domains
docs/               homepage, privacy, terms, cookies, 404, robots, sitemap
  _build_pages.py   regenerates the HTML pages (edit text here, then run it)
```

## Try it on your own calendar (about 10 minutes)

1. Go to https://script.google.com and click **New project**. Name it "Travel Shield".
2. Project Settings (gear icon): tick **Show "appsscript.json" manifest file in editor**.
3. In the editor, replace the contents of `appsscript.json` with `addon/appsscript.json`.
4. Rename `Code.gs` content to the contents of `addon/Code.js`. Add a new script file called `Checklist` and paste `addon/Checklist.js`.
5. Click **Deploy > Test deployments > Install**, then **Done**.
6. Open Google Calendar on the web. Click the Travel Shield icon in the right side panel and grant access.
7. Answer the setup questions and save.
8. Test: create an event called `Flight to Paris` about 3 weeks out, then click **Check my calendar for flights now**. You should see prep reminder events appear, and opening the flight shows the checklist.

Note: the side panel only exists in Calendar on the web. The reminder events it creates still notify on your phone like any calendar event.

## Before the public launch

1. **Domain**: the site is live for free at https://sabvl67.github.io/travel-shield/ (GitHub Pages, from `docs/` on `main`). Google's OAuth verification needs a domain you own, so before going public: buy one, connect it in repo Settings > Pages, set `DOMAIN` and `B = "/"` in `docs/_build_pages.py`, rerun it, and update the URL in `addon/Code.js` (`PRIVACY_URL`) and `addon/appsscript.json`.
2. **Fill placeholders**: GA4 ID in `docs/assets/consent.js`, dates, hosting log note, Marketplace link. Search for `PLACEHOLDER`.
3. **Legal review**: privacy, terms and cookie pages are drafts.
4. **Google Cloud project**: create a standard Cloud project, link it in Apps Script Project Settings, enable the Google Calendar API and the Google Workspace Marketplace SDK.
5. **OAuth consent screen**: app name, logo, homepage, privacy and terms URLs on your verified domain. Submit for verification of the `calendar.events` scope (sensitive). Google asks for a short demo video showing each permission in use.
6. **Marketplace listing**: screenshots, description, support URL. Public listings are reviewed by Google.
7. Replace the Material "flight" icon in `appsscript.json` (`logoUrl`) with your own logo hosted on your domain.

## How detection works

- Every hour it reads the title, start time and type of events in the main calendar for the next 12 months.
- An event counts as a flight if its title has "flight", "fly to" or the plane symbol. Gmail-created flights look like `Flight to Paris (AC 870)`.
- Flights within 2 days of each other are one departure. A flight to the user's home city (optional setting) ends the trip. Without a home city, the user can set a return date in the panel.
- New trips get prep reminder events 21, 14, 7 and 2 days before departure (merged by date, moved to today if already past), plus after-trip checks 2 days after return.
