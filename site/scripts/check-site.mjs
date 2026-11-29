// Checks that what the site points at is there:
//   - every image named in the content exists in site/public, with the width and height the
//     content states (read from the file's own header: JPEG, PNG, GIF or WebP);
//   - every chapter slug has a page (the /chapters/[slug] route builds one per chapter);
//   - every in-site link the journey, the ending's matrix and the chapter pages make (section
//     links, the story bar, the person card, beat 6, the next-chapter link, the opening's Begin)
//     goes to a route that exists and, with a #beat-N, to a section that chapter has.
// Prints what it counted and every miss; exits 1 on any miss.
//
//   node site/scripts/check-site.mjs
//
// No dependencies: the TypeScript is loaded with Node's own type stripping, and a resolve hook
// adds the ".ts" its relative imports leave out and maps the "@/" alias to site/src.
import { registerHooks } from "node:module";
import { existsSync, openSync, readSync, closeSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(SITE, "src");

registerHooks({
  resolve(specifier, context, nextResolve) {
    let base = null;
    if (specifier.startsWith("@/")) base = path.join(SRC, specifier.slice(2));
    else if (specifier.startsWith(".") && context.parentURL) base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
    if (base && !/\.[a-z]+$/i.test(base)) {
      for (const ext of [".ts", "/index.ts"]) if (existsSync(base + ext)) return nextResolve(pathToFileURL(base + ext).href, context);
    }
    if (base && existsSync(base)) return nextResolve(pathToFileURL(base).href, context);
    return nextResolve(specifier, context);
  },
});

const load = (rel) => import(pathToFileURL(path.join(SRC, rel)).href);
const { chapters, getChapter, person } = await load("content/index.ts");
const pages = await load("content/pages.ts");
const { navLinks } = await load("components/navLinks.ts");
const { chapterBeats, factMarks, RULE_BEAT } = await load("components/story.ts");
const { MATRIX_VIEWS, matrixCell, cellHref } = await load("components/ending/matrix.ts");

const misses = [];
const miss = (what) => misses.push(what);

// ---- Images --------------------------------------------------------------------------------

// The pixel size written in an image file's header, or null for a format it does not know.
function imageSize(file) {
  const fd = openSync(file, "r");
  try {
    const head = Buffer.alloc(64);
    readSync(fd, head, 0, 64, 0);
    if (head.readUInt32BE(0) === 0x89504e47) return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
    if (head.toString("ascii", 0, 3) === "GIF") return { width: head.readUInt16LE(6), height: head.readUInt16LE(8) };
    if (head.toString("ascii", 0, 4) === "RIFF" && head.toString("ascii", 8, 12) === "WEBP") {
      const kind = head.toString("ascii", 12, 16);
      if (kind === "VP8X") return { width: 1 + head.readUIntLE(24, 3), height: 1 + head.readUIntLE(27, 3) };
      if (kind === "VP8 ") return { width: head.readUInt16LE(26) & 0x3fff, height: head.readUInt16LE(28) & 0x3fff };
      if (kind === "VP8L") {
        const b = head.readUInt32LE(21);
        return { width: 1 + (b & 0x3fff), height: 1 + ((b >> 14) & 0x3fff) };
      }
      return null;
    }
    if (head[0] === 0xff && head[1] === 0xd8) {
      // JPEG: walk the segments to the first start-of-frame marker.
      const data = readFileSync(file);
      let at = 2;
      while (at + 9 < data.length) {
        if (data[at] !== 0xff) return null;
        const marker = data[at + 1];
        if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
          at += 2;
          continue;
        }
        const length = data.readUInt16BE(at + 2);
        const sof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
        if (sof) return { width: data.readUInt16BE(at + 7), height: data.readUInt16BE(at + 5) };
        at += 2 + length;
      }
    }
    return null;
  } finally {
    closeSync(fd);
  }
}

// Every { src, width, height } anywhere under node, with the path it sits at.
function imagesIn(node, at, out = []) {
  if (node === null || typeof node !== "object") return out;
  if (typeof node.src === "string" && typeof node.width === "number" && typeof node.height === "number") {
    out.push({ at, ...node });
    return out;
  }
  if (Array.isArray(node)) node.forEach((v, i) => imagesIn(v, `${at}[${i}]`, out));
  else for (const [k, v] of Object.entries(node)) imagesIn(v, `${at}.${k}`, out);
  return out;
}

const images = [
  ...chapters.flatMap((c) => imagesIn(c, c.slug)),
  ...Object.entries(pages).flatMap(([name, value]) => imagesIn(value, name)),
];
for (const img of images) {
  if (!img.src.startsWith("/")) {
    miss(`image ${img.at}: "${img.src}" is not a path from site/public (it must start with "/")`);
    continue;
  }
  const file = path.join(SITE, "public", decodeURI(img.src));
  if (!existsSync(file)) {
    miss(`image ${img.at}: ${img.src} is not in site/public`);
    continue;
  }
  const size = imageSize(file);
  if (!size) miss(`image ${img.at}: ${img.src} is not a JPEG, PNG, GIF or WebP whose size can be read`);
  else if (size.width !== img.width || size.height !== img.height)
    miss(`image ${img.at}: ${img.src} is ${size.width} by ${size.height}, the content says ${img.width} by ${img.height}`);
}

