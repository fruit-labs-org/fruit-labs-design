// Turns CHANGELOG.md, the single source, into the data behind /changelog.json.

const plain = (s) => s.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim();

/** `0.6.0 (2026-12-10)`, `Website 2026-12-23` or `Unreleased` */
export const heading = (line) => {
  const [, version, date = null] = line.match(/^(.+?)(?:\s+\(?(\d{4}-\d{2}-\d{2})\)?)?$/);
  return { version, date };
};

/** @param {string} markdown */
export function changelog(markdown) {
  const entries = markdown.split(/^## /m).slice(1).map((section) => {
    const [title, ...lines] = section.split('\n');
    const items = [], notes = [];
    let part = '';
    for (const line of lines) {
      const item = line.match(/^(?:- |\d+\. )(.+)/);
      if (line.startsWith('### ')) part = `${line.slice(4).replace(/\s*\(.*\)$/, '')}: `;
      else if (item) items.push(part + item[1]);
      else if (/^\s+\S/.test(line) && items.length) items[items.length - 1] += ` ${line.trim()}`;
      else if (line.trim()) notes.push(line);
    }
    return { ...heading(title.trim()), changes: (items.length ? items : notes).map(plain) };
  });
  const released = entries.find((e) => /^\d+\.\d+\.\d+/.test(e.version) && e.date);
  return { product: 'Fruit Design', version: released.version, updated: entries.map((e) => e.date ?? '').sort().at(-1), entries };
}
