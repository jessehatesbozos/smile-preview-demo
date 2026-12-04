# Smile Preview

An isolated, static white-label smile-brightness demonstration for dental practice websites. Camera frames and uploaded photos are processed in the visitor's browser with the locally bundled MediaPipe model. A restrictive Content Security Policy blocks external runtime connections, including the MediaPipe telemetry endpoint. There is no app server, account, database, analytics, or image upload. The interface labels this as a cosmetic demonstration, not for clinical use.

Live isolated demo: https://jessehatesbozos.github.io/smile-preview-demo/

## Run locally

```sh
npm ci
npm run dev
```

The Vite development server listens on `http://127.0.0.1:5179`. Build the deployable site with `npm run build`; output is written to `dist/`. Serve the `dist/` directory from any static host with HTTPS to enable camera use. No vendor API keys or paid service are required.

## White-label configuration

Set `brand` and `accent` URL parameters. The brand is plain text and the accent accepts a six-digit hex color.

```text
/?brand=Harbour%20Dental&accent=%2318796c
```

The **Embed options** button produces an iframe snippet that grants camera permission only to the embedded app. The parent practice website must itself be served over HTTPS and may need an iframe camera Permissions Policy, for example `Permissions-Policy: camera=(self "https://your-demo-host")`.

## Local privacy behavior

- Images are decoded into browser memory and are never uploaded or persisted by this application.
- Face landmarks are computed in the browser with the locally hosted model and WASM runtime.
- The page policy blocks off-origin network connections, including model telemetry; verify the deployed host retains this policy.
- The camera stream is stopped when the visitor presses **Stop camera**, clears the preview, or leaves the page.
- Use **Clear preview** to release the temporary local image URL and clear the canvases.

## Included scope

Camera preview, photo upload, face/mouth landmark detection, a restrained mouth-area brightness preview, and a before/after divider. The preview is illustrative and does not assess oral health or predict treatment results. Review `LICENSES.md` before redistribution.

## Release status

This build has separate controlled-demonstrator and patient-facing release gates in [`RELEASE_GATES.md`](./RELEASE_GATES.md). The current deployment is a cosmetic demonstrator only; it is not cleared for commercial patient-facing use.
