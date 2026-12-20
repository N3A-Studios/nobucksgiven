// The list comes from the leaderboard's own server. Nothing about the visitor goes along, and only a code and a link when they add
// their video (PRIV-008). A run's video loads only when play is pressed (PRIV-009).
const SERVER = 'https://leaderboard.playnobucksgiven.com';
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
// BOARD-007: what the game calls everything a build can have (Rules/Stampede.cs, Junk.cs, Dares.cs): [its name, its picture here or '']
const ITEMS = {
  SplitRocks: ['Split Rocks', 'rock'], StickyPotatoes: ['Sticky Potatoes', ''], BiggerBoom: ['Bigger Boom', ''], ItchyTrigger: ['Itchy Trigger', ''],
  Squirrel: ['Caffeinated Squirrel', ''], Beehive: ['Angry Beehive', ''], Turkey: ['Frozen Turkey', ''], Fern: ['Firecracker Fern', ''],
  Thorny: ['Extra Thorny', 'bush'], RunnerBeans: ['Runner Beans', ''], DeepRoots: ['Deep Roots', ''], LoadedPotato: ['Loaded Baked Potato', ''],
  ThanksgivingReturns: ['Thanksgiving Returns', ''], Slingshot: ['Slingshot', 'vm_slingshot'], Boomerang: ['Boomerang', ''],
  Crossbow: ['Plunger Crossbow', 'vm_crossbow'], Fireworks: ['Fireworks', 'vm_fireworks'], PotatoCannon: ['Potato Cannon', 'vm_potato'],
  RocketLauncher: ['Rocket Launcher', 'vm_launcher'], TurkeyLauncher: ['Turkey Launcher', ''], Goats: ['The Goats', 'goat_buttercup'],
  Gnome: ['Garden Gnome', 'w_gnome'], LeafBlower: ['Leaf Blower', 'w_leaf_blower'], Skunk: ['Skunk', 'w_skunk'],
  Chicken: ['Rubber Chicken', 'w_chicken'], Dogs: ['Baxter and Ava', 'baxter_run'], Mower: ['Runaway Lawn Mower', 'w_mower'],
  AirHorn: ['Air Horn', 'w_air_horn'], Toaster: ['Toaster', 'w_toaster'], GuineaPigs: ['Guinea Pig Cannon', 'w_guinea_pig'],
  Disco: ['Disco Ball', 'w_disco'], SqueakySiren: ['Squeaky Siren', 'w_chicken'], HurricaneOfSparks: ['Hurricane of Sparks', 'w_leaf_blower'],
  GnomeMulcher: ['Gnome Mulcher', 'w_mower'], StinkBombDisco: ['Stink Bomb Disco', 'w_disco'], HerdingDogs: ['Herding Dogs', 'baxter_run'],
  EnergyDrink: ['Expired Energy Drink', 'junk/energy_drink'], BadMilk: ['Bad Milk', 'junk/bad_milk'], DuctTape: ['Duct Tape', 'junk/duct_tape'],
  HalfBrick: ['Half a Brick', 'junk/half_brick'], FridgeMagnet: ['Fridge Magnet', 'junk/fridge_magnet'],
  ScratchTicket: ['Scratch-Off Ticket', 'junk/scratch_ticket'], BubbleWrap: ['Bubble Wrap', 'junk/bubble_wrap'],
  SingleSock: ['Single Sock', 'junk/single_sock'], Coupons: ['Expired Coupons', 'junk/coupons'], YardSign: ['Yard Sign', 'junk/yard_sign'],
  GasStationSushi: ['Gas Station Sushi', 'junk/gas_station_sushi'], LeftFlipFlop: ['Left Flip-Flop', 'junk/left_flip_flop'],
  WetCardboard: ['Wet Cardboard', 'junk/wet_cardboard'], PoolNoodle: ['Pool Noodle', 'junk/pool_noodle'],
  LostDogPoster: ['Lost Goat Poster', 'junk/lost_dog_poster'], MysteryRemote: ['Mystery Remote', 'junk/mystery_remote'],
  ToiletSeat: ['Toilet Seat', 'junk/toilet_seat'], TrafficCone: ['Traffic Cone', 'junk/traffic_cone'], GardenHose: ['Garden Hose', 'junk/garden_hose'],
  WhoopeeCushion: ['Whoopee Cushion', 'junk/whoopee_cushion'], ShoppingCart: ['Shopping Cart', 'junk/shopping_cart'],
  Flamingo: ['Lawn Flamingo', 'junk/flamingo'], JumperCables: ['Jumper Cables', 'junk/jumper_cables'], OldTv: ['Old TV', 'junk/old_tv'],
  GooseWhistle: ['Goose Whistle', 'junk/goose_whistle'], Fruitcake: ['Fruitcake', 'junk/fruitcake'], TubeMan: ['Inflatable Tube Man', 'junk/tube_man'],
  KaraokeMachine: ['Karaoke Machine', 'junk/karaoke_machine'], BrokenTreadmill: ['Broken Treadmill', 'junk/broken_treadmill'],
  OfficeChair: ['Office Chair', 'junk/office_chair'], FireExtinguisher: ['Fire Extinguisher', 'junk/fire_extinguisher'],
  Microwave: ['Microwave with a Fork in It', 'junk/microwave'], SpareTire: ['Spare Tire', 'junk/spare_tire'],
  StolenGnome: ['Stolen Gnome', 'junk/stolen_gnome'], BusinessCard: ['Raccoon’s Business Card', 'junk/business_card'],
  CarnivalGoldfish: ['Carnival Goldfish', 'junk/carnival_goldfish'], HauntedDoll: ['Haunted Doll', 'junk/haunted_doll'],
  Mixtape: ['Somebody’s Mixtape', 'junk/mixtape'], DivorcePapers: ['Divorce Papers', 'junk/divorce_papers'],
  Trophy: ['Participation Trophy', 'junk/trophy'], GoldenToilet: ['Golden Toilet', 'junk/golden_toilet'], Couch: ['The Couch', 'junk/couch'],
  BottomlessVacuum: ['Bottomless Vacuum', 'junk/bottomless_vacuum'], KevinsMomsNumber: ['Kevin’s Mom’s Number', 'junk/kevins_moms_number'],
  HandSanitizer: ['Hand Sanitizer', 'junk/hand_sanitizer'], NoDumpsters: ['No dumpsters', 'dumpster'], TravelLight: ['Travel light', 'trash_bag'],
  UntouchableStart: ['Untouchable start', 'shrub_cactus'], AngryDoug: ['Doug is angry today', ''], SkippedNap: ['Rabid Panda skipped her nap', ''],
  Clipboard: ['Deborah has a clipboard', 'deborah'],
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
    const answer = await fetch(`${SERVER}/top?trip=${pick('trip')}&mean=${pick('mean')}&span=${pick('span')}`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(10000) });
    if (answer.ok) rows = (await answer.json()).rows;
  } catch { /* no answer: rows stays null */ }
  if (mine !== asked) return;   // another list was picked meanwhile
  $('list').removeAttribute('aria-busy');
  $('says').textContent = !rows ? 'The server didn’t answer.' : rows.length ? '' : 'Nobody yet. This could be you.';
  $('again').hidden = !!rows;
  $('table').hidden = !rows?.length;
  stumps(rows ?? []);
  const lists = { trip: pick('trip'), mean: pick('mean') };
  $('rows').replaceChildren(...(rows ?? []).map(r => {
    const open = el('button', { type: 'button', className: 'run' }, bush(r.shrub, { loading: 'lazy', alt: '' }), el('span', { title: r.name }, r.name), ...(r.video ? [el('small', { title: 'Has a video' }, '▶', el('span', {}, ' video'))] : []));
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
    const [name, file] = ITEMS[key] ?? [key, ''];   // a newer game's thing keeps its own name
    return el('li', {}, ...(file ? [el('img', { src: `../img/${file}.webp`, alt: '', loading: 'lazy' })] : []), el('span', {}, name, ...(show(n) ? [el('b', {}, show(n))] : [])));
  }))];
}

