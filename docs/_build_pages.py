"""Generates the static pages for the Travel Shield homepage. Run: python3 gen.py <outdir>"""
import sys, json, os

OUT = sys.argv[1]
DOMAIN = "https://sabvl67.github.io/travel-shield"  # change when a custom domain is connected
B = "/travel-shield/"  # site base path; set to "/" on a custom domain
PH = lambda t: f'<span class="placeholder">[PLACEHOLDER: {t}]</span>'
CONTACT_NAME = "Travel Shield"
CONTACT_EMAIL = '<a href="mailto:cind.vo@gmail.com">cind.vo@gmail.com</a>'
RESPONSE = "within 3 days"
MIN_AGE = "16"
INSTALL_URL = "#install"  # PLACEHOLDER until the Marketplace listing exists

def page(slug, title, desc, body, crumbs=None, schema=None):
    crumb_html = ""
    crumb_ld = ""
    if crumbs:
        crumb_html = f'<nav class="crumbs wrap" aria-label="Breadcrumb"><a href="{B}">Home</a> / <span aria-current="page">{crumbs}</span></nav>'
        crumb_ld = json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": DOMAIN + "/"},
            {"@type": "ListItem", "position": 2, "name": crumbs, "item": f"{DOMAIN}/{slug}"}]})
    ld = "".join(f'<script type="application/ld+json">{x}</script>' for x in [schema, crumb_ld] if x)
    canonical = f"{DOMAIN}/{'' if slug == 'index.html' else slug}"
    html = f"""<!DOCTYPE html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{canonical}">
<link rel="icon" href="{B}assets/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{DOMAIN}/assets/share.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="{B}assets/style.css">
{ld}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site"><div class="wrap">
  <a class="brand" href="{B}"><img src="{B}assets/favicon.svg" alt="" width="24" height="24">Travel Shield</a>
  <nav class="top" aria-label="Main"><a href="{B}#how">How it works</a><a href="{B}#privacy">Privacy</a><a href="{B}#faq">FAQ</a><a href="{B}#contact">Contact</a></nav>
</div></header>
{crumb_html}
<main id="main">
{body}
</main>
<footer class="site"><div class="wrap">
  <p><a href="{B}privacy.html">Privacy policy</a><a href="{B}terms.html">Terms</a><a href="{B}cookies.html">Cookie policy</a><a href="{B}#contact">Contact</a><button type="button" class="linklike" id="cookie-settings">Cookie settings</button></p>
  <p>Travel Shield is free. It links to official sources and does not replace advice from your bank, insurer or the Government of Canada.</p>
</div></footer>
<div id="consent" role="dialog" aria-labelledby="consent-title" hidden>
  <p id="consent-title"><strong>Can we use analytics cookies?</strong> Google Analytics helps us see which pages people use. It sets cookies and sends your visit data to Google. Nothing loads unless you allow it. <a href="{B}cookies.html">Cookie policy</a></p>
  <div class="row"><button class="btn" id="consent-allow" type="button">Allow analytics</button><button class="btn secondary" id="consent-deny" type="button">No thanks</button></div>
</div>
<script src="{B}assets/consent.js"></script>
</body>
</html>
"""
    with open(os.path.join(OUT, slug), "w") as f:
        f.write(html)

APP_LD = json.dumps({
    "@context": "https://schema.org", "@type": "WebApplication", "name": "Travel Shield",
    "url": DOMAIN + "/", "applicationCategory": "TravelApplication", "operatingSystem": "Google Calendar (web)",
    "description": "A Google Calendar add-on that spots your flights and gives you a pre-trip security checklist for your phone, cards and accounts.",
    "offers": {"@type": "Offer", "price": "0", "priceCurrency": "CAD"}})

