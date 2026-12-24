// Checks the live Google Drive links. Run by hand: node tests/check-links.mjs
import {readFileSync} from 'node:fs';
import {parseLatest, parseLisp} from '../version.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replaceAll('&amp;', '&');
const names = ['HI_Setup_R26.exe', 'HI_Setup_R27.exe', 'HIPdf-Setup.exe', 'HIFile-Setup.exe',
  'HIView-Setup.exe', 'HIZip-Setup.exe', 'HI_XClipTrim.lsp'];
const links = [...html.matchAll(/class="download" href="([^"]+)"/g)].map(match => match[1]);
const versions = [...html.matchAll(/data-version-id="([^"]+)" data-kind="([^"]+)"/g)];

async function check(label, url, headers, test) {
  try {
    const response = await fetch(url, {headers, signal: AbortSignal.timeout(30000)});
    const detail = await test(response);
    console.log(`ok    ${label}  ${detail}`);
  } catch (error) {
    console.log(`FAIL  ${label}  ${error.message}`);
    process.exitCode = 1;
  }
}

function need(condition, message) {
  if (!condition) throw new Error(message);
}

await Promise.all([
  ...links.map((url, i) => check(names[i], url, {Range: 'bytes=0-0'}, async response => {
    await response.body.cancel();
    const disposition = response.headers.get('content-disposition') ?? '';
    need(disposition.includes(`"${names[i]}"`), `unexpected file: ${response.status} ${disposition || 'web page'}`);
    return response.headers.get('content-range');
  })),
  ...versions.map(([, id, kind]) => check(`version ${id.slice(0, 6)}`, links[0].replace(/id=.*/, `id=${id}`),
    {Origin: 'https://haein398182.github.io'}, async response => {
      const text = await response.text();
      const info = kind === 'lisp' ? parseLisp(text) : parseLatest(text);
      need(info, 'no version in response');
      need(response.headers.get('access-control-allow-origin') === '*', 'no CORS header');
      return info.version;
    })),
]);
