// Sets <html lang> in the built language pages (dist/ko/index.html and so on), for screen
// readers and search engines. Expo Router can set metadata per page, but not this attribute.
import { readdir, readFile, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const folders = (await readdir(dist, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory() && /^[a-z]{2}(-[A-Z]{2})?$/.test(entry.name))
  .map((entry) => entry.name);

for (const language of folders) {
  const page = new URL(`${language}/index.html`, dist);
  const html = await readFile(page, 'utf8');
  if (!html.includes('<html>')) throw new Error(`No plain <html> tag in ${language}/index.html`);
  await writeFile(page, html.replace('<html>', `<html lang="${language}">`));
}

if (folders.length === 0) throw new Error('No language pages in dist/');
console.log(`Page language set: ${folders.join(', ')}`);
