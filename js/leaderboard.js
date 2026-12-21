// The list comes from the leaderboard's own server. Nothing about the visitor goes along, and only a code and a link when they add
// their video (PRIV-008). A run's video loads only when play is pressed (PRIV-009).
const SERVER = 'https://leaderboard.playnobucksgiven.com';
// the game's name for each bush: its picture (what people call it is game.bush.<name> in i18n/en.json)
const BUSHES = {
  Boxwood: 'bush', Cactus: 'shrub_cactus', Rosebush: 'shrub_rose',
  ChristmasTree: 'shrub_tree', Tumbleweed: 'shrub_tumble', Bonsai: 'shrub_bonsai',
  Ivy: 'shrub_ivy', Kale: 'shrub_kale', Flytrap: 'shrub_flytrap',
  Palm: 'shrub_palm', Pumpkin: 'shrub_pumpkin', Swan: 'shrub_swan',
  Tomato: 'shrub_tomato', Bamboo: 'shrub_bamboo', Dandelion: 'shrub_dandelion',
  Houseplant: 'shrub_houseplant', Plastic: 'shrub_plastic', Mushrooms: 'shrub_mushroom',
  Willow: 'shrub_willow', Golden: 'shrub_golden', Pepper: 'shrub_pepper',
  Hydrangry: 'shrub_hydrangea',
};
// BOARD-007: everything a build can have (Rules/Stampede.cs, Junk.cs, Dares.cs): its picture here or '' (its name is game.item.<name>)
const ITEMS = {
  SplitRocks: 'rock', StickyPotatoes: '', BiggerBoom: '', ItchyTrigger: '',
  Squirrel: '', Beehive: '', Turkey: '', Fern: '',
  Thorny: 'bush', RunnerBeans: '', DeepRoots: '', LoadedPotato: '',
  ThanksgivingReturns: '', Slingshot: 'vm_slingshot', Boomerang: '',
  Crossbow: 'vm_crossbow', Fireworks: 'vm_fireworks', PotatoCannon: 'vm_potato',
  RocketLauncher: 'vm_launcher', TurkeyLauncher: '', Goats: 'goat_buttercup',
  Gnome: 'w_gnome', LeafBlower: 'w_leaf_blower', Skunk: 'w_skunk',
  Chicken: 'w_chicken', Dogs: 'baxter_run', Mower: 'w_mower',
  AirHorn: 'w_air_horn', Toaster: 'w_toaster', GuineaPigs: 'w_guinea_pig',
  Disco: 'w_disco', SqueakySiren: 'w_chicken', HurricaneOfSparks: 'w_leaf_blower',
  GnomeMulcher: 'w_mower', StinkBombDisco: 'w_disco', HerdingDogs: 'baxter_run',
  EnergyDrink: 'junk/energy_drink', BadMilk: 'junk/bad_milk', DuctTape: 'junk/duct_tape',
  HalfBrick: 'junk/half_brick', FridgeMagnet: 'junk/fridge_magnet',
  ScratchTicket: 'junk/scratch_ticket', BubbleWrap: 'junk/bubble_wrap',
  SingleSock: 'junk/single_sock', Coupons: 'junk/coupons', YardSign: 'junk/yard_sign',
  GasStationSushi: 'junk/gas_station_sushi', LeftFlipFlop: 'junk/left_flip_flop',
  WetCardboard: 'junk/wet_cardboard', PoolNoodle: 'junk/pool_noodle',
  LostDogPoster: 'junk/lost_dog_poster', MysteryRemote: 'junk/mystery_remote',
  ToiletSeat: 'junk/toilet_seat', TrafficCone: 'junk/traffic_cone', GardenHose: 'junk/garden_hose',
  WhoopeeCushion: 'junk/whoopee_cushion', ShoppingCart: 'junk/shopping_cart',
  Flamingo: 'junk/flamingo', JumperCables: 'junk/jumper_cables', OldTv: 'junk/old_tv',
  GooseWhistle: 'junk/goose_whistle', Fruitcake: 'junk/fruitcake', TubeMan: 'junk/tube_man',
  KaraokeMachine: 'junk/karaoke_machine', BrokenTreadmill: 'junk/broken_treadmill',
  OfficeChair: 'junk/office_chair', FireExtinguisher: 'junk/fire_extinguisher',
  Microwave: 'junk/microwave', SpareTire: 'junk/spare_tire',
  StolenGnome: 'junk/stolen_gnome', BusinessCard: 'junk/business_card',
  CarnivalGoldfish: 'junk/carnival_goldfish', HauntedDoll: 'junk/haunted_doll',
  Mixtape: 'junk/mixtape', DivorcePapers: 'junk/divorce_papers',
  Trophy: 'junk/trophy', GoldenToilet: 'junk/golden_toilet', Couch: 'junk/couch',
  BottomlessVacuum: 'junk/bottomless_vacuum', KevinsMomsNumber: 'junk/kevins_moms_number',
  HandSanitizer: 'junk/hand_sanitizer', NoDumpsters: 'dumpster', TravelLight: 'trash_bag',
  UntouchableStart: 'shrub_cactus', AngryDoug: '', SkippedNap: '',
  Clipboard: 'deborah',
};
const $ = id => document.getElementById(id);
// The words come with the page, in its language (i18n/*.json, built by tools/i18n.mjs).
const T = JSON.parse($('i18n').textContent), LANG = document.documentElement.lang;
const tr = (key, vars = {}) => T[key].replace(/\{(\w+)\}/g, (_, v) => vars[v]);
const el = (tag, props, ...inside) => { const e = Object.assign(document.createElement(tag), props); e.append(...inside); return e; };
const bush = (kind, props) => { const alt = BUSHES[kind] ? tr('game.bush.' + kind) : '', file = BUSHES[kind] ?? 'bush'; return el('img', { src: `/img/${file}.webp`, alt, ...props }); };
const count = n => n.toLocaleString(LANG);
const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function stumps(rows) {
  $('stumps').replaceChildren(...[0, 1, 2].map(i => {
    const r = rows[i], stump = el('img', { src: '/img/bouncy_stump.webp', alt: '', className: 'stump' });
    return r ? el('li', {}, bush(r.shrub, { alt: '', className: 'shrub' }), stump, el('span', { className: 'tag' }, r.name, el('b', {}, count(r.bonked))))
      : el('li', {}, stump, el('span', { className: 'tag' }, tr('leaderboard.js.free_stump')));
  }));
}