FAQS = [
    ("Do I need to download an app?",
     "No. Travel Shield is an add-on inside Google Calendar on the web. You install it once from the Google Workspace Marketplace and it runs in the background."),
    ("What does Travel Shield read in my calendar?",
     "Only the title, start time and type of your events for the next 12 months, so it can spot flights. It does not read event descriptions, guests or locations. It adds its own reminder events, and only edits or deletes those."),
    ("Do you see my bank or card details?",
     "No. You only tick which banks you use from a list, so we can link to the right official page. We never ask for card numbers, passwords or account logins. Your answers stay in your own Google account and are not sent to us."),
    ("Who is it for?",
     "Right now, travellers from Canada. The links point to Government of Canada pages and Canadian banks. Other countries may come later."),
    ("How do I remove it and my data?",
     "Open Travel Shield in the Calendar side panel and choose “Delete my data and Travel Shield reminders”. Then uninstall it from Google Calendar's add-on settings."),
]

faq_html = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in FAQS)

INDEX = f"""
<div class="wrap hero">
  <h1>A pre-trip security checklist that lives in your Google Calendar</h1>
  <p class="lead">Add a flight and Travel Shield reminds you, before you leave, to lock down your phone, bank cards and email. Built for travellers from Canada. Free.</p>
  <a class="btn" href="{INSTALL_URL}">Install for Google Calendar</a>
  <p class="note">No app to download. No card numbers or passwords asked.</p>
</div>

<section id="how"><div class="wrap">
  <h2>How it works</h2>
  <div class="grid">
    <div><span class="step-num">1</span><h3>Install once</h3><p class="muted">Answer four quick questions: home city, phone, banks and email accounts.</p></div>
    <div><span class="step-num">2</span><h3>Book a flight as usual</h3><p class="muted">When a flight shows up in your calendar, including ones Gmail adds from booking emails, Travel Shield spots it within the hour.</p></div>
    <div><span class="step-num">3</span><h3>Get reminders at the right time</h3><p class="muted">Short reminder events appear in your calendar from 3 weeks out until 2 days before you leave. Open your flight to tick items off.</p></div>
  </div>
</div></section>

<section><div class="wrap">
  <h2>What's on the checklist</h2>
  <div class="grid">
    <div><h3>Destination</h3><p class="muted">Government of Canada travel advisory, travel insurance, Registration of Canadians Abroad, emergency contacts.</p></div>
    <div><h3>Phone</h3><p class="muted">Theft protection and lost-phone settings for iPhone, Samsung and other Android phones.</p></div>
    <div><h3>Money</h3><p class="muted">Your bank's official lost or stolen card steps, transaction alerts, and a backup card.</p></div>
    <div><h3>Accounts</h3><p class="muted">Backup codes and 2-step verification for Google, Apple and Microsoft, so a lost phone does not lock you out.</p></div>
  </div>
  <p class="note">Every link goes to the official source: the Government of Canada, Apple, Google, Samsung, Microsoft or your bank.</p>
</div></section>

<section id="privacy"><div class="wrap">
  <h2>Privacy first</h2>
  <ul class="clean">
    <li>Reads only event titles, start times and event types, to find flights.</li>
    <li>Your answers and progress are stored in your own Google account, not on our servers. We don't have servers.</li>
    <li>No card numbers, passwords, account logins or passport details. Ever.</li>
    <li>No ads. Your data is never sold.</li>
  </ul>
  <p><a href="{B}privacy.html">Read the full privacy policy</a></p>
</div></section>

<section id="install"><div class="wrap">
  <h2>Install</h2>
  <p>{PH("Google Workspace Marketplace link. Goes live after Google approves the listing.")}</p>
  <p class="muted">You must be {MIN_AGE} or older to use Travel Shield.</p>
</div></section>

<section id="faq"><div class="wrap">
  <h2>Questions</h2>
  {faq_html}
</div></section>

<section id="contact"><div class="wrap">
  <h2>Contact</h2>
  <p>{CONTACT_NAME}<br>Email: {CONTACT_EMAIL}</p>
  <p class="muted">We reply {RESPONSE}.</p>
</div></section>

<div class="sticky-cta"><a class="btn" href="{INSTALL_URL}">Install for Google Calendar</a></div>
"""

