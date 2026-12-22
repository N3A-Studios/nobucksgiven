// Builds every page in English (the root addresses) and in 27 more languages (/<code>/...) from templates/ and i18n/*.json,
// plus sitemap.xml. A string a language doesn't have yet shows in English. No dependencies.
//   node tools/i18n.mjs          build, and list what each language is missing
//   node tools/i18n.mjs --check  change nothing; fail if a language file is missing, empty, incomplete or wrong or a built file is out of date
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOME = 'https://playnobucksgiven.com';
// folder: [<html lang>, hreflang, the language's own name]. Google's hreflang takes only ISO 3166 regions, so Latin American
// Spanish is the catch-all "es" and Spain's is "es-ES".
const LANGS = {
  en: ['en', 'en', 'English'], fr: ['fr', 'fr', 'Français'], de: ['de', 'de', 'Deutsch'], it: ['it', 'it', 'Italiano'],
  es: ['es-ES', 'es-ES', 'Español (España)'], 'es-419': ['es-419', 'es', 'Español (Latinoamérica)'],
  'pt-pt': ['pt-PT', 'pt-PT', 'Português (Portugal)'], 'pt-br': ['pt-BR', 'pt-BR', 'Português (Brasil)'],
  ru: ['ru', 'ru', 'Русский'], uk: ['uk', 'uk', 'Українська'], pl: ['pl', 'pl', 'Polski'], cs: ['cs', 'cs', 'Čeština'],
  hu: ['hu', 'hu', 'Magyar'], ro: ['ro', 'ro', 'Română'], bg: ['bg', 'bg', 'Български'], el: ['el', 'el', 'Ελληνικά'],
  tr: ['tr', 'tr', 'Türkçe'], nl: ['nl', 'nl', 'Nederlands'], sv: ['sv', 'sv', 'Svenska'], da: ['da', 'da', 'Dansk'],
  nb: ['nb', 'nb', 'Norsk bokmål'], fi: ['fi', 'fi', 'Suomi'], ja: ['ja', 'ja', '日本語'], ko: ['ko', 'ko', '한국어'],
  'zh-cn': ['zh-CN', 'zh-CN', '简体中文'], 'zh-tw': ['zh-TW', 'zh-TW', '繁體中文'], id: ['id', 'id', 'Bahasa Indonesia'],
  vi: ['vi', 'vi', 'Tiếng Việt'],
};
// template file: its address
const PAGES = { 'index.html': '/', 'demo/index.html': '/demo/', 'leaderboard/index.html': '/leaderboard/', 'press/index.html': '/press/',
  'support/index.html': '/support/', 'privacy/index.html': '/privacy/', 'terms/index.html': '/terms/', 'credits/index.html': '/credits/', 'updates/index.html': '/updates/',
  '404.html': '/404.html' };
const ADDRESSES = new Set(Object.values(PAGES));
const LOST = '/404.html';   // noindex, served at any missing address: no canonical, no alternates, root-absolute links

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const EN = JSON.parse(read('i18n/en.json'));
const own = obj => Object.fromEntries(Object.entries(obj).filter(([k]) => !k.startsWith('_')));
const ENS = own(EN);

// ------------------------------------------------------------------ checking a language file
const tags = s => (s.match(/<[^>]+>/g) ?? []).sort();
const codes = s => s.match(/<code>[\s\S]*?<\/code>/g) ?? [];
const holes = s => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort();
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// a plural string is <base>.one + <base>.other in English; each language needs the forms its whole numbers use
const PLURAL = new Set(['zero', 'one', 'two', 'few', 'many', 'other']);
const pluralBase = k => (k.match(/^(.+)\.(zero|one|two|few|many|other)$/) ?? [])[1];
const isPlural = base => base && (base + '.other') in ENS;
function formsFor(lang) {
  const rules = new Intl.PluralRules(LANGS[lang][0]);
  return new Set(Array.from({ length: 1001 }, (_, n) => rules.select(n)));
}