let asked = 0;
async function show() {
  const mine = ++asked, pick = name => document.querySelector(`input[name=${name}]:checked`).value;
  $('list').setAttribute('aria-busy', 'true');
  let rows = null;
  try {
    const answer = await fetch(`${SERVER}/top?trip=${pick('trip')}&mean=${pick('mean')}&span=${pick('span')}`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(10000) });
    if (answer.ok) rows = (await answer.json()).rows;
  } catch { /* no answer: rows stays null */ }
  if (mine !== asked) return;   // another list was picked meanwhile
  $('list').removeAttribute('aria-busy');
  $('says').textContent = !rows ? tr('leaderboard.js.no_answer') : rows.length ? '' : tr('leaderboard.js.nobody_yet');
  $('again').hidden = !!rows;
  $('table').hidden = !rows?.length;
  stumps(rows ?? []);
  const lists = { trip: pick('trip'), mean: pick('mean') };
  $('rows').replaceChildren(...(rows ?? []).map(r => {
    const open = el('button', { type: 'button', className: 'run' }, bush(r.shrub, { loading: 'lazy', alt: '' }), el('span', { title: r.name }, r.name), ...(r.video ? [el('small', { title: tr('leaderboard.js.has_video') }, '▶', el('span', {}, ' ' + tr('leaderboard.js.video')))] : []));
    open.addEventListener('click', () => card({ ...r, ...lists }));
    return el('tr', {}, el('td', { className: 'n' }, r.rank), el('th', { scope: 'row' }, open), el('td', { className: 'n' }, count(r.bonked)),
      el('td', {}, time(r.seconds)), el('td', { className: 'lv' }, r.level));
  }));
}

// ---------------------------------------------------------------- a run's card (BOARD-010, BOARD-008)

