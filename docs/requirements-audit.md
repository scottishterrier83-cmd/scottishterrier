# Supplied prompt coverage audit

**Scope:** compared the current source in this project to the user-supplied `Pasted text.txt`. The attachment contains Sections 0–22 and ends after Section 22. It references Sections 23–29 and Appendix A, but those sections are not present, so they cannot be audited. “Implemented” means code/content exists in the project; it does not mean a production deployment or a full external security/accessibility audit has occurred.

| Prompt section | Coverage | Notes |
|---|---|---|
| 0. How to use | Partial | Non-fabrication and safety were used as implementation constraints. Missing later sections prevent complete conformance assessment. |
| 1. Mission and model | Implemented | Single-owner catalogue, enquiry conversion, manual status changes, no checkout or customer accounts. |
| 2. Non-negotiable rules | Mostly implemented | Active listings exclude Sold/archived; history is owner-controlled; unique dog/litter references; no breeder biography; no invented production records; published health requires owner control. Requires a final content/code sweep before launch. |
| 3. Out of scope | Implemented | No payment, cart, reservation, visitor login, reviews/ratings, auctions, other breeds, third-party sellers, chatbot, or delivery calculator. |
| 4.1 Inspect before changing | Partial | The supplied folder was audited and existing work reused. No prior Git history/CI process was supplied. |
| 4.2 Research | Implemented | Non-copying research notes and design decisions are recorded in `docs/research-notes.md`. |
| 4.3 Architecture | Mostly implemented | Next.js + Express, PostgreSQL with Prisma migrations, admin authentication, Sharp image processing, private health files, locale fields, SMTP adapter, tests, hosting/storage/backups documented. Operational deployment, backup restoration, and SMTP delivery were not exercised. |
| 4.4 Assumptions log | Implemented | `docs/assumptions.md` records choices and owner-configurable inputs. |
| 4.5 Verified phases | Partial | Core unit tests and production compilation run. No CI configuration, phase-by-phase commit history, or comprehensive integration/accessibility/security test suite was supplied. |
| 4.6 Demo data | Implemented | Fictional `DEMO-` seed command refuses production; `npm run demo:remove` removes demo entries. No demo data is seeded into production by default. |
| 5. Brand and design | Partial | Charcoal/cream/gold design tokens, responsive cards/forms/gallery, reduced-motion rules, image focal point, and textual fallback exist. The exact wordmark and many interactions exist. Self-hosted/subsetted font requirement and contrast verification for every text combination are incomplete; no automated contrast report exists. |
| 6. Sitemap/navigation | Mostly implemented | Seven primary destinations, language selector, skip link, mobile menu, sitemap/robots, 404/error/maintenance and secondary links exist. Sticky condensed header behavior, French completeness, and end-to-end keyboard/focus verification need review. |
| 7. Available catalogue | Mostly implemented | Search, status/sex/age/colour/price filters, sorting, pagination, empty state, references, status labels, and active-only query exist. Filter text is not fully localized; verify exact card language and all WCAG states before launch. |
| 8. Dog records | Mostly implemented | Admin dog records include identity, sex, DOB, colour, price, location, bilingual descriptions, status, publication/history, parent links, readiness date, photos and focal point. Some owner-requested record fields/CRUD details may be absent; see gaps below. |
| 9. Dog photos | Partial | Admin gallery upload supports multiple images, Sharp WebP conversion/resizing/metadata removal, alt text and focal point. Litter/parent galleries and video upload are not implemented; photo caption editing/order is limited. |
| 10. Dog profile | Mostly implemented | Public profile has listing data, health disclaimer/records, parent links, history state, enquiry/visit links, gallery and related catalogue navigation. Exact verbatim action wording, language coverage, public contact controls, and all status variants need a final content review. |
| 11. Enquiries | Mostly implemented | Dog/litter/general/contact forms, validation, consent version, spam honeypot/timing/rate limit, duplicate flags, snapshot, confirmation route, review flag for sold/archived race, email notification/optional acknowledgement, status, private notes, CSV, and no automatic status change exist. Missing advanced search/filter, one-tap WhatsApp/email contact, full error-preservation UX validation, CAPTCHA, and complete localization. |
| 12. Visits/appointments | Partial | Visit request creates linked enquiry and appointment; owner can update status. No simple agenda view, two distinct time-window fields, and full one-tap contact workflow; localization is partial. |
| 13. Upcoming litters | Mostly implemented | Litter list/detail, statuses, parent links, estimates, puppies, enquiry and waitlist links exist. Parent/litter photo gallery, all published-field controls, and complete admin status/documentation workflow need more work. |
| 14. Waiting list | Mostly implemented | Preference fields, consent, generated reference, admin list/status/duplicate flag/removal/CSV and litter link exist. Search/filter/notes and complete localized confirmation/management UX are missing or partial. |
| 15. Previous litters/sold dogs | Mostly implemented | Completed/history litters and sold/archived dogs can be shown with history flag; active listings exclude them; historical profile has no enquiry. Litter gallery, year filter and full development history UX are incomplete. |
| 16. Development gallery | Partial | Dated bilingual updates, draft/published state, scheduled visibility and EXIF-safe photo capability exist in schema/UI. Uploading media for updates, stage filter/configuration, and full publication UX are not complete. |
| 17. Parents/breeding | Partial | Parent profiles, bilingual fields, parent health, litter links, and pedigree JSON rendering exist. Pedigree editing/document attachment, 3-generation structure, parent photo upload, complete breeding pair/outcome/private notes management are incomplete. |
| 18. Health records | Partial | Private/published records, owner labels, microchip visibility, document upload outside public root, controlled routes, test suggestions, and disclaimer exist. Test catalogue is not owner-managed; record schema/UI does not cover every specified field/result; document publish warning is not a blocking per-document confirmation; parent/public API paths need a security review. |
| 19. Guide | Partial | Guide hub and article pages with bilingual content slots, categories, last-reviewed field, health disclaimer, and owner CRUD exist. Four seed articles are unpublished drafts; health copy requires veterinary review before publication. Table of contents, reading time, related articles, and complete French copy are missing. |
| 20. FAQ | Partial | FAQ database/admin CRUD, homepage flag, accessible native disclosure, deep-link IDs and FAQ schema exist. The requested English question set and categories are seeded with neutral answers; French is mostly empty, reorder UX is limited, and homepage preview is missing. |
| 21. Contact | Mostly implemented | Owner-configured contact values only, form validation/consent, spam controls and general enquiry persistence/notification exist. Phone-or-email field validation is present but translated field errors and data preservation need integration review. |
| 22. Testimonials | Partial | Admin requires permission details/date, stores original text/language and translation, controls publication, and public section hides when none. Original text preservation/meaning-change audit is not enforced; permission evidence upload/private attachment and all display options are incomplete. |
| 23–29 and Appendix A | Not assessable | These sections and the approved French copy are absent from the supplied attachment. |

## Main remaining work before production

- Complete or verify every functional item marked Partial/Mostly implemented, particularly French translations, FAQ seed content, health-record fields and publication warnings, media galleries, enquiry/waitlist search filters, appointment agenda, and pedigree/breeding record management.
- Add integration tests for Express routes, admin authorization/CSRF, migrations, publication boundaries, form submission, upload handling, and status/welfare gates; add accessibility/contrast checks.
- Review owner-authored policies, privacy/consent wording, health content, and translated content with qualified people before publication.
- Configure production secrets, domain, SMTP and persistent storage. Exercise backup restoration and production startup in the chosen host environment.
- Supply the missing Sections 23–29 and Appendix A to complete the full requested comparison.

## Verification performed for this handoff

See the task response for the exact commands and results run. A successful build or unit test run is not evidence that every browser interaction, production integration, or requirement above is complete.
