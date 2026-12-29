// Copies MapLibre's web worker next to the website, because Metro does not bundle it.
import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(import.meta.resolve('maplibre-gl/dist/maplibre-gl-worker.mjs'));
const folder = new URL('../public/vendor/', import.meta.url);

await mkdir(folder, { recursive: true });
await copyFile(source, new URL('maplibre-gl-worker.js', folder));
