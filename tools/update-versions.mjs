// Reads the current versions from Google Drive into versions.json.
// Runs outside the browser: Drive rejects cross-site browser requests.
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {collectVersions} from '../version.js';

const DRIVE_URL = 'https://drive.usercontent.google.com/download?export=download&confirm=t&id=';
const output = new URL('../versions.json', import.meta.url);
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const items = [...html.matchAll(/data-version-id="([^"]+)" data-kind="([^"]+)"/g)].map(([, id, kind]) => ({id, kind}));
const previous = existsSync(output) ? JSON.parse(readFileSync(output, 'utf8')) : {};

const {versions, failed} = await collectVersions(items, async id => {
  const response = await fetch(DRIVE_URL + id, {signal: AbortSignal.timeout(30000)});
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}, previous);

for (const id of failed) console.log(`::warning::version not read: ${id}`);
if (failed.length === items.length) throw new Error('no version could be read');
writeFileSync(output, JSON.stringify(versions, null, 2) + '\n');
console.log(versions);