function video(r) {
  const box = $('card-video');
  if (!VIDEO.test(r.video ?? '')) { box.replaceChildren(); return; }
  const go = el('button', { type: 'button', className: 'arrow' }, `Play the video (${SITE[r.video.slice(0, 2)]})`);
  go.addEventListener('click', () => play(r.video));
  box.replaceChildren(go);
}

function play(v) {
  const id = v.slice(3), host = location.hostname, src = v.startsWith('yt:') ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`
    : v.startsWith('tv:') ? `https://player.twitch.tv/?video=v${id}&parent=${host}&autoplay=true` : `https://clips.twitch.tv/embed?clip=${id}&parent=${host}&autoplay=true`;
  $('card-video').replaceChildren(el('iframe', { src, title: 'The run’s video', allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowFullscreen: true }));
}

function card(r) {
  shown = r;
  const [bushName] = BUSHES[r.shrub] ?? [''];
  $('card-title').textContent = `#${r.rank} ${r.name}`;
  $('card-stats').textContent = `${count(r.bonked)} whacked, ${time(r.seconds)}, level ${r.level}${bushName ? `, as the ${bushName}` : ''}`;
  $('card-bush').replaceChildren(bush(r.shrub, { alt: '' }));
  const l = r.loadout;
  $('card-build').replaceChildren(...(!l ? [el('p', {}, 'Build not recorded.')] : [
    ...items('Weapons', l.weapons, n => n), ...items('Roots', l.roots, n => n), ...items('Combos', Object.fromEntries((l.combos ?? []).map(c => [c, 0])), () => ''),
    ...items('Junk', l.junk, n => n > 1 ? `x${n}` : ''), ...items('Dares', Object.fromEntries((l.dares ?? []).map(d => [d, 0])), () => '')]));
  if (l && !$('card-build').children.length) $('card-build').append(el('p', {}, 'Just the Rock. Bold.'));
  video(r);
  $('add').reset();
  $('add-says').textContent = '';
  $('card').showModal();
}

const SAID = {
  200: 'Done. It’s on the board.', 403: 'That code doesn’t work. A code works once, for 15 minutes: get a new one in the game.',
  404: 'That run isn’t on the board anymore.', 422: 'That’s not a YouTube or Twitch link.', 429: 'Too many tries. Wait a minute.',
};
$('add').addEventListener('submit', async e => {
  e.preventDefault();
  const r = shown, button = $('add').querySelector('button');
  button.disabled = true;
  $('add-says').textContent = 'Asking...';
  let status = 0, body = {};
  try {
    const answer = await fetch(`${SERVER}/video`, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ code: $('add-code').value, player: r.player, trip: r.trip, mean: r.mean, week: r.week, link: $('add-link').value }) });
    status = answer.status;
    body = await answer.json();
  } catch { /* no answer */ }
  button.disabled = false;
  if (r !== shown) return;
  $('add-says').textContent = body.error === 'no videos' ? 'The server doesn’t take videos from this player.' : SAID[status] ?? 'No answer from the server. Try again.';
  if (status === 200) { r.video = body.video; video(r); $('add').reset(); show(); }
});
$('picks').addEventListener('change', show);
$('again').addEventListener('click', show);
show();