// ---- Pages ---------------------------------------------------------------------------------

const ROUTE_FILES = {
  "/": "app/page.tsx",
  "/ending": "app/ending/page.tsx",
  "/chapters/[slug]": "app/chapters/[slug]/page.tsx",
};
for (const [route, file] of Object.entries(ROUTE_FILES)) if (!existsSync(path.join(SRC, file))) miss(`route ${route}: ${file} is missing`);
const chapterRoute = path.join(SRC, ROUTE_FILES["/chapters/[slug]"]);
if (existsSync(chapterRoute) && !/generateStaticParams[\s\S]*chapters\.map/.test(readFileSync(chapterRoute, "utf8"))) {
  miss("route /chapters/[slug]: generateStaticParams no longer builds a page for every chapter");
}
const slugs = new Set();
for (const c of chapters) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.slug)) miss(`chapter "${c.slug}": a slug is lower-case letters, digits and hyphens`);
  if (slugs.has(c.slug)) miss(`chapter "${c.slug}": two chapters share this slug`);
  slugs.add(c.slug);
  if (getChapter(c.slug) !== c) miss(`chapter "${c.slug}": getChapter does not find it, so its page would be "not found"`);
}

// ---- Links ---------------------------------------------------------------------------------

const sections = new Map(chapters.map((c) => [`/chapters/${c.slug}`, new Set(chapterBeats(c).map((b) => `beat-${b}`))]));
const routes = new Set(["/", "/ending", ...sections.keys()]);

let linkCount = 0;
// href is a path (with an optional #id), or a #id on the page `on`.
function checkLink(from, href, on) {
  linkCount++;
  const [pathPart, id] = href.split("#");
  const route = pathPart === "" ? on : pathPart;
  if (!routes.has(route)) return miss(`link from ${from}: ${href} goes to no page`);
  if (id === undefined) return;
  const ids = sections.get(route);
  if (!ids) return miss(`link from ${from}: ${href} names a part of a page that has no sections`);
  if (!ids.has(id)) return miss(`link from ${from}: ${href}: ${route} has no #${id}`);
}

// The journey (the menu, the opening, beat 8).
const journey = navLinks(chapters);
for (const l of journey) checkLink("the journey", l.href, "/");
if (journey.length !== chapters.length + 2) miss(`the journey has ${journey.length} stops, not the opening, ${chapters.length} chapters and the ending`);

// The opening's Begin, and each chapter's next link.
if (chapters[0]) checkLink("the opening's Begin", `/chapters/${chapters[0].slug}`, "/");
chapters.forEach((c, i) => checkLink(`${c.slug} beat 8`, chapters[i + 1] ? `/chapters/${chapters[i + 1].slug}` : "/ending", `/chapters/${c.slug}`));

// The ending's matrix: every cell of every view links to the section it summarises.
for (const c of chapters) {
  for (const era of ["historical", "present"]) {
    for (const { view } of MATRIX_VIEWS) checkLink(`the matrix (${c.slug}, ${era}, ${view})`, cellHref(c.slug, matrixCell(c, era, view).beat), "/ending");
  }
}

// Within each chapter page: the story bar, beat 6's panels and then-and-now, the person card.
for (const c of chapters) {
  const on = `/chapters/${c.slug}`;
  const beats = chapterBeats(c);
  for (const b of beats) checkLink(`${c.slug} story bar`, `#beat-${b}`, on);
  if (beats.includes(6)) {
    if (c.basis) checkLink(`${c.slug} beat 6 (historical rule)`, `#beat-${RULE_BEAT.historical}`, on);
    if (c.present.basis) checkLink(`${c.slug} beat 6 (present rule)`, `#beat-${RULE_BEAT.present}`, on);
    if (c.outcome) checkLink(`${c.slug} beat 6 (historical outcome)`, "#beat-5", on);
    if (c.present.outcome) checkLink(`${c.slug} beat 6 (present outcome)`, "#beat-7", on);
  }
  if (c.showPersonCard) {
    for (const fact of person.facts) {
      for (const m of factMarks(c, fact.id)) if (m.used) checkLink(`${c.slug} person card (${fact.id}, ${m.year})`, `#beat-${m.beat}`, on);
    }
    if (c.outcome) checkLink(`${c.slug} person card (historical outcome)`, "#beat-5", on);
    if (c.present.outcome) checkLink(`${c.slug} person card (present outcome)`, "#beat-7", on);
  }
}

// ---- Report --------------------------------------------------------------------------------

console.log(`images: ${images.length} checked`);
console.log(`chapters: ${chapters.length} with pages (${[...slugs].join(", ")})`);
console.log(`in-site links: ${linkCount} checked`);
if (misses.length) {
  console.log(`\n${misses.length} miss${misses.length === 1 ? "" : "es"}:`);
  for (const m of misses) console.log(`  - ${m}`);
  process.exit(1);
}
console.log("site check: everything named is there");
