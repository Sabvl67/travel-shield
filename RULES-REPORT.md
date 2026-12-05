# Project rules check: Phase 1 (2026-12-05)

Scope: Google Calendar add-on (`addon/`) and homepage with legal pages (`site/`).

## Design and copy
| Item | Status |
|---|---|
| No purple gradients, pill buttons, emoji icons | Done (teal accent, 6px corners, SVG icon) |
| No cursor or heavy scroll animations | Done |
| No AI photos, vague hero, em dashes | Done (no photos; grep found no em or en dashes) |
| CTA above the fold + sticky on mobile | Done ("Install for Google Calendar") |
| Clear button labels | Done in site and add-on ("Add prep reminders to my calendar", etc.) |

## Honesty
| Item | Status |
|---|---|
| No fake reviews, metrics, counters | Done (none used) |
| Real reviews and business facts from owner | Not applicable yet (no reviews shown) |
| Placeholders marked, not launched | Done: contact email, owner legal name, dates, hosting, governing law, liability, Marketplace link |
| Rights to assets | Done: system fonts, own SVG, share image made with DejaVu font (free licence). Add-on logo is a Google Material icon (Apache 2.0), replace before launch |
| Bank and device instructions | Every link is to the official source; bank items only say "open your bank's page and save the number" |

## Pages and content
| Item | Status |
|---|---|
| Privacy, terms, cookie policy | Done, labelled drafts |
| Refund policy | Not applicable (free, no payments) |
| Custom 404 | Done |
| Thank you page after inquiries | Not applicable (no form; contact by email) |
| 5 FAQs | Done, need owner approval |
| Response time | Done ("within 3 days", owner approved) |
| Contact name and method | Name "Travel Shield" done; email not done |
| Breadcrumbs and internal links | Done on legal pages |

## SEO
| Item | Status |
|---|---|
| Unique titles and descriptions | Done |
| Share image, favicon, robots.txt, sitemap | Done |
| WebApplication schema | Done, matches visible "free" and Calendar add-on |

## Accessibility
| Item | Status |
|---|---|
| Contrast | Done: body 14.8:1, muted 6.5:1, accent 7.6:1, placeholder 7.2:1 |
| Alt text | Done (logo decorative, empty alt next to brand text) |
| Keyboard, focus | Done: native links/buttons/details, visible focus ring, skip link |
| Forms | Not applicable on site. Add-on forms use Google's card widgets |
| Not verified | Screen reader pass and the add-on cards inside Calendar |

## Privacy and law
| Item | Status |
|---|---|
| Minimal data | Done: reads only event id, title, start, status, type. No descriptions, guests, locations. Answers stored in user's own Google account |
| Consent wording | Done in add-on setup card (link to privacy policy). No marketing opt-in exists |
| Google Analytics | Not done: no GA4 ID yet. Site code ready, loads only after consent. The add-on itself has no analytics (card UI can't run GA) |
| Cookie consent | Done: banner with equal Allow / No thanks, blocks GA until allowed, "Cookie settings" link to change, withdrawing deletes _ga cookies |
| Minimum age | Done: 16+ in terms and privacy |
| Google API Limited Use statement | Done in privacy policy (required for OAuth verification) |
| Laws checked from official sources | Not done: GDPR, PIPEDA, CASL, Quebec Law 25 review still needed. No emails are sent so CASL likely does not apply yet |
| Legal pages match behaviour | Done, drafts until lawyer review |

## Other risks
- "Travel Shield" name: a US trademark record for TRAVEL SHIELD exists (justia.com, serial 74343081). I could not see if it is active or what it covers. Check before buying a domain.
- Flight detection relies on event titles. It will miss flights titled only with a flight number.
- Unverified add-on: works for up to 100 test users with Google's warning screen.
- Quebec users: Law 25 may need French-language versions and a named privacy officer.

## Before launch
| Item | Status |
|---|---|
| Custom domain | Not done (owner has none yet) |
| "Made with AI" tag | Not applicable (none added) |
| Tested | Add-on logic tested with a mock of Google's services (trip grouping, reminders, checkboxes, return date, ignore, delete all). Site checked in headless Chrome at 1280px and 390px. Not tested inside real Google Calendar yet |
