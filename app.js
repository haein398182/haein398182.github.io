import {formatLabel, loadAll} from './version.js';

const DRIVE_URL = 'https://drive.usercontent.google.com/download?export=download&confirm=t&id=';
const TIMEOUT_MS = 10000;

const items = [...document.querySelectorAll('[data-version-id]')].map(element => ({
  id: element.dataset.versionId,
  kind: element.dataset.kind,
  element,
}));

async function fetchText(id) {
  const response = await fetch(DRIVE_URL + id, {
    cache: 'no-store',
    credentials: 'omit',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

loadAll(items, fetchText, (item, info) => {
  item.element.textContent = formatLabel(info);
});