function problems(lang, file) {
  const out = [], forms = formsFor(lang);
  const wanted = Object.keys(ENS).filter(k => !(isPlural(pluralBase(k)) && !forms.has(k.split('.').at(-1))));
  for (const k of new Set(Object.keys(ENS).map(pluralBase).filter(isPlural)))
    for (const f of forms) if (!wanted.includes(`${k}.${f}`)) wanted.push(`${k}.${f}`);
  for (const k of wanted) if (!(k in file)) out.push(`missing ${k}`);
  for (const [k, v] of Object.entries(file)) {
    const base = pluralBase(k), en = ENS[k] ?? (isPlural(base) && PLURAL.has(k.split('.').at(-1)) ? ENS[base + '.other'] : undefined);
    if (en === undefined) { out.push(`unknown key ${k}`); continue; }
    if (typeof v !== 'string' || !v.trim()) { out.push(`empty ${k}`); continue; }
    if (!same(holes(v), holes(en)) && !(isPlural(base) && holes(v).every(h => holes(en).includes(h))))
      out.push(`${k}: placeholders ${holes(v).join(' ') || 'none'}, English has ${holes(en).join(' ') || 'none'}`);
    if (!same(tags(v), tags(en))) out.push(`${k}: HTML tags differ from English`);
    if (!same(codes(v), codes(en))) out.push(`${k}: text inside <code> must stay as in English`);
  }
  return out;
}

