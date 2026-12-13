# Partner recruitment redesign — first local draft

The owner requested a quieter revision. See [the current minimal refinement](partner-minimal-refinement-20261214.md); the original design below is retained as history.

Prepared 14 December 2026 on `codex/partner-recruitment-redesign-20261214`, from the published Back-navigation source `c995a56dae891c403341e120217eb4f4d6d2a7b9`. The owner authorised local implementation in the voice conversation and reserved staging publication for later approval. No branch push, staging access or deployment is included in this work.

## Review the design

Open http://localhost:4183/partners while the isolated local preview server is running. **Partner with us** is now a visible top-navigation link, including at mobile width. The logo returns to the local journey builder. The landing page has a split image/typography hero, gold Become a partner action, three visual Stays/Transport/Local Expertise paths, a concise value story and three review steps. It no longer presents unverified customer experiences or depends on catalogue queries. English, German and French landing copy is included. Existing illustrative photographs are reused without naming them as actual partner properties or people.

Each path opens the real application component with the correct canonical partner type. Its existing four stages, required fields, optional uploads, validation, drafts, payload, idempotency and admin review remain. The visual treatment now matches the landing page: clear progress, a contextual desktop sidebar, improved field spacing, essentials first, optional service details in a disclosure, a review summary and focus movement between stages. The form's existing English labels remain English.

The normal site still exposes its current customer journey routes; this change does not implement a partner-only production launch or alter booking availability. That release scope and the public domain require a separate production decision.

## Local verification

- 21 focused partner, integrity and localisation tests pass. Root and isolated-preview TypeScript, scoped ESLint, whitespace checks and the final credentials-free Next build pass.
- Local browser verified all three canonical paths; guide completion through Contact/Context/Service/Review; required-field feedback and focus; derived district/province; optional-details disclosure; summary data; preservation of common draft fields while changing partner type; desktop and 390px layouts; and all three landing languages. A German headline clip was found and fixed; final headings fit without horizontal overflow. All landing photographs loaded; no browser console errors were recorded.
- The local-only application uses `previewOnly` to stop before constructing/submitting a payload. Its own `/api/partner-applications` route also rejects POST. The final action showed a local-preview explanation and retained the review/draft; no application was sent. The normal application defaults to its unchanged submit behaviour.
- Browser tests were checked manually through the authorised browser interface. The existing browser spec was updated for opening the optional service-details disclosure; no claim of executing the Playwright suite is made.
- The partner-page assertions now follow the deliberately changed recruitment-only presentation. One stale success-view assertion was corrected to recognise the existing translated Pending fallback; the success view itself was unchanged.

## Preservation and limits

The existing server application/review/conversion routes, validation helpers, database commands, upload privacy, financial rules, deployment protections and Human UAT HOLD are preserved. No live application receipt, upload, admin conversion, payment or end-to-end Production flow was exercised. The local fixture uses retained destination/experience options and system font fallbacks. Staging evidence from earlier releases does not validate this unshipped redesign. Photography remains subject to the owner's final publication/content review.

Tracked source backup: `../../evidence/partner-recruitment-before-20261214.zip` relative to this document (SHA256 `97a806c756c597ada6a8edd8d8510296fdd0881b64122c6cb76ee08ca1265715`). It contains source/bundled assets, not database records or remote photograph copies. The original source and all existing dirty workspaces remain retained.

Pending: owner design review, then a bounded staging publication approval and hosted check. A partner recruitment public launch remains a separate production decision.
