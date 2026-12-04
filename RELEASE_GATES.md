# Release gates

## Controlled cosmetic demonstrator

May be used for a supervised, non-clinical demonstration with synthetic or specifically licensed test images.

- Keep every image and landmark in browser memory; do not add upload, storage, analytics, accounts, or backend services.
- Process with same-origin model/WASM assets and retain the Content Security Policy that blocks off-origin runtime connections.
- Label the output a cosmetic preview only. Do not imply diagnosis, health assessment, treatment suitability, or a predicted clinical outcome.
- The automatic enamel region is a conservative colour-based suggestion. Show its selection overlay during refinement and let visitors add/erase with the brush; if no face is detected, clear state and request a retake.
- Confirm the changed area against the original with the before/after divider.

## Commercial patient-facing deployment

**Not cleared.** Before offering the feature to patients, require review and documented approval for:

- Accuracy and failure rates across real-world lighting, camera quality, skin tones, tooth shades, braces/restorations, and mouth poses. The current mask heuristic and landmark model have not had clinical or representative user validation.
- Privacy notice, consent language, local processing claims, retention/clear behavior, browser permissions, and applicable jurisdictional requirements.
- Accessibility, browser/device compatibility, iframe permissions, CSP and other response headers on the final hosting domain, and operational ownership.
- User research confirming the copy and visual effect cannot reasonably be read as a treatment result or clinical promise.

This product scope remains cosmetic only. Clinical scanning, diagnosis, oral-health assessment, and treatment prediction are excluded.
