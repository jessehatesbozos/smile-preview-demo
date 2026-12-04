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

## Verified evidence

- Donor `ctbot000/face-beautifier`, commit `ca5ad40b58e2d0133de6b22282b29000d3667046`, MIT; notice retained. The unsafe donor threshold mask was not reused.
- `@mediapipe/tasks-vision` 1.0.1 Apache-2.0; exact model SHA-256 `64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff`, with Apache-2.0 basis and links in `LICENSES.md`.
- Latest local build: `npm test` 3/3 pass; `npm run build` pass; `npm audit --omit=optional` 0 advisories.
- Playwright CLI/system Chrome verified licensed still-photo detection, no-face fallback, brand/accent parameters, mobile layout, same-origin model/WASM and local blob photo, and no external resource requests. Fake camera start/stop was exercised earlier in the same build workstream.
- Existing Chrome session could not be attached: no DevToolsActivePort/CDP endpoint is enabled and no Playwright extension exists. Its profile/session was left untouched; QA used an isolated in-memory Chrome context.

## Deployment

Published as a public static GitHub Pages site: https://jessehatesbozos.github.io/smile-preview-demo/ . Repository: https://github.com/jessehatesbozos/smile-preview-demo . The Pages build for commit `3fd0e59715c25f45c50283c2ff99cb70153a63ff` completed successfully from `main:/docs` (Pages build `1429562042`). Live Playwright verification on 2026-12-04 detected the licensed still photo, applied the configured brand/accent, loaded model and WASM from the same origin, observed the local photo as a `blob:` URL, and found no external resource requests. The live browser's CSP violation log confirms MediaPipe's `https://odml.pa.googleapis.com/v1/log` attempt was blocked. The live licensing page renders the donor MIT notice and exact model digest.

Retained live QA screenshots are in `artifacts/screenshots/`; the CC0 test image itself is not included in the site or repository.

## Next action

Do not use the public demo for patient-facing deployment until every gate in `RELEASE_GATES.md` has been completed. The next validation step is supervised review with licensed/synthetic photos across representative lighting and mouth poses, comparing every output against its original.
