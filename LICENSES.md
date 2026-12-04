# Licence inventory

The bundled code and model files are included for commercial redistribution under the listed terms. Preserve each upstream copyright and licence notice when redistributing.

| Component | Version / source | Licence | Included / evidence |
|---|---|---|---|
| Donor implementation | [ctbot000/face-beautifier](https://github.com/ctbot000/face-beautifier), commit `ca5ad40b58e2d0133de6b22282b29000d3667046` | MIT | Adapted inner-lip landmark contour and One Euro filter; full notice at `public/licenses/face-beautifier-MIT-LICENSE`. MIT permits use, modification, distribution, sublicensing and sale, subject to notice retention. |
| MediaPipe Tasks Vision | `@mediapipe/tasks-vision` 1.0.1 | Apache-2.0 | Runtime/WASM; copied into `public/vendor/mediapipe/wasm/`. Upstream package reports Apache-2.0 and includes its licence at `public/licenses/mediapipe-tasks-vision-Apache-2.0.txt`. |
| Face Landmarker model bundle | Google-hosted `face_landmarker.task` | Apache-2.0 | Local asset `public/models/face_landmarker.task`. SHA-256: `64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff`. The [model card](https://huggingface.co/litert-community/MediaPipe-FaceLandmarker) records this digest; a [MediaPipe contributor response on the question for this exact bundle URL](https://github.com/google-ai-edge/mediapipe-samples/issues/407#issuecomment-2139525442) states its underlying models are Apache-2.0. |
| Demonstration sample photo | “Smiling woman (Unsplash).jpg”, photo by Allef Vinicius, from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Smiling_woman_(Unsplash).jpg) | CC0 1.0 Universal Public Domain Dedication | Local sample at `public/samples/smile-demo.jpg` (1600×1066; SHA-256 `0f4f7af3558e0e85a9fc74ca75bd2f074904aacbfa0e07bc4218e1c323efd4a7`). Wikimedia records the pre-5 June 2017 Unsplash publication and CC0 dedication. The same public-domain image appears in the authentic sales screenshots. |
| Vite | `vite` 8.3.5 (development/build only) | MIT | Build tool; not shipped as application runtime. Exact lockfile dependency inventory is in `package-lock.json`. |
| Build-only npm dependencies | `@oxc-project/types` 0.156.0, `@rolldown/binding-darwin-arm64` 1.2.19, `@rolldown/pluginutils` 1.1.1, `fdir` 6.5.0, `nanoid` 3.3.20, `picomatch` 4.0.7, `postcss` 8.5.34, `rolldown` 1.2.19, `tinyglobby` 0.2.17, and `vite` 8.3.5 | MIT | Build/test tooling only; not included as application runtime. |
| Build-only npm dependency | `detect-libc` 2.1.2 | Apache-2.0 | Build/test tooling only; not included as application runtime. |
| Build-only npm dependency | `picocolors` 1.1.1 | ISC | Build/test tooling only; not included as application runtime. |
| Build-only npm dependency | `source-map-js` 1.3.0 | BSD-3-Clause | Build/test tooling only; not included as application runtime. |
| Build-only npm dependencies | `lightningcss` and `lightningcss-darwin-arm64` 1.33.0 | MPL-2.0 | Build/test tooling only; not included as application runtime. |

Exact versions and integrity records are pinned in `package-lock.json`. The package metadata for each pinned build dependency was checked locally; the MediaPipe package, generated runtime bundle, WASM, model and this inventory are included with the deployed demo. These permissive notices permit commercial use subject to their conditions; MPL-2.0 requires compliance with its file-level source and notice obligations if covered files are modified or redistributed. `npm audit --omit=optional` reported 0 known advisories at this build.

## Source checks

- Donor code: https://github.com/ctbot000/face-beautifier
- MediaPipe Face Landmarker web guide and asset format: https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker
- MediaPipe model card, licence statement and model digest: https://huggingface.co/litert-community/MediaPipe-FaceLandmarker
- MediaPipe contributor confirmation for the exact Face Landmarker bundle and its underlying model licences: https://github.com/google-ai-edge/mediapipe-samples/issues/407#issuecomment-2139525442
- MediaPipe project licence: https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE
- Pinned npm package metadata: https://www.npmjs.com/package/@mediapipe/tasks-vision/v/1.0.1
- Donor test image source (CC0 1.0, fixture only and not included in the application): https://commons.wikimedia.org/wiki/File:Smiling_woman_(Unsplash).jpg

The Google Storage model bytes were downloaded and SHA-256 checked against the model card. No model, WASM, source image, or browser credential is fetched from a third party at application runtime.
