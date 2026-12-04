# Offline Edition journey preview

Run from the repository root with installed repository dependencies:

```sh
node tests/browser/edition-preview/generate-fixture.mjs
node node_modules/next/dist/bin/next dev tests/browser/edition-preview --webpack --hostname 127.0.0.1 --port 4183
```

Open http://127.0.0.1:4183/. Choose Coastal, Cultural and Wellness Editions, then Continue. Test Use this itinerary, enter the party in the upfront Who is travelling? form and Apply travel party to all experiences. Adjust individual participants with the visible Edit participants buttons, or use Customise to edit destinations. Reopen See a suggested itinerary with an existing wishlist to test cancellation/replacement. The normal builder persists on this localhost origin; Build my own journey preserves that wishlist.

The generator reads retained repository files only and never executes migration SQL. Generated JSON and Next build output are ignored. The fixture strips Supabase photo URLs, contains no supplier/pricing records, and uses system font fallbacks. Public image hosts may still serve editorial photos. It imports the real builder with previewOnly enabled, returns an explicitly unpriced local estimate and rejects enquiry POSTs. No .env, Supabase client, live AI or admin workflow is used. Do not turn this fixture into a staging seed or deploy it as the public application.

Focused tests:

```sh
node --test tests/edition-recommendations.test.ts tests/apply-edition-suggestion.test.ts tests/experience-participation.test.ts
```
