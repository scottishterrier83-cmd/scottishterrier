# Assumptions log

| Decision | Reason | How the owner can change it |
|---|---|---|
| Use Next.js + React with an Express custom server and PostgreSQL managed by Prisma. | The requested deployment needs crawlable pages, a relational database, uploads, and server-side forms; the user explicitly requested Next.js and Express. | Set `DATABASE_URL` for the chosen PostgreSQL host before running the app. |
| One owner account; no visitor accounts or seller accounts. | The business model names one seller and explicitly excludes customer accounts. | There is no multi-account feature. |
| Use USD as the default currency and show “Price on request” for blank prices. | No currency or owner prices were provided. | Set the currency and dog prices in Admin. |
| Use 8 weeks as the default minimum collection age. | This is the prompt's stated default gate; it is not a legal determination. | Confirm local law and veterinary guidance, then update Minimum collection age in Admin. |
| New dogs and litters are unpublished; new dogs start Upcoming. | This avoids accidental publication and unsupported availability claims. | Publish owner-supplied records in Admin after review. |
| English is default; French uses `?lang=fr`. | No locale preference was supplied. | Use the header language selector and populate translated content in Admin. French copy still needs complete translation and review. |
| Planned means intended pairing only; it does not mean mating or pregnancy is confirmed. | This matches the supplied status definitions and avoids implied guarantees. | Change the litter status only when the owner has accurate information. |
| Ages are calculated from the owner-supplied date of birth; unknown ages stay blank. | Avoids fabricated ages. | Add a date of birth and estimated-date flag in Admin. |
| Only published owner material appears publicly; no real listings or testimonials are prefilled. | No genuine owner records, customer permissions, or media were supplied. | Add and review genuine records in Admin. |
| The owner reviews veterinary and health content before publishing it. | Health guidance needs qualified review and the prompt requires non-absolute claims. | Have a veterinarian review relevant guide copy and records before launch. |
| The supplied attachment ends at Section 22, while it refers to missing Sections 23–29 and Appendix A. | Requirements after Section 22 and approved French equivalents are not available in the supplied file. | Provide the missing sections/appendix and reconcile them against `docs/requirements-audit.md`. |
| Deployment credentials, SMTP credentials, domain, real contact details, policies, and owner media are not supplied. | These values must not be invented. | Configure environment variables and owner-controlled settings, then have the owner review legal content before launch. |
