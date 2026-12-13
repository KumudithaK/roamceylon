# Edition-led suggested journeys — local prototype

Updated 13 December 2026. Latest entry-flow simplification is prepared locally; the published staging source remains the 4 December release until separately authorised publication. Implemented and tested on `codex/edition-itineraries-20261204`, starting from `65b1acc48b97b6e202841d3f259037e35087495a`. The feature is wired into the normal `/journey-builder` page and uses deterministic catalogue matching without live AI. Publication state and exact hashes are tracked in the coordination workspace release manifest.

## Customer behaviour

Select one or more Editions, then continue to see the suggested itinerary first, including when a saved wishlist exists. Returning from Editions always reopens this choice; it does not automatically apply or clear the existing route. A complete match shows one coherent, ordered route with 3–5 destinations, one core experience per stop and suggested nights. All selected Editions must be represented by the experiences collectively. Unknown, held, inactive, incomplete or stale catalogue records cannot produce an actionable partial match. Unsupported combinations offer the existing custom builder.

- **Use this itinerary** applies the proposed stops, experiences and nights, then skips Places and Moments to open Journey Preferences. All choices remain editable through the earlier chapter links. Details provides one travel-party form; enter the real party once and apply it to all selected experiences. Required experience options and individual participant exceptions remain available there.
- **Customise this journey** applies the same proposal and opens the existing destination editor. Add or remove places and experiences normally; dependent selections and route legs remain consistent.
- **Build my own journey** is the primary gold action, shown in a forest-green panel above the suggestion. It opens the full custom editor with destinations, experiences and their dependent selections cleared. Editions, dates, whole-trip travellers, endpoints and general preferences remain. Both gold buttons perform the same reset. Below the route, Use this itinerary is forest green, Customise this journey is outlined, and Build my own journey is gold. All three actions are also offered together below the suggested itinerary, with Build my own journey highlighted in gold.

A restored wishlist remains in the editor until the traveller explicitly opens **See a suggested itinerary**. The explicit Use, Customise or Build my own button is the traveller’s instruction; no replacement/reset confirmation dialog is shown. Suggested-route replacement preserves actual dates, whole-trip travellers, compatible participant groups, stay preferences and notes; removes obsolete supplier selections and invalid plan references; and normalises transport legs. New experience participants remain unconfirmed until the traveller applies their party or saves an individual group. The party form is visible in Moments for custom journeys and in Details for every journey with experiences, with duplicate traveller inputs hidden. Continue and proposal entry remain blocked for incomplete participants/options; no full experience card has to be opened. No dates, traveller numbers, prices, availability or supplier confirmations are invented.

The 3–5 stop limit applies to suggestions, not to the custom builder. Both choices continue through the existing builder and enquiry/admin contracts. The Edition detail-page entry and an admin editor for templates are not implemented in this prototype.

## Example

Choose **Coastal + Cultural + Wellness**:

| Stop | Suggested nights | Core experience | Edition represented |
| --- | --- | --- | --- |
| Galle | 2 | Southern Beeralu Lace Artisan Encounter | Cultural |
| Mirissa | 2 | Mirissa Headlands & Hidden-Cove Photography Walk | Coastal |
| Tangalle | 2 | Oceanfront morning yoga and sound healing workshops | Wellness |

All eight single Editions have a valid source-fixture route. The engine checks draft editorial corridors, resolves stable slugs to actual catalogue IDs, and covers the complete selection. It does not join unrelated routes or silently ignore an Edition. Some combinations deliberately fall back to custom planning.

## Local preview and verification

Preview: http://127.0.0.1:4183/ while the local server is running. The shared retained-source fixture contains eight Editions, 29 mapped destinations and 121 publicly discoverable experiences. It combines repository JSON/editorial data with retained Sporting JSON, read from migration source without executing SQL. It is not a fresh staging catalogue export.

The isolated preview imports the real builder. It has a local estimate stub with no prices and a blocked enquiry endpoint, loads no project environment files, strips Supabase-hosted image URLs, and makes no database or AI calls. Optional editorial photographs load from public image hosts. Fonts use local system fallbacks. Changing preview language is a display preference and does not reset the journey.

**Verified:** single Heritage route; three-Edition southern blend; Use; participant continuation guard; reload/restore; replacement cancellation and confirmation; Customise; removing Tangalle and its linked experience; adding Colombo; removing the artisan experience; adding seafood dining with explicitly confirmed party size; carry-through into Preferences; Build my own journey preserving the draft; English/German/French suggestion interface; mobile title and confirmation layout. No browser console errors were recorded. A clipped mobile hero title was found and fixed, and the redundant disabled Continue control was removed while route choices are displayed.

