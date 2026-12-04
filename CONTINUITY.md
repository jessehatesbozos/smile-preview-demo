# Smile Preview continuity

Updated: 2026-12-04

## Purpose and state

Standalone, static, white-label cosmetic teeth-whitening demonstration. This checkout is isolated at `/Users/sirjesse/codeman-cases/1/smile-preview-demo`; no existing product checkout was edited. No Foundry, OSDK, auth, database, paid API, or server-side image processing is used.

## Implemented

- Camera and local photo input; local MediaPipe Face Landmarker; before/after divider and brightness control.
- Conservative inner-mouth/enamel colour selection with a visible review overlay and add/erase brush. Unsupported face/photo detection clears stale face and mask state and requests a retake.
- URL-based practice branding and iframe embed snippet.
- Restrictive CSP blocks all off-origin connections. MediaPipe's attempted `https://odml.pa.googleapis.com/v1/log` telemetry request was observed blocked by CSP.
- The public UI says this is a cosmetic demonstration and not for clinical use. Patient-facing commercial deployment remains gated in `RELEASE_GATES.md`.

## 2026-12-04 commercial-readiness update

- Added a static practice configurator (`configure.html`) for practice name, accent colour, optional compressed logo, and optional public HTTPS booking destination. It generates a share URL and camera-enabled iframe snippet. Logo data is part of the public URL; only use a public practice mark, never patient or confidential imagery.
- Added a concise product overview (`overview.html`) with authentic application screenshots and a one-click Harbour Dental sample demonstration. The licensed sample photo is now intentionally included in `public/samples/` and `docs/samples/`; the current SHA-256 and CC0 source are recorded in `LICENSES.md` and shown on the licence page.
- Test evidence: `npm test` passed 5/5; `npm run build` passed; `npm audit --omit=optional` reported 0 vulnerabilities. Production preview browser check detected the sample (`Smile detected`) and observed only same-origin app, sample, MediaPipe JS/WASM/model, and local `blob:` requests. No third-party requests were observed.
- Interaction checks confirmed zero whitening pixel differences at 0% strength and changed pixels at 90%; the before/after divider moved to 55%; assisted brush add and erase changed the mask. Failure cases checked: unsupported TXT, corrupt JPEG, no-face image, and blocked model fetch each clear the preview and show an actionable error/retake state.
- Screenshots: `artifacts/screenshots/product-overview.png`, `configurator-practice-link.png`, `current-assisted-selection.png`, and `mobile-empty-state.png`.
- Commit `83078804503fd1cd64f4c5535f34bb8f0c2548f0` was pushed to the existing `main:/docs` GitHub Pages source. Pages workflow `47243014765` completed successfully (build, report, deploy). Live Playwright confirmed the overview, configurator, branded sample URL, same-origin sample/model/WASM, and “Smile detected”; request capture showed only same-origin resources plus the local `blob:` image URL. No off-origin request was observed.
- Release boundary unchanged: controlled cosmetic demonstrations use synthetic or licensed images only. Patient-facing use remains **not cleared**; accuracy, jurisdictional privacy/consent, accessibility/device/browser, iframe/policy, and user-interpretation review remain outstanding per `RELEASE_GATES.md`.

## Verified evidence

- Donor `ctbot000/face-beautifier`, commit `ca5ad40b58e2d0133de6b22282b29000d3667046`, MIT; notice retained. The unsafe donor threshold mask was not reused.
- `@mediapipe/tasks-vision` 1.0.1 Apache-2.0; exact model SHA-256 `64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff`, with Apache-2.0 basis and links in `LICENSES.md`.
- Prior local build at initial deployment: `npm test` 3/3 pass; `npm run build` pass; `npm audit --omit=optional` 0 advisories. See the dated commercial-readiness update above for current results.
- Playwright CLI/system Chrome verified licensed still-photo detection, no-face fallback, brand/accent parameters, mobile layout, same-origin model/WASM and local blob photo, and no external resource requests. Fake camera start/stop was exercised earlier in the same build workstream.
- Existing Chrome session could not be attached: no DevToolsActivePort/CDP endpoint is enabled and no Playwright extension exists. Its profile/session was left untouched; QA used an isolated in-memory Chrome context.

## Deployment

Published as a public static GitHub Pages site: https://jessehatesbozos.github.io/smile-preview-demo/ . Repository: https://github.com/jessehatesbozos/smile-preview-demo . The Pages build for commit `3fd0e59715c25f45c50283c2ff99cb70153a63ff` completed successfully from `main:/docs` (Pages build `1429562042`). Live Playwright verification on 2026-12-04 detected the licensed still photo, applied the configured brand/accent, loaded model and WASM from the same origin, observed the local photo as a `blob:` URL, and found no external resource requests. The live browser's CSP violation log confirms MediaPipe's `https://odml.pa.googleapis.com/v1/log` attempt was blocked. The live licensing page renders the donor MIT notice and exact model digest.

Retained live QA screenshots are in `artifacts/screenshots/`. The CC0 sample image is now intentionally included in the site and repository under the exact terms and provenance in `LICENSES.md`.

## Next action

Do not use the public demo for patient-facing deployment until every gate in `RELEASE_GATES.md` has been completed. The next validation step is supervised review with licensed/synthetic photos across representative lighting and mouth poses, comparing every output against its original.
