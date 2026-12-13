# Partner interface — minimal refinement

14 December 2026. The owner rejected the first local visual direction and selected **Minimal and refined — quiet layout, compact application**. This revision is local on `codex/partner-minimal-refinement-20261214`, from retained first-draft source `1e429fbff009f2567420a8a9b99452b1ae8eb26e`. No push, staging access or deployment is authorised by this local review.

## Current review

- Application: http://localhost:4183/partners/apply
- Landing: http://localhost:4183/partners

The application now uses a centred, narrow form with restrained sans-serif typography, simple progress tabs, light dividers and compact accessible controls. The oversized introduction, dark sidebar, decorative marks and panel treatment have been removed. Existing four-stage navigation, required fields, draft handling, service disclosures and the local submission guard remain. Missing service fields now use readable labels instead of internal keys.

The landing page is shorter: one small landscape image, a plain introduction, three text pathways and a concise explanation of next steps. English/German/French landing copy is retained. Application labels remain English, as before. The Partner with us header link remains visible in the local fixture.

## Verification

21 focused partner/integrity/localisation checks passed, together with root and isolated-preview TypeScript, scoped ESLint, whitespace checks and the full credentials-free Next build. The browser used a separate draft on 127.0.0.1 to leave the owner's open localhost application inputs alone. Accommodation was completed through Review with synthetic values; the missing-service message showed destination/room/capacity labels correctly. The final preview action stopped before sending anything. Transport and Guide routes selected their canonical types and preserved common contact fields. Desktop at 1440px and mobile at 390px fit without horizontal overflow; all three landing languages fit their headings. The existing landscape photograph loaded. No console errors were recorded. No real application, upload or admin workflow was exercised.

The submission/review/conversion APIs, shared validation helpers, global brand styles, financial rules, deployment protections and Human UAT HOLD remain unchanged. The first local design remains in its branch and in `partner-recruitment-first-draft-20261214.zip` in the coordination evidence folder, SHA256 `2fa35ffb8ee8de57ee2cb9b0a2fb78ce91c1b3518ea061a637e1920924434b20`.

Pending: owner design review, then separately approved staging publication/verification. Production/domain decisions remain separate.