**Tests:** 36 new engine/application/participant tests pass, including all 255 Edition subsets, UUID resolution, stale/tampered suggestions, atomic replacement, preservation and non-mutation. The first prototype selected-regression run totalled 87 tests: 85 passed; two legacy source-regex assertions fail identically on the unchanged starting commit (translated ARIA label and translated destination ordinal). Existing tests were not weakened. Full TypeScript and scoped ESLint checks pass, and `git diff --check` is clean. React review covered hook order, derived state, immutable transitions, type-only client/server imports, accessible controls and dialogue focus return.

**Limits:** no live catalogue, AI, staging UAT, price calculation, enquiry delivery or admin workflow was exercised. Automation did not retain date/time values in the existing native inputs, so browser continuation beyond Details is not claimed; date preservation is covered by the pure state-transition tests. The local Next development command emitted a security upgrade reminder; dependency review remains separate from this feature and no upgrade was made.

Evidence: `../../evidence/verification.json`, baseline comparison outputs and desktop/mobile screenshots in the feature preparation directory. Reproduction instructions are in `tests/browser/edition-preview/README.md`.

## Source protection and next steps

Verified source ZIP, Git recovery bundle and independent restore are retained in `../../backups/elava8-before-edition-itineraries-20261204/` relative to this worktree. The backup covers tracked source, bundled assets and available history, not live database data or remote photos. Existing dirty workspaces, original AGENTS.md, staging release, trusted baseline and guards are preserved. Human UAT remains HOLD; profit sharing remains deferred.

Pending: owner reviews the local route presentation and editorial choices; address feedback and the two legacy test expectations plus dependency reminder; prepare an exact-commit staging publication proposal with rollback before requesting its separate approval. No protected operation is authorised by this prototype.


## Participant bottleneck correction — 4 December 2026

The owner identified that suggested experiences were already selected but their participant setup was hidden inside the full detail view. Moments now starts with **Who is travelling?**, visible adult/child/infant inputs and **Apply travel party to all experiences**. This explicit action atomically updates whole-trip travellers and every selected participant group. It does not invent a party, pick rates, change price configuration or modify supplier selections.

Each selected experience has a visible **Confirm participants**, **Edit participants** or **Choose an option** action. Its compact dialog supports individual groups and existing required options, validates each traveller category against the whole trip, and supports cancellation. Required saved option choices remain enforced. Continue focuses the panel if setup is incomplete, and normal progression is available once complete. The original custom selection path remains compatible.

A fresh browser journey on `localhost:4183` kept the owner's `127.0.0.1:4183` draft separate. Selecting Coastal + Cultural + Wellness and Use showed all three pending experiences and a disabled Apply button while the party was empty. Entering two adults and one child and applying once confirmed all three. An over-party individual edit was blocked; cancellation preserved counts; a one-adult exception saved successfully. Continue reached Preferences with the correct per-experience groups (1/3/3); returning and reloading preserved them. At 390px the panel and inputs fit without overflow. English, French and German rendered, and no browser console errors were recorded.

Seven new participant tests plus the previous 28 feature tests pass; nine persistence/localisation regressions also pass (44 checks across those runs). Full TypeScript, scoped ESLint and diff checks pass. Screenshots and the specific update record are in the sibling evidence directory. No staging, Production, AI, UAT, deployment or financial-rule operation was performed. Pending: owner reviews this local flow; final release checks; separate staging publication approval.


## Existing-website integration and release preparation

The owner clarified that the new feature should be integrated into the existing ELAVA8 website, rather than changing domains. The normal `/journey-builder` route already imports this builder with the real JourneyService catalogue. Only the isolated preview uses generated fixtures and the unpriced local endpoint. Root TypeScript excludes that separate preview application; its own TypeScript check remains required.

A read-only Codex review identified one cross-tab handoff gap: a previously opened request form could receive restored state with unconfirmed participants. QuotationModal now rechecks current selected experiences, groups and required options immediately before creating its handoff or fetching the enquiry endpoint. A shared pure selector serves navigation and submission. The follow-up review accepted the fix; no API, financial rule or privilege changes were needed.

The main website built successfully without database credentials after patching Next and its ESLint configuration from 16.4.1 to 16.4.5. The runtime dependency audit reports zero vulnerabilities. Existing image quality values 75 and 88 are now explicitly allowed. All other locked package versions were preserved, including fastq 1.20.1. Eight inherited development-tool audit findings remain outside the runtime release patch.

