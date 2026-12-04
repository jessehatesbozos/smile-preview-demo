import { cpSync, copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const packageRoot = join(root, 'node_modules/@mediapipe/tasks-vision');
const wasmSource = join(packageRoot, 'wasm');
const wasmTarget = join(root, 'public/vendor/mediapipe/wasm');
const licenses = join(root, 'public/licenses');

if (!existsSync(wasmSource)) {
  throw new Error('MediaPipe WASM assets are missing. Run npm ci first.');
}

mkdirSync(dirname(wasmTarget), { recursive: true });
cpSync(wasmSource, wasmTarget, { recursive: true });
mkdirSync(licenses, { recursive: true });
const packageLicense = join(packageRoot, 'LICENSE');
copyFileSync(
  existsSync(packageLicense) ? packageLicense : join(licenses, 'Apache-2.0.txt'),
  join(licenses, 'mediapipe-tasks-vision-Apache-2.0.txt'),
);
copyFileSync(join(root, 'LICENSES.md'), join(root, 'public/LICENSES.md'));
if (existsSync(join(packageRoot, 'NOTICE'))) {
  copyFileSync(join(packageRoot, 'NOTICE'), join(licenses, 'mediapipe-tasks-vision-NOTICE.txt'));
}

console.log('Copied pinned MediaPipe WASM and license files into public/.');
