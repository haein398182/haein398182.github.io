import {formatLabel} from './version.js';

// versions.json is refreshed by .github/workflows/site.yml. Without it the
// version places stay empty and every download link still works.
try {
  const response = await fetch('versions.json', {cache: 'no-cache'});
  const versions = await response.json();
  for (const element of document.querySelectorAll('[data-version-id]')) {
    const info = versions[element.dataset.versionId];
    if (info) element.textContent = formatLabel(info);
  }
} catch (error) {
  console.warn('versions.json could not be read', error);
}