The full candidate suite reports **610/622 passing**, with **zero newly failing checks**. An independent extraction of the verified starting backup reproduced all twelve remaining failures plus two old localisation source assertions that are now corrected. Remaining failures concern prior localisation/rebrand/PDF-loader expectations and the prior raster provenance assertion; no protected asset, hash or baseline was changed to clear them. Root/preview TypeScript and scoped lint are checked separately from build generation. This is staging feature-readiness evidence, not Production acceptance or clearance of Human UAT HOLD.

Publication target: the existing protected staging alias `roam-ceylon-git-commercial-readiness-staging-roam-ceylon.vercel.app`, project `prj_1UyIsBoedY2TF9rhHZhfywZ61pp0`, team `team_mJg3th6VO3aRCRLETmuswRWB`, branch context `commercial-readiness/staging`. Retain deployment `dpl_68QzEC2CP4nRsqhzUSyb5wf7fSZ6` as the previous site and rollback reference. Keep the protected Git baseline `a353e2705eca4132109e80b7ca77d5c9e3a148b2` unchanged; publish source on the separate feature branch and use an exact-commit preview build. Do not alter project environments, database records, protection or the trusted baseline. Stop on alias, target or protection drift, ambiguous privileged results, or a failed provider build. No domain connection or Production opening is included.


## Entry-flow simplification — 13 December 2026

Prepared on the separate `codex/journey-entry-flow-20261213` branch from the retained `448432796ac6d70a51725e9b7220ff5651032ed9` release. The owner requested a distinct shortcut for Use, a blank route for Build my own and removal of the wishlist-replacement question. These instructions supersede the historical 4 December confirmation/preservation behaviour recorded above. All three choices remain editable. The shared party-confirmation and required-option rules are retained in Details rather than forcing the suggested-route customer through destination and experience selection. No automatic party size or experience option is invented.

Local verification: 53 focused recommendation, transition, participant, persistence, localisation and builder regressions pass. TypeScript, scoped ESLint and a full Next build without Supabase credentials pass. Browser checks used the credentials-free retained-source preview: Use reaches Preferences directly with both an empty and existing wishlist; Customise opens all three selected stops; both gold Build buttons reset immediately; Editions and the actual party are retained; refresh does not restore cleared stops; Details has one adult/child/infant form and blocks continuation until groups are confirmed. No console errors were recorded. Date and general-preference preservation are covered by state-transition tests. The separate launch/UAT HOLD remains unchanged.

Pending: obtain bounded staging publication/verification approval, verify the hosted three entry paths without submitting an enquiry, then owner acceptance. No staging/Production access, deployment, live enquiry, UAT, financial change or baseline modification was performed for this update.


## Suggestion-first entry — 13 December 2026

Continue from Editions explicitly opens the suggestion chooser, even after Customise/Build previously opened the manual editor or when the same Editions have a saved wishlist. It leaves destination, experience and traveller state untouched until an explicit action is chosen. Back-navigation from later chapters still opens normal editing after the customer has chosen their path. Existing unsupported-Edition fallback remains available.

Verified locally with a three-stop saved wishlist: return to Editions → Continue shows the suggestion first and retains all three stops/experiences in the summary; Customise opens the editor; returning to Editions, refreshing and continuing again shows the suggestion without a replacement dialog. No browser console errors. All 53 focused regressions, TypeScript and scoped ESLint passed. This follow-up remains local on the existing separate entry-flow branch; staging publication/verification and owner acceptance remain pending.


## Symmetric Back navigation — 14 December 2026

Local follow-up on `codex/journey-back-navigation-20261214`, based on the published `9121588a0244dc876428e4ad800f0f3f1108d689` release. Use sets a saved `journeyPath` of `suggested`: Preferences → Back returns directly to the itinerary screen, skipping Places and Moments in reverse. Details → Back still returns to Preferences, and itinerary → Back returns to Editions. The route and trip details remain selected while navigating. The saved choice survives refresh on Preferences and on the itinerary screen. Optional chapter links remain available.

Customise and Build my own explicitly set the path to `custom`; their normal Places → Moments → Preferences sequence works in both directions. Legacy drafts without a saved path retain the normal editing sequence until Use is chosen. Existing draft storage remains compatible; no server route, financial rule, database schema or deployment protection changed.

Local browser checked Use → Preferences → Details → Back → Preferences → Back → itinerary, refresh on both itinerary and Preferences, switching from Use to Customise (Preferences Back reaches Moments), and switching from Use to Build (Preferences Back reaches Moments, then Places). Existing selections remained visible, no replacement dialog appeared, and no console errors were recorded. All 54 focused regressions, TypeScript and scoped ESLint passed. Publication is pending separate approval; no staging access, live submission or UAT was performed for this follow-up.
