const MB = 1024 * 1024;

// latest.txt: version on the first line, installer size in bytes on the second.
export function parseLatest(text) {
  const [first, second] = text.replace(/^\uFEFF/, '').split(/\r?\n/).map(line => line.trim());
  if (!/^\d+(\.\d+){1,3}$/.test(first)) return null;
  return {
    version: first.replace(/^(\d+\.\d+\.\d+)\.0$/, '$1'),
    bytes: /^\d+$/.test(second ?? '') ? Number(second) : null,
  };
}

// The LISP file has no latest.txt; it carries its own version line.
export function parseLisp(text) {
  const match = /\(setq xct:version "([^"]+)"\)/.exec(text);
  return match ? {version: match[1], bytes: null} : null;
}

export function formatLabel({version, bytes}) {
  if (/^\d{4}-\d{2}-\d{2}/.test(version)) return `${version} 버전`;
  if (bytes === null) return `v${version}`;
  const size = bytes / MB;
  return `v${version} · ${size < 10 ? size.toFixed(1) : Math.round(size)}MB`;
}

export async function loadAll(items, fetchText, apply) {
  await Promise.all(items.map(async item => {
    try {
      const text = await fetchText(item.id);
      const info = item.kind === 'lisp' ? parseLisp(text) : parseLatest(text);
      if (info) apply(item, info);
    } catch {
      // The version is optional: leave its place empty and keep the download link.
    }
  }));
}