const VIDEO = /^(yt|tv|tc):[\w-]{1,100}$/;
const SITE = { yt: 'YouTube', tv: 'Twitch', tc: 'Twitch' };
let shown = null;

function items(title, things, show) {
  const list = Object.entries(things ?? {});
  if (!list.length) return [];
  return [el('h3', {}, title), el('ul', { className: 'items' }, ...list.map(([key, n]) => {
    const name = T['game.item.' + key] ?? key, file = ITEMS[key] ?? '';   // a newer game's thing keeps its own name
    return el('li', {}, ...(file ? [el('img', { src: `/img/${file}.webp`, alt: '', loading: 'lazy' })] : []), el('span', {}, name, ...(show(n) ? [el('b', {}, show(n))] : [])));
  }))];
}

function video(r) {
  const box = $('card-video');
  if (!VIDEO.test(r.video ?? '')) { box.replaceChildren(); return; }
  const go = el('button', { type: 'button', className: 'arrow' }, tr('leaderboard.js.play_video', { site: SITE[r.video.slice(0, 2)] }));
  go.addEventListener('click', () => play(r.video));
  box.replaceChildren(go);
}

function play(v) {
  const id = v.slice(3), host = location.hostname, src = v.startsWith('yt:') ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`
    : v.startsWith('tv:') ? `https://player.twitch.tv/?video=v${id}&parent=${host}&autoplay=true` : `https://clips.twitch.tv/embed?clip=${id}&parent=${host}&autoplay=true`;
  $('card-video').replaceChildren(el('iframe', { src, title: tr('leaderboard.js.video_title'), allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowFullscreen: true }));
}

function card(r) {
  shown = r;
  const bushName = BUSHES[r.shrub] ? tr('game.bush.' + r.shrub) : '';
  $('card-title').textContent = `#${r.rank} ${r.name}`;
  $('card-stats').textContent = tr(bushName ? 'leaderboard.js.stats_bush' : 'leaderboard.js.stats', { whacked: count(r.bonked), time: time(r.seconds), level: count(r.level), bush: bushName });
  $('card-bush').replaceChildren(bush(r.shrub, { alt: '' }));
  const l = r.loadout;
  $('card-build').replaceChildren(...(!l ? [el('p', {}, tr('leaderboard.js.no_build'))] : [
    ...items(tr('leaderboard.js.weapons'), l.weapons, n => n), ...items(tr('leaderboard.js.roots'), l.roots, n => n), ...items(tr('leaderboard.js.combos'), Object.fromEntries((l.combos ?? []).map(c => [c, 0])), () => ''),
    ...items(tr('leaderboard.js.junk'), l.junk, n => n > 1 ? tr('leaderboard.js.times', { n: count(n) }) : ''), ...items(tr('leaderboard.js.dares'), Object.fromEntries((l.dares ?? []).map(d => [d, 0])), () => '')]));
  if (l && !$('card-build').children.length) $('card-build').append(el('p', {}, tr('leaderboard.js.just_the_rock')));
  video(r);
  $('add').reset();
  $('add-says').textContent = '';
  $('card').showModal();
}

const SAID = Object.fromEntries([200, 403, 404, 422, 429].map(status => [status, tr('leaderboard.js.said_' + status)]));   // BOARD-008
$('add').addEventListener('submit', async e => {
  e.preventDefault();
  const r = shown, button = $('add').querySelector('button');
  button.disabled = true;
  $('add-says').textContent = tr('leaderboard.js.asking');
  let status = 0, body = {};
  try {
    const answer = await fetch(`${SERVER}/video`, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ code: $('add-code').value, player: r.player, trip: r.trip, mean: r.mean, week: r.week, link: $('add-link').value }) });
    status = answer.status;
    body = await answer.json();
  } catch { /* no answer */ }
  button.disabled = false;
  if (r !== shown) return;
  $('add-says').textContent = body.error === 'no videos' ? tr('leaderboard.js.no_videos') : SAID[status] ?? tr('leaderboard.js.no_answer_retry');
  if (status === 200) { r.video = body.video; video(r); $('add').reset(); show(); }
});
$('picks').addEventListener('change', show);
$('again').addEventListener('click', show);
show();
