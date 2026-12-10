// Splits fruit.css for the shadcn registry: a rule whose classes one module uses goes with that module, the rest into base.

/** Top-level `prelude { body }` blocks of a stylesheet without comments. */
function blocks(css) {
  const out = [];
  let depth = 0, from = 0, open = 0, quote = '';
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (quote) { if (c === quote && css[i - 1] !== '\\') quote = ''; }
    else if (c === '"' || c === "'") quote = c;
    else if (c === '{') { if (!depth++) open = i; }
    else if (c === '}' && !--depth) { out.push([css.slice(from, open).trim(), css.slice(open + 1, i)]); from = i + 1; }
  }
  return out;
}
/** Splits a selector list at its top-level commas. */
function selectors(list) {
  const out = [''];
  let depth = 0;
  for (const c of list) {
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (c === ',' && !depth) out.push('');
    else out[out.length - 1] += c;
  }
  return out.map((s) => s.trim());
}

/**
 * @param css the whole of fruit.css
 * @param sources module name -> its source
 * @param base module names that are shared files
 * @returns module name (or 'base') -> CSS, each still in `@layer fruit`
 */
export function splitCss(css, sources, base) {
  const used = Object.entries(sources).map(([mod, source]) => [mod, source.match(/fd-[a-z0-9_-]*/g) ?? []]);
  const users = (name) => used.filter(([, tokens]) => tokens.some((t) => t === name || (t.endsWith('-') && t !== 'fd-' && name.startsWith(t)))).map(([mod]) => mod);
  const always = new Set(['fd-root', 'fd-sr', ...used.filter(([mod]) => base.includes(mod)).flatMap(([, t]) => t)]);
  const owner = (selector) => {
    const classes = [...selector.matchAll(/\.(fd-[\w-]+)/g)].map((m) => m[1]);
    if (!classes.length || classes.some((c) => always.has(c))) return 'base';
    const mods = new Set(classes.flatMap(users));
    return mods.size === 1 ? [...mods][0] : 'base';
  };

  const [[, layer]] = blocks(css.replace(/\/\*[\s\S]*?\*\//g, '')).filter(([p]) => p === '@layer fruit');
  const split = (rules) => {
    const out = {};
    for (const [prelude, body] of blocks(rules)) {
      if (/^@(media|supports|container)/.test(prelude)) {
        for (const [mod, text] of Object.entries(split(body))) (out[mod] ??= []).push(`${prelude} {\n${text.join('\n')}\n}`);
      } else if (prelude.startsWith('@')) (out.base ??= []).push(`${prelude} {${body}}`);
      else {
        const byOwner = {};
        for (const s of selectors(prelude)) (byOwner[owner(s)] ??= []).push(s);
        for (const [mod, list] of Object.entries(byOwner)) (out[mod] ??= []).push(`${list.join(', ')} {${body}}`);
      }
    }
    return out;
  };
  return Object.fromEntries(Object.entries(split(layer)).map(([mod, rules]) => [mod, `@layer fruit {\n${rules.join('\n')}\n}\n`]));
}