PRIVACY = f"""
<div class="wrap legal">
<h1>Privacy policy</h1>
<p class="draft"><strong>Draft.</strong> Not yet reviewed by a lawyer. Do not publish until reviewed.</p>
<p>Last updated: {PH("date")}</p>

<h2>Who we are</h2>
<p>Travel Shield is run by Anh Vo, based in Calgary, Alberta, Canada. Contact: {CONTACT_EMAIL}.</p>

<h2>What the Google Calendar add-on uses</h2>
<table>
<tr><th>Data</th><th>Why</th><th>Where it is kept</th></tr>
<tr><td>Title, start time, status and type of events in your main calendar for the next 12 months</td><td>To find flights and work out trip dates</td><td>Read when the add-on runs. Not copied, except the event ID, date and destination of trips it finds.</td></tr>
<tr><td>The ID of the event you open</td><td>To show the checklist for that flight</td><td>Not stored unless it is a trip</td></tr>
<tr><td>Your answers: home city (optional), phone type, banks from a list, account providers</td><td>To show only the steps that apply to you</td><td>Your Google account (Apps Script user properties)</td></tr>
<tr><td>Checklist progress and trip dates</td><td>To track what you have done</td><td>Your Google account. Deleted 30 days after the trip ends.</td></tr>
<tr><td>Reminder events the add-on creates</td><td>To remind you before you leave</td><td>Your Google Calendar. You can remove them at any time.</td></tr>
<tr><td>Your time zone and language from Google Calendar</td><td>To place reminders at the right local time</td><td>Your Google account</td></tr>
</table>
<p>We do not collect card numbers, passwords, account logins, passport details, event descriptions, guest lists or locations. The add-on runs on Google's Apps Script platform. We do not run our own servers and the add-on does not send your data to us or to anyone else.</p>

<h2>Google API data</h2>
<p>Travel Shield's use and transfer of information received from Google APIs will adhere to the <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>, including the Limited Use requirements. We do not use Google user data for advertising, we do not sell it, and no person reads it.</p>

<h2>Permissions the add-on asks for</h2>
<ul class="clean">
<li><strong>See, edit, create and delete events in your calendars</strong> (calendar.events): to find flights and to add and remove its own reminder events. It never changes or deletes your other events.</li>
<li><strong>Run as a Calendar add-on and read the event you have open</strong>: to show the checklist beside your flight.</li>
<li><strong>Run in the background</strong> (script.scriptapp): to check for new flights once an hour.</li>
<li><strong>Your language and time zone</strong> (script.locale).</li>
</ul>

<h2>This website</h2>
<p>The website uses Google Analytics only if you click "Allow analytics". See the <a href="{B}cookies.html">cookie policy</a>. Our site host may keep standard server logs ({PH("hosting provider and log retention")}).</p>

<h2>How long we keep data</h2>
<p>Trips are deleted automatically 30 days after they end. Your answers stay until you delete them. Choose "Delete my data and Travel Shield reminders" in the add-on to delete everything at once, then uninstall the add-on.</p>

<h2>Your rights</h2>
<p>Depending on where you live (for example under Canada's PIPEDA or the EU and UK GDPR), you can ask to access, correct or delete your data, object to processing, or withdraw consent. Since your data is stored in your own Google account, you can delete it yourself at any time from the add-on. You can also contact us at {CONTACT_EMAIL}. You may complain to the Office of the Privacy Commissioner of Canada or your local data protection authority.</p>
<p>Legal basis under GDPR: your consent when you install the add-on and grant permissions, and our legitimate interest in website analytics only where you have allowed it.</p>

<h2>Age</h2>
<p>Travel Shield is for people {MIN_AGE} or older.</p>

<h2>Changes</h2>
<p>If we change what data we use, we will update this page and the date above before the change takes effect.</p>
</div>
"""

