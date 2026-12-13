# Offline Edition journey preview

Run from the repository root with installed repository dependencies:

```sh
node tests/browser/edition-preview/generate-fixture.mjs
node node_modules/next/dist/bin/next dev tests/browser/edition-preview --webpack --hostname 127.0.0.1 --port 4183
```

Open http://localhost:4183/ (the 127.0.0.1 origin keeps a separate draft). Choose Coastal, Cultural and Wellness Editions, then Continue. Suggestions must appear first even with a saved wishlist: Customise, return to Editions, then Continue again; repeat after refreshing on Editions. The current route stays in the summary until an action is chosen. **Use this itinerary** goes straight to Preferences; continue to Details and confirm the real party once with **Apply travel party to all experiences**. Details blocks further progress while participants or required options are incomplete. **Customise this journey** applies the suggested route and opens editable Places, followed by Moments. Both **Build my own journey** buttons immediately clear destinations, experiences and dependent selections while retaining Editions and shared trip details. No wishlist-replacement popup is shown. Reopen **See a suggested itinerary** with an existing wishlist to check all actions, and reload to verify cleared selections remain empty. The normal builder persists only on the chosen local origin.

The generator reads retained repository files only and never executes migration SQL. Generated JSON and Next build output are ignored. The fixture strips Supabase photo URLs, contains no supplier/pricing records, and uses system font fallbacks. Public image hosts may still serve editorial photos. It imports the real builder with previewOnly enabled, returns an explicitly unpriced local estimate and rejects enquiry POSTs. No .env, Supabase client, live AI or admin workflow is used. Do not turn this fixture into a staging seed or deploy it as the public application.

Focused tests:

```sh
node --test tests/edition-recommendations.test.ts tests/apply-edition-suggestion.test.ts tests/experience-participation.test.ts
```


Reverse navigation check (14 December follow-up): Use → Preferences → Continue → Details → Back → Preferences → Back must reach the suggested itinerary, skipping Moments and Places. Refresh on Preferences and test Back again; refresh on the returned itinerary must keep that view. Choose Customise or Build my own and confirm their Preferences → Back → Moments → Back → Places sequence still works. No enquiry submission is needed.


## Partner recruitment preview

The same credentials-free server now exposes http://localhost:4183/partners through a visible **Partner with us** header link. The real landing component and real application UI are shared with the main site. Stays, Transport and Local Expertise open canonical `/partners/apply?type=accommodation|vehicle|guide` routes, with retained fixture options. The local application sets `previewOnly`; final submission stops before creating a request, and its local API also returns 403. No real application, upload or admin flow can be created from this fixture.

Check each pathway, required-field feedback, essentials/optional service details, draft type switching, review summary and desktop/mobile layouts. Landing copy supports English/German/French; the existing application labels remain English. Local notes and test inputs stay in the browser session. This is not a staging seed, production gate or deployment target.
