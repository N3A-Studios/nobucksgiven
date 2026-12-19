// The list comes from the leaderboard's own server. Nothing about the visitor goes along (PRIV-005).
const SERVER = 'https://leaderboard.playnobucksgiven.com/top';
// the game's name for each bush: [what people call it, its picture]
const BUSHES = {
  Boxwood: ['Boxwood', 'bush'], Cactus: ['Cactus', 'shrub_cactus'], Rosebush: ['Rosebush', 'shrub_rose'],
  ChristmasTree: ['Christmas Tree', 'shrub_tree'], Tumbleweed: ['Tumbleweed', 'shrub_tumble'], Bonsai: ['Bonsai', 'shrub_bonsai'],
  Ivy: ['Poison Ivy', 'shrub_ivy'], Kale: ['Kale', 'shrub_kale'], Flytrap: ['Venus Flytrap', 'shrub_flytrap'],
  Palm: ['Palm Tree', 'shrub_palm'], Pumpkin: ['Pumpkin Patch', 'shrub_pumpkin'], Swan: ['Topiary Swan', 'shrub_swan'],
  Tomato: ['Tomato Plant', 'shrub_tomato'], Bamboo: ['Bamboo', 'shrub_bamboo'], Dandelion: ['Dandelion', 'shrub_dandelion'],
  Houseplant: ['Houseplant', 'shrub_houseplant'], Plastic: ['Plastic Plant', 'shrub_plastic'], Mushrooms: ['Mushrooms', 'shrub_mushroom'],
  Willow: ['Weeping Willow', 'shrub_willow'], Golden: ['Golden Boxwood', 'shrub_golden'], Pepper: ['Ghost Pepper', 'shrub_pepper'],
  Hydrangry: ['Hydrangry', 'shrub_hydrangea'],
};
const $ = id => document.getElementById(id);
const el = (tag, props, ...inside) => { const e = Object.assign(document.createElement(tag), props); e.append(...inside); return e; };
const bush = (kind, props) => { const [alt, file] = BUSHES[kind] ?? ['', 'bush']; return el('img', { src: `../img/${file}.webp`, alt, ...props }); };
const count = n => n.toLocaleString('en-US');
const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function stumps(rows) {
  $('stumps').replaceChildren(...[0, 1, 2].map(i => {
    const r = rows[i], stump = el('img', { src: '../img/bouncy_stump.webp', alt: '', className: 'stump' });
    return r ? el('li', {}, bush(r.shrub, { alt: '', className: 'shrub' }), stump, el('span', { className: 'tag' }, r.name, el('b', {}, count(r.bonked))))
      : el('li', {}, stump, el('span', { className: 'tag' }, 'Free stump'));
  }));
}

let asked = 0;
async function show() {
  const mine = ++asked, pick = name => document.querySelector(`input[name=${name}]:checked`).value;
  $('list').setAttribute('aria-busy', 'true');
  let rows = null;
  try {
    const answer = await fetch(`${SERVER}?trip=${pick('trip')}&mean=${pick('mean')}&span=${pick('span')}`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(10000) });
    if (answer.ok) rows = (await answer.json()).rows;
  } catch { /* no answer: rows stays null */ }
  if (mine !== asked) return;   // another list was picked meanwhile
  $('list').removeAttribute('aria-busy');
  $('says').textContent = !rows ? 'The server didn’t answer.' : rows.length ? '' : 'Nobody yet. This could be you.';
  $('again').hidden = !!rows;
  $('table').hidden = !rows?.length;
  stumps(rows ?? []);
  $('rows').replaceChildren(...(rows ?? []).map(r => el('tr', {}, el('td', { className: 'n' }, r.rank),
    el('th', { scope: 'row' }, el('div', {}, bush(r.shrub, { loading: 'lazy' }), r.name)), el('td', { className: 'n' }, count(r.bonked)),
    el('td', {}, time(r.seconds)), el('td', { className: 'lv' }, r.level))));
}
$('picks').addEventListener('change', show);
$('again').addEventListener('click', show);
show();