TERMS = f"""
<div class="wrap legal">
<h1>Terms of use</h1>
<p class="draft"><strong>Draft.</strong> Not yet reviewed by a lawyer. Do not publish until reviewed.</p>
<p>Last updated: {PH("date")}</p>
<h2>What Travel Shield is</h2>
<p>Travel Shield is a free Google Calendar add-on that gives you a checklist of security steps before you travel, with links to official sources. It is general information, not legal, financial, medical or security advice.</p>
<h2>Who can use it</h2>
<p>You must be {MIN_AGE} or older.</p>
<h2>No guarantee</h2>
<p>We work to keep the checklist accurate, but banks, phone makers and governments change their pages and features. Always follow the official source. Completing the checklist does not guarantee your phone, money or accounts will be safe. Travel Shield may miss flights, for example if an event title does not mention a flight.</p>
<h2>Third-party sites</h2>
<p>Links go to sites we do not control. Their terms and privacy policies apply there.</p>
<h2>Your calendar</h2>
<p>Travel Shield adds reminder events to your calendar and can remove them. It does not change or delete your other events.</p>
<h2>Limitation of liability</h2>
<p>{PH("liability wording, to be written by a lawyer for Alberta and consumer law where users live")}</p>
<h2>Changes and ending</h2>
<p>We may change or stop Travel Shield. You can stop using it at any time by deleting your data in the add-on and uninstalling it.</p>
<h2>Governing law</h2>
<p>{PH("governing law, likely Alberta, Canada, to confirm with a lawyer")}</p>
<h2>Contact</h2>
<p>{CONTACT_EMAIL}</p>
</div>
"""

COOKIES = f"""
<div class="wrap legal">
<h1>Cookie policy</h1>
<p class="draft"><strong>Draft.</strong> Not yet reviewed by a lawyer. Do not publish until reviewed.</p>
<p>The Google Calendar add-on does not set cookies. This page is about the website only.</p>
<table>
<tr><th>Name</th><th>Type</th><th>Purpose</th><th>Set when</th><th>Expires</th></tr>
<tr><td>ts-consent</td><td>Local storage (essential)</td><td>Remembers whether you allowed analytics</td><td>You answer the banner</td><td>Until you clear it</td></tr>
<tr><td>_ga, _ga_&lt;ID&gt;</td><td>Cookie (analytics, Google)</td><td>Google Analytics: counts visits and pages viewed</td><td>Only after you click "Allow analytics"</td><td>Up to 2 years</td></tr>
</table>
<p>No other analytics, ad trackers, maps or third-party embeds are used. You can change your choice any time with "Cookie settings" at the bottom of every page. Choosing "No thanks" removes the Google Analytics cookies.</p>
<p>Google's own policy: <a href="https://policies.google.com/technologies/cookies">How Google uses cookies</a>.</p>
</div>
"""

NOTFOUND = f"""
<div class="wrap hero">
  <h1>We couldn't find that page</h1>
  <p class="lead">The link may be old or mistyped.</p>
  <a class="btn" href="{B}">Go to the Travel Shield home page</a>
</div>
"""

page("index.html", "Travel Shield: pre-trip security checklist in Google Calendar",
     "Free Google Calendar add-on for travellers from Canada. Spots your flights and reminds you to protect your phone, cards and accounts before you leave.",
     INDEX, schema=APP_LD)
page("privacy.html", "Privacy policy | Travel Shield",
     "What Travel Shield reads in your Google Calendar, where your answers are kept, and how to delete them.", PRIVACY, crumbs="Privacy policy")
page("terms.html", "Terms of use | Travel Shield",
     "The terms for using the free Travel Shield Google Calendar add-on.", TERMS, crumbs="Terms of use")
page("cookies.html", "Cookie policy | Travel Shield",
     "The cookies and storage the Travel Shield website uses, and how to change your choice.", COOKIES, crumbs="Cookie policy")
page("404.html", "Page not found | Travel Shield",
     "This page doesn't exist. Go back to the Travel Shield home page.", NOTFOUND)

with open(os.path.join(OUT, "robots.txt"), "w") as f:
    f.write(f"User-agent: *\nAllow: /\nDisallow: /404.html\n\nSitemap: {DOMAIN}/sitemap.xml\n")
with open(os.path.join(OUT, "sitemap.xml"), "w") as f:
    urls = "".join(f"<url><loc>{DOMAIN}/{p}</loc></url>" for p in ["", "privacy.html", "terms.html", "cookies.html"])
    f.write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
