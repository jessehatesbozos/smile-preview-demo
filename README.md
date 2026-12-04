# Smile Preview

An isolated, static white-label smile-brightness demonstration for dental practice websites. Camera frames and uploaded photos are processed in the visitor's browser with the locally bundled MediaPipe model. A restrictive Content Security Policy blocks external runtime connections, including the MediaPipe telemetry endpoint. There is no app server, account, database, analytics, or image upload. The interface labels this as a cosmetic demonstration, not for clinical use.

Live isolated demo: https://jessehatesbozos.github.io/smile-preview-demo/

Sales overview: https://jessehatesbozos.github.io/smile-preview-demo/overview.html  
Practice demo builder: https://jessehatesbozos.github.io/smile-preview-demo/configure.html

## Run locally

```sh
npm ci
npm run dev
```

The Vite development server listens on `http://127.0.0.1:5179`. Build the deployable site with `npm run build`; output is written to `dist/`. Serve the `dist/` directory from any static host with HTTPS to enable camera use. No vendor API keys or paid service are required.

## White-label configuration

Use the [practice demo builder](./configure.html) to generate a share URL and iframe. It supports practice name, colour, a small logo, and an optional public HTTPS booking page. Logo data is compressed in the browser and embedded in the generated URL; anyone with that URL can view the logo. Do not use patient or confidential imagery, private booking links, or access tokens. Direct URL options are `brand`, `accent`, `logo`, and `booking`.

```text
/?brand=Harbour%20Dental&accent=%2318796c
```

The **Embed options** button produces an iframe snippet that grants camera permission only to the embedded app. The parent practice website must itself be served over HTTPS and may need an iframe camera Permissions Policy, for example `Permissions-Policy: camera=(self "https://your-demo-host")`.

## Local privacy behavior

- Visitor camera/photo inputs and derived face landmarks stay in browser memory and are never uploaded or persisted by the application. The configurator can compress a practice logo into a share URL; anyone with that URL can see the logo, so use a public practice mark only.
- Face landmarks are computed in the browser with the locally hosted model and WASM runtime.
- The page policy blocks off-origin network connections, including model telemetry; verify the deployed host retains this policy.
- The camera stream is stopped when the visitor presses **Stop camera**, clears the preview, or leaves the page.
- Use **Clear preview** to release the temporary local image URL and clear the canvases.

## Included scope

Camera preview, photo upload, face/mouth landmark detection, a restrained mouth-area brightness preview, and a before/after divider. The sample button uses the local CC0 photo in `public/samples/`. `configure.html` builds practice-specific URLs and iframe instructions; `overview.html` is the sales one-pager. The preview is illustrative and does not assess oral health or predict treatment results. Review `LICENSES.md` before redistribution.

## Release status

This build has separate controlled-demonstrator and patient-facing release gates in [`RELEASE_GATES.md`](./RELEASE_GATES.md). The current deployment is a cosmetic demonstrator only; it is not cleared for commercial patient-facing use.
