// Guards a language edit of the site's written content.
// Usage: node .unlazy/prose-guard.mjs <base-ref> [--list]
// Loads site/src/content at <base-ref> and in the working tree and fails when:
//  - a protected field changed at all (transcriptions, translations, quotations, citations,
//    provenance, image descriptions, the bibliography, slugs, ids, years, levels, fact lists);
//  - an editable field gained, lost or altered a quoted span (the words between curly quotes),
//    a number, or a web address;
//  - a field changed between text and placeholder.
// --list prints every changed editable field, before and after.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(import.meta.url);
const ts = require(join(root, 'site', 'node_modules', 'typescript'));

const base = process.argv[2];
const list = process.argv.includes('--list');
if (!base) {
  console.error('usage: node .unlazy/prose-guard.mjs <base-ref> [--list]');
  process.exit(2);
}

const FILES = [
  'slot.ts',
  'types.ts',
  'person.ts',
  'pages.ts',
  'index.ts',
  'chapters/louisiana.ts',
  'chapters/sao-paulo.ts',
  'chapters/johannesburg.ts',
  'chapters/tobique.ts',
];
const SRC = 'site/src/content/';

function load(read) {
  const dir = mkdtempSync(join(tmpdir(), 'prose-guard-'));
  try {
    for (const f of FILES) {
      const out = ts.transpileModule(read(f), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
      }).outputText;
      const to = join(dir, f.replace(/\.ts$/, '.js'));
      mkdirSync(dirname(to), { recursive: true });
      writeFileSync(to, out);
    }
    const req = createRequire(join(dir, 'x.js'));
    const index = req('./index.js');
    const pages = req('./pages.js');
    return JSON.parse(
      JSON.stringify({ chapters: index.chapters, person: index.person, opening: pages.opening, ending: pages.ending }),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const before = load((f) => execFileSync('git', ['show', `${base}:${SRC}${f}`], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 }));
const after = load((f) => readFileSync(join(root, SRC, f), 'utf8'));

// Fields a language edit may reword. Everything else must be identical.
const EDITABLE = [
  /^chapters\.\d+\.contentNote$/,
  /^chapters\.\d+\.photographContext$/,
  /^chapters\.\d+\.summary\.(historical|present)\.(decides|evidence)$/,
  /^chapters\.\d+\.(photograph|items\.\d+|present\.instrument)\.(contentNote|gapNote|annotations\.\d+\.text)$/,
  /^chapters\.\d+\.(basis|present\.basis)\.explanation$/,
  /^chapters\.\d+\.(outcome|present\.outcome)\.(text|confidence)$/,
  /^chapters\.\d+\.present\.reflection$/,
  /^person\.facts\.\d+\.(label|value|reason)$/,
  /^person\.fictionStatement$/,
  /^opening\.(framing|siteNote)$/,
  /^ending\.(comparability|reflection|methodNote|languageNote|imageCredits|fictionStatement|aiUse)$/,
];
// A statement that may gain words but may lose none of its facts, while it exists.
const MAY_GAIN = [/^ending\.aiUse$/];
// Fields the site owner had removed from the site after the edit (29 November 2026).
const REMOVED_BY_OWNER = [/^ending\.aiUse$/];

const flat = (v, path, out) => {
  if (v !== null && typeof v === 'object' && !('slot' in v && Object.keys(v).length === 1)) {
    for (const [k, x] of Object.entries(v)) flat(x, path ? `${path}.${k}` : k, out);
  } else out.set(path, v);
  return out;
};
const a = flat(before, '', new Map());
const b = flat(after, '', new Map());

// Quoted spans: curly double quotes, straight double quotes, and single quotes that open after a
// non-letter and close before a non-letter (so an apostrophe inside a word is not taken for one).
const spans = (s) =>
  new Set([
    ...(s.match(/“[^”]*”/g) ?? []),
    ...(s.match(/"[^"]*"/g) ?? []),
    ...(s.match(/(?<![\p{L}\p{N}])['‘][^'‘’]+['’](?![\p{L}])/gu) ?? []),
  ]);
// "Fact 1", "Facts 2 and 3" are pointers to the person card, which an edit may replace with the
// fact's own label, so their digits are not counted as numbers of the text.
const numbers = (s) =>
  new Set(s.replace(/\bfacts?\s+\d(?:\s*(?:,|and)\s*\d)*/gi, '').match(/\d+(?:[.,]\d+)*/g) ?? []);
const links = (s) => new Set(s.match(/https?:\/\/[^\s)”]+/g) ?? []);
const minus = (x, y) => [...x].filter((v) => !y.has(v));

const problems = [];
const changed = [];
for (const path of new Set([...a.keys(), ...b.keys()])) {
  const x = a.get(path);
  const y = b.get(path);
  if (JSON.stringify(x) === JSON.stringify(y)) continue;
  if (a.has(path) && !b.has(path) && REMOVED_BY_OWNER.some((r) => r.test(path))) continue;
  if (!a.has(path) || !b.has(path)) {
    problems.push(`${path}: field ${a.has(path) ? 'removed' : 'added'}`);
    continue;
  }
  if (!EDITABLE.some((r) => r.test(path))) {
    problems.push(`${path}: protected field changed`);
    continue;
  }
  if (typeof x !== 'string' || typeof y !== 'string') {
    problems.push(`${path}: changed between text and placeholder`);
    continue;
  }
  changed.push(path);
  const gainOk = MAY_GAIN.some((r) => r.test(path));
  for (const [name, f] of [['quoted span', spans], ['number', numbers], ['web address', links]]) {
    for (const lost of minus(f(x), f(y))) problems.push(`${path}: ${name} lost or altered: ${lost}`);
    if (!gainOk) for (const gained of minus(f(y), f(x))) problems.push(`${path}: ${name} added or altered: ${gained}`);
  }
}

if (list) {
  for (const path of changed.sort()) {
    console.log(`\n### ${path}\n\nBefore:\n${a.get(path)}\n\nAfter:\n${b.get(path)}`);
  }
  console.log('');
}
if (problems.length) {
  console.error('FAILED');
  for (const p of problems) console.error(' - ' + p);
  process.exit(1);
}
console.log(`PROSE-GUARD-OK (${changed.length} editable fields changed, protected fields identical)`);