// ------------------------------------------------------------------ building a page
const escapeAttr = v => v.replace(/"/g, '&quot;');
const escapeText = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const escapeJson = v => JSON.stringify(v).slice(1, -1).replace(/</g, '\\u003c');
const decode = v => v.replace(/<[^>]+>/g, '');
const url = (lang, address) => HOME + (lang === 'en' ? '' : '/' + lang) + address;

function relative(fromDir, to) {
  const a = fromDir.split('/').filter(Boolean), b = to.split('/');
  b.shift();
  let i = 0;
  while (i < a.length && i < b.length - 1 && a[i] === b[i]) i++;
  return '../'.repeat(a.length - i) + b.slice(i).join('/');
}
/** An address on an English page, for the same page in another language: pages move into /<lang>/, files stay. */
function move(href, lang, address) {
  if (/^(#|mailto:|data:)/.test(href)) return href;
  if (href.startsWith(HOME + '/')) { const p = href.slice(HOME.length).replace(/[?#].*/, ''); return ADDRESSES.has(p) ? HOME + '/' + lang + href.slice(HOME.length) : href; }
  if (/^[a-z]+:|^\/\//i.test(href)) return href;
  const u = new URL(href, HOME + address);
  if (ADDRESSES.has(u.pathname)) return href.startsWith('/') ? '/' + lang + href : href;
  if (href.startsWith('/')) return href;
  return relative(address === LOST ? '/' + lang + '/' : '/' + lang + address, u.pathname) + u.search + u.hash;
}

function render(file, lang, strings) {
  const address = PAGES[file], tpl = read('templates/' + file);
  const t = k => { if (!(k in strings)) throw new Error(`templates/${file}: no string ${k} in i18n/en.json`); return strings[k]; };
  let html = tpl.replace(/\{\{([\w.-]+)\}\}/g, (_, k, at) => {
    const before = tpl.slice(0, at);
    if (/<script type="application\/ld\+json">[^<]*$/.test(before)) return escapeJson(decode(t(k)));
    return before.lastIndexOf('<') > before.lastIndexOf('>') ? escapeAttr(t(k)) : t(k);
  });
  if (lang !== 'en') html = html.replace(/(\s(?:href|src|poster))="([^"]*)"|(\scontent)="((?:https:\/\/|\/)[^"]*)"/g,
    (all, a, v, c, w) => a ? `${a}="${move(v, lang, address)}"` : `${c}="${move(w, lang, address)}"`);
  const depth = address === LOST ? null : address.split('/').length - 2;
  const pickerBase = address === '/leaderboard/' ? HOME : '';   // BOARD-005: the leaderboard is also served at its own address
  const specials = {
    lang: () => LANGS[lang][0],
    alternates: () => address === LOST ? '' : Object.keys(LANGS).map(l => `<link rel="alternate" hreflang="${LANGS[l][1]}" href="${url(l, address)}">\n`).join('')
      + `<link rel="alternate" hreflang="x-default" href="${url('en', address)}">`,
    picker: () => `<details class="langs"><summary>${t('lang.picker')}: <b>${LANGS[lang][2]}</b></summary><ul>`
      + Object.keys(LANGS).map(l => `<li><a href="${pickerBase}${url(l, address).slice(HOME.length)}" hreflang="${LANGS[l][1]}" lang="${LANGS[l][0]}"${l === lang ? ' aria-current="page"' : ''}>${LANGS[l][2]}</a></li>`).join('')
      + '</ul></details>',
    legal: () => lang === 'en' ? '' : `\n<p class="binding">${t('legal.binding')} <a href="${url('en', address)}" hreflang="en">${t('legal.read_english')}</a></p>`,
    offer: () => {
      if (lang !== 'en') return '';
      const offers = Object.fromEntries(Object.keys(LANGS).filter(l => l !== 'en' && STARTED[l]?.['lang.offer'])
        .map(l => [l, [LANGS[l][0], pickerBase + url(l, address).slice(HOME.length), STARTED[l]['lang.offer'], STARTED[l]['lang.offer_close'] ?? ENS['lang.offer_close']]]));
      if (!Object.keys(offers).length) return '';
      const js = address === LOST ? '/js/lang.js' : '../'.repeat(depth) + 'js/lang.js';
      return `\n<script type="application/json" id="lang-offer">${JSON.stringify(offers).replace(/</g, '\\u003c')}</script>\n<script src="${js}" defer></script>`;
    },
    // UPD-001, 003, 004: the What's new list, from updates/notes.json (the game's build writes it, NOTES-009); notes stay English
    updates: () => {
      const { builds } = JSON.parse(read('updates/notes.json'));
      if (!builds.length) return `<p>${t('updates.no_notes_yet')}</p>`;
      return builds.map(b => `<section class="update" id="build-${escapeText(b.build)}">\n<h2>${escapeText(t('updates.build').replace('{n}', b.build))}`
        + ` <time datetime="${escapeText(b.date)}">${escapeText(b.date)}</time></h2>\n`
        + ['new', 'changed', 'fixed'].filter(g => b[g]?.length).map(g => `<h3>${t('updates.' + g)}</h3>\n<ul>\n${b[g].map(x => `<li>${escapeText(x)}</li>\n`).join('')}</ul>\n`).join('')
        + '</section>').join('\n');
    },
    json: (...prefixes) => JSON.stringify(Object.fromEntries(Object.entries(strings).filter(([k]) => prefixes.some(p => k.startsWith(p + '.'))))).replace(/</g, '\\u003c'),
  };
  return html.replace(/\{\{@(\w+)((?: [\w.-]+)*)\}\}/g, (_, name, args) => specials[name](...args.trim().split(' ').filter(Boolean)));
}

// ------------------------------------------------------------------ the sitemap (SITE-005, LANG-003)
function sitemap() {
  const old = fs.existsSync(path.join(ROOT, 'sitemap.xml')) ? read('sitemap.xml') : '';
  const dates = Object.fromEntries([...old.matchAll(/<loc>(.+?)<\/loc><lastmod>(.+?)<\/lastmod>/g)].map(m => [m[1], m[2]]));
  const today = new Date().toISOString().slice(0, 10);
  const alts = address => Object.keys(LANGS).map(l => `<xhtml:link rel="alternate" hreflang="${LANGS[l][1]}" href="${url(l, address)}"/>`).join('')
    + `<xhtml:link rel="alternate" hreflang="x-default" href="${url('en', address)}"/>`;
  const rows = Object.keys(LANGS).flatMap(l => Object.values(PAGES).filter(a => a !== LOST)
    .map(a => `  <url><loc>${url(l, a)}</loc><lastmod>${dates[url(l, a)] ?? today}</lastmod>${alts(a)}</url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows.join('\n')}\n</urlset>\n`;
}

// ------------------------------------------------------------------ go
const STARTED = {}, report = [];
let bad = 0;
for (const lang of Object.keys(LANGS).filter(l => l !== 'en')) {
  const f = `i18n/${lang}.json`;
  if (!fs.existsSync(path.join(ROOT, f))) { report.push(`${f}: no such file`); bad++; continue; }
  const file = JSON.parse(read(f));
  if (!Object.keys(file).length) { report.push(`${lang}: empty, its pages show English`); bad++; continue; }   // LANG-008
  STARTED[lang] = file;
  const p = problems(lang, file);
  if (p.length) { bad++; report.push(`${lang}: ${p.length} problem(s), missing strings show in English`, ...p.map(x => '  ' + x)); }
  else report.push(`${lang}: complete`);
}
const outputs = { 'sitemap.xml': sitemap() };
for (const lang of Object.keys(LANGS)) {
  const strings = { ...ENS, ...(STARTED[lang] ?? {}) };
  for (const file of Object.keys(PAGES)) outputs[lang === 'en' ? file : `${lang}/${file}`] = render(file, lang, strings);
}
const check = process.argv.includes('--check');
const stale = Object.entries(outputs).filter(([f, text]) => !fs.existsSync(path.join(ROOT, f)) || read(f) !== text).map(([f]) => f);
if (check) {
  if (stale.length) report.push(`out of date (run node tools/i18n.mjs): ${stale.join(', ')}`);
  console.log(report.join('\n'));
  process.exit(bad || stale.length ? 1 : 0);
}
for (const f of stale) { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), outputs[f]); }
console.log(report.join('\n') + `\n${Object.keys(outputs).length} files, ${stale.length} written`);
