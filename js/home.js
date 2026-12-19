'use strict';
// The run. No libraries: one animation loop (it sleeps when nothing on screen moves), and one bush.
const $ = (s, from = document) => from.querySelector(s), $$ = (s, from = document) => [...from.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const small = matchMedia('(max-width:900px)');
const rnd = (a, b) => a + Math.random() * (b - a), pick = list => list[Math.random() * list.length | 0];
const did = { whack: 0, junk: 0, bin: 0, kevin: 0, goat: 0 };

/* ------------------------------------------------ the loop */
const jobs = new Set();            // each is called with the seconds since the last frame, and stays on while it returns true
let frame = 0, last = 0;
function run(job) { jobs.add(job); if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }
function tick(now) {
  const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
  for (const job of jobs) if (!job(dt)) jobs.delete(job);
  frame = jobs.size ? requestAnimationFrame(tick) : 0;
}

/* ------------------------------------------------ the junk (the game's own list) */
const RARE = ['Common', 'Rare', 'Suspiciously Nice', 'HOLY TRASH'], ODDS = [62, 26, 10, 2];
const JUNK = [
  ['energy_drink', 0, 'Expired Energy Drink', 'Best before: yes.'],
  ['bad_milk', 0, 'Bad Milk', 'It moved. The milk moved.'],
  ['duct_tape', 0, 'Duct Tape', 'Fixes everything except the reason you have it.'],
  ['half_brick', 0, 'Half a Brick', 'The other half is in somebody’s windshield.'],
  ['fridge_magnet', 0, 'Fridge Magnet', 'It says GREETINGS FROM FLORIDA. You have never been.'],
  ['scratch_ticket', 0, 'Scratch-Off Ticket', 'Somebody already scratched it. You never know, though.'],
  ['bubble_wrap', 0, 'Bubble Wrap', 'Pre-popped. Mostly by you.'],
  ['single_sock', 0, 'Single Sock', 'The other one got away. It can teach you things.'],
  ['coupons', 0, 'Expired Coupons', 'The raccoons do not check dates.'],
  ['yard_sign', 0, 'Yard Sign', 'KEEP OFF. I MEAN IT, DEBORAH.'],
  ['toilet_seat', 1, 'Toilet Seat', 'Left up. In space. Around you.'],
  ['traffic_cone', 1, 'Traffic Cone', 'Technically the property of the county.'],
  ['garden_hose', 1, 'Garden Hose', 'Kinked. Like everyone’s uncle.'],
  ['whoopee_cushion', 1, 'Whoopee Cushion', 'Tactical.'],
  ['shopping_cart', 1, 'Shopping Cart', 'One bad wheel. It is the one doing the work.'],
  ['flamingo', 1, 'Lawn Flamingo', 'Classy.'],
  ['jumper_cables', 1, 'Jumper Cables', 'Red to red. Black to deer.'],
  ['old_tv', 1, 'Old TV', 'It only gets the channel about deer.'],
  ['goose_whistle', 1, 'Goose Whistle', 'Only geese and ex-wives can hear it.'],
  ['microwave', 2, 'Microwave with a Fork in It', 'Do not remove the fork. The fork is load-bearing.'],
  ['spare_tire', 2, 'Spare Tire', 'Not the one around your middle.'],
  ['stolen_gnome', 2, 'Stolen Gnome', 'He has seen things. He was in on most of them.'],
  ['business_card', 2, 'Raccoon’s Business Card', '“Acquisitions.” No phone number, just a paw print.'],
  ['divorce_papers', 3, 'Divorce Papers', 'She got the house. You got the bush.'],
  ['trophy', 3, 'Participation Trophy', 'You were there. Everyone agrees you were there.'],
  ['golden_toilet', 3, 'Golden Toilet', 'Solid gold. Nobody is asking why it is warm.'],
  ['gas_station_sushi', 0, 'Gas Station Sushi', 'It was on sale. It is not on sale anymore.'],
  ['left_flip_flop', 0, 'Left Flip-Flop', 'The right one made it out.'],
  ['wet_cardboard', 0, 'Wet Cardboard', 'It used to be a box. It had plans.'],
  ['pool_noodle', 0, 'Pool Noodle', 'Banned from two pools. The noodle, not you.'],
  ['lost_dog_poster', 0, 'Lost Goat Poster', 'She was on the roof of the car the whole time.'],
  ['mystery_remote', 0, 'Mystery Remote', 'It does something. Somewhere. To someone.'],
  ['fruitcake', 1, 'Fruitcake', 'It has been to nine Christmases.'],
  ['tube_man', 1, 'Inflatable Tube Man', 'Everything must go. Starting with you.'],
  ['karaoke_machine', 1, 'Karaoke Machine', 'It knows one song. You don’t.'],
  ['broken_treadmill', 1, 'Broken Treadmill', 'Goes nowhere. Very committed.'],
  ['office_chair', 1, 'Office Chair', 'Per my last email: wheee.'],
  ['fire_extinguisher', 1, 'Fire Extinguisher', 'In case of hop, pull pin.'],
  ['carnival_goldfish', 2, 'Carnival Goldfish', 'It will outlive you.'],
  ['haunted_doll', 2, 'Haunted Doll', 'It is never where you left it.'],
  ['mixtape', 2, 'Somebody’s Mixtape', 'To Brenda, from somebody who is not your husband.'],
  ['couch', 3, 'The Couch', 'Three cushions, eleven dollars in change, one regret.'],
  ['bottomless_vacuum', 3, 'Bottomless Vacuum', 'It sucks. Literally.'],
  ['kevins_moms_number', 3, 'Kevin’s Mom’s Number', 'She isn’t mad. She’s disappointed.'],
  ['hand_sanitizer', 1, 'Hand Sanitizer', 'Kills 99.9% of germs. The deer are the other 0.1%.'],
];
const junkPic = kind => `img/junk/${kind}.webp`;

/** Where the n-th piece goes on a bush: the first few by hand (hat first), then around and around, off the face. */
const SPOTS = [[50, 0, 40, -8], [3, 62, 38, -14], [97, 64, 40, 12], [80, 8, 38, 18], [17, 10, 36, -20], [22, 96, 36, 4], [100, 32, 36, 24], [0, 34, 34, -30], [78, 96, 36, 10], [38, -14, 34, -24]];
function spot(n) {
  if (n < SPOTS.length) return SPOTS[n];
  const a = n * 2.39996, r = [1, .84, 1.12][n % 3];
  return [50 + Math.cos(a) * 48 * r, Math.min(90, 46 + Math.sin(a) * 52 * r), 30 + n * 7 % 9, n * 47 % 70 - 35];
}
function stick(box, kind, n) {
  const [x, y, w, turn] = spot(n), img = new Image();
  img.src = junkPic(kind); img.alt = '';
  img.style.cssText = `left:${x}%;top:${y}%;width:${w}%;rotate:${turn}deg`;
  box.append(img);
  return img;
}

/* ------------------------------------------------ the visitor's bush */
const me = $('#me'), bod = $('.bod', me), swell = $('.swell', me), worn = $('.worn', me), held = $('.held', me),
  legs = $$('.leg path', me), face = $('.face', me), pupils = $('.pupils', me), shade = $('.shade', me);
const MAX = 40;
let pace = 0, stride = 0, facing = 1, lastY = scrollY, floating = false, air = 0, sway = 0, look = null;

function wear(kind) {
  const n = did.junk++;
  if (worn.children.length >= MAX) worn.children[SPOTS.length].remove();
  const img = stick(worn, kind, n), s = 1 + (small.matches ? .4 : .5) * did.junk / (did.junk + 14);
  swell.style.transform = `scale(${s})`;
  if (!still) {
    img.animate([{ transform: 'scale(1.9)' }, { transform: 'scale(.85)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
    bod.animate([{ scale: '1.16 .84' }, { scale: '.95 1.06' }, { scale: '1 1' }], { duration: 340, easing: 'ease-out' });
  }
  tellDeborah();
}
/** A picture flies in an arc from a place in the window to the bush; then whatever is next. */
function flyToMe(src, from, then, size = 80) {
  if (still) return then();
  const img = new Image(), to = swell.getBoundingClientRect();
  img.src = src; img.alt = ''; img.className = 'fly'; img.width = size;
  document.body.append(img);
  const at = (x, y, s, r) => ({ transform: `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})` });
  const x1 = to.left + to.width / 2, y1 = to.top + to.height / 2, high = Math.min(from.y, y1) - 130;
  img.animate([at(from.x, from.y, 1, 0), { ...at((from.x * 2 + x1) / 3, high, 1.35, 150), easing: 'ease-in' }, at(x1, y1, .6, 400)], { duration: 780, easing: 'ease-out' })
    .finished.finally(() => { img.remove(); then(); });
}
const middle = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

function walk(dt) {
  pace *= Math.exp(-dt * 7);
  const amp = Math.min(1, Math.abs(pace) / 260), step = Math.sin(stride);
  air += ((floating ? 1 : 0) - air) * Math.min(1, dt * 3);
  if (air > .004) sway += dt;
  const up = air * (me.offsetWidth * .3 + Math.sin(sway * 1.3) * 9), lean = step * 5 * amp + facing * 5 * amp + air * Math.sin(sway * .9) * 11;
  bod.style.transform = `translateY(${-Math.abs(step) * 10 * amp - up}px) rotate(${lean}deg)`;
  legs[0].style.transform = `rotate(${step * 38 * amp + air * (18 + Math.sin(sway * 2) * 14)}deg) scaleX(${facing})`;
  legs[1].style.transform = `rotate(${-step * 38 * amp - air * (14 + Math.cos(sway * 2) * 14)}deg) scaleX(${facing})`;
  face.style.transform = `translateX(${facing * 3.2}%)`;
  shade.style.transform = `scale(${1 - air * .45})`;
  const [px, py] = look || [facing * 14, 6];
  pupils.style.transform = `translate(${px}px,${py}px)`;
  return Math.abs(pace) > 4 || (!still && (floating || air > .004));
}
function strip() {                                   // on a phone the bush crosses the strip as you cross the page
  const far = document.documentElement.scrollHeight - innerHeight;
  me.style.transform = small.matches ? `translateX(${Math.min(1, Math.max(0, scrollY / far)) * (innerWidth - me.offsetWidth - 36)}px)` : '';
}
addEventListener('scroll', () => {
  const d = scrollY - lastY; lastY = scrollY; stayed();
  if (small.matches) strip();
  if (!d) return;
  facing = Math.sign(d); look = null;
  if (still) return void walk(0);
  stride += d * .021; pace = Math.max(-400, Math.min(400, pace + d * 9));
  run(walk);
}, { passive: true });
addEventListener('pointermove', e => {
  stayed();
  if (e.pointerType !== 'mouse') return;
  const c = middle(face), a = Math.atan2(e.clientY - c.y, e.clientX - c.x);
  look = [Math.cos(a) * 21, Math.sin(a) * 21];
  run(walk);
}, { passive: true });

/* ------------------------------------------------ the places: load their pictures in time, pick up what lies around, float on the Moon */
const near = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('near'); near.unobserve(e.target); } }), { rootMargin: '900px 0px' });
$$('.place').forEach(p => near.observe(p));
const grab = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  grab.unobserve(e.target);
  const r = e.target.getBoundingClientRect();
  e.target.style.visibility = 'hidden';
  flyToMe(e.target.src, middle(e.target), () => wear(e.target.dataset.junk), r.width);
}), { rootMargin: '0px 0px -32% 0px' });
$$('.litter').forEach(l => grab.observe(l));
new IntersectionObserver(list => { floating = list.at(-1).isIntersecting; run(walk); }, { rootMargin: '-55% 0px -20% 0px' }).observe($('#moon'));
$$('.bushlet').forEach(b => (b.dataset.wear || '').split(' ').filter(Boolean).forEach((kind, n) => { stick(b, kind, n); }));

/* ------------------------------------------------ 1. the Meadow */
const meadow = $('#meadow'), field = $('.field'), herd = $('.herd'), sign = $('#whacks');
// the meadow's own tilt, as in the CSS: how far along the grass (g) a thing stands says where it is on the screen and how big
const P = 700, SIN = Math.sin(74 * Math.PI / 180), COS = Math.cos(74 * Math.PI / 180);
const zoom = g => P / (P - g * SIN), toY = g => g * COS * zoom(g);
const KINDS = [['doe', 'doe_fly', 1], ['buck', 'buck_fly', 1.2], ['fawn', 'doe_fly', .72], ['gold', 'gold_fly', 1.25]];
const NEAR = 3.6;                                    // the deer are drawn this big, so they are sharp up close
let W = 0, H = 0, tall = 40, onMeadow = true;
const deer = [];

function measure() {
  W = field.clientWidth; H = field.clientHeight;
  tall = Math.max(34, Math.min(62, W * .031));
  for (const d of deer) if (d.state === 'run') d.img.style.height = tall * NEAR * d.kind[2] + 'px';
}
function enter(d, first) {
  d.kind = pick([KINDS[0], KINDS[0], KINDS[1], KINDS[1], KINDS[2], Math.random() < .25 ? KINDS[3] : KINDS[0]]);
  const n = d.kind[0];
  d.img.src = `img/${n}.webp`; d.img.style.height = tall * NEAR * d.kind[2] + 'px';
  d.state = 'run'; d.wait = first ? 0 : rnd(.1, 1.4);
  if (d.wait) d.img.style.visibility = 'hidden';
  d.from = rnd(small.matches ? -.42 : -.12, .46); d.to = rnd(small.matches ? -.5 : -.1, .5); d.hop = rnd(0, 6);
  d.end = 0; while (toY(d.end) < H + tall * 3 && d.end < 640) d.end += 8;
  d.g = first ? d.end * rnd(.05, .8) : 0;
  d.pace = rnd(.15, .24) * (n === 'fawn' || n === 'gold' ? 1.35 : 1);
}
function place(d) {
  const k = zoom(d.g), along = d.g / d.end;
  d.k = k; d.x = W / 2 + (d.from + (d.to - d.from) * along) * W * (1 + along * .12); d.y = toY(d.g);
  d.h = tall * k * d.kind[2];
  const hop = Math.abs(Math.sin(d.hop)) * d.h * .13, turn = Math.sin(d.hop) * 5, w = d.img.offsetWidth;
  const dir = d.to > d.from ? -1 : 1;                // the pictures look left
  d.img.style.zIndex = k * 100 | 0;
  d.img.style.transform = `translate(${d.x - w / 2}px,${d.y - tall * NEAR * d.kind[2] - hop}px) rotate(${turn}deg) scale(${k / NEAR * dir},${k / NEAR})`;
}
function graze(dt) {
  if (!onMeadow) return false;
  for (const d of deer) {
    if (d.wait > 0) { d.wait -= dt; if (d.wait > 0) continue; d.img.style.visibility = ''; }
    if (d.state === 'run') {
      if (!still) { d.g += dt * d.pace * (d.end - d.g + 160) * .75; d.hop += dt * 10; }
      if (d.g >= d.end) enter(d);
      place(d);
    } else {
      d.vy += 1500 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.spin += d.turn * dt; d.t += dt;
      d.img.style.transform = `translate(${d.x - d.w / 2}px,${d.y - d.fh / 2}px) rotate(${d.spin}deg) scale(${d.k / NEAR * Math.max(.2, 1 - d.t * .35)})`;
      if (d.t > 1.3) enter(d);
    }
  }
  if (deer.length < (small.matches ? 6 : 10) && !still) {
    const img = new Image(); img.alt = ''; herd.append(img);
    const d = { img }; enter(d); deer.push(d);
  }
  return !still || deer.some(d => d.wait > 0);
}
const SAID = {
  1: 'Whacked: 1. How did that feel?', 3: 'Whacked: 3. Now try the stump.', 5: 'Whacked: 5. They’ve noticed.', 10: 'Whacked: 10. There’s a group chat about you now.',
  15: 'Whacked: 15. The moose has been told.', 25: 'Whacked: 25. One of them is named Kevin. He saw.', 40: 'Whacked: 40. You’re a bush with a reputation.',
  50: 'Whacked: 50. A nature show called. They’d like you to stop.', 75: 'Whacked: 75. Is your boss in the room?', 100: 'Whacked: 100. There’s a whole page down there, you know.',
  150: 'Whacked: 150. It’s just you and the deer now.', 200: 'Whacked: 200. Fine. You’ve won the top of the page.',
};
let sayUntil = 0;
function say(text, hold = 0) { if (performance.now() < sayUntil && !hold) return; sayUntil = performance.now() + hold; sign.textContent = text; }
function pop(text, x, y, gold) {
  const b = document.createElement('b'); b.textContent = text; if (gold) b.className = 'k'; b.style.zIndex = 900;
  herd.append(b);
  x = Math.max(b.offsetWidth * .55, Math.min(W - b.offsetWidth * .55, x));
  const r = rnd(-14, 14), at = (s, dy) => `translate(${x}px,${y + dy}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`;
  b.animate([{ transform: at(.2, 0) }, { transform: at(1.25, -18), offset: .18 }, { transform: at(1, -22), offset: .7, opacity: 1 }, { transform: at(.9, -50), opacity: 0 }], { duration: 850, easing: 'ease-out' })
    .finished.finally(() => b.remove());
}
function whack(d) {
  const gold = d.kind[0] === 'gold', line = SAID[++did.whack];
  pop(gold ? 'KA-WHACK!' : 'WHACK!', d.x, d.y - d.h * .7, gold);
  if (line) say(line, 2600); else say(`Whacked: ${did.whack}`);
  tellDeborah();
  if (still) { enter(d); run(graze); return; }
  d.state = 'fly'; d.img.src = `img/${d.kind[1]}.webp`; d.y -= d.h * .5; d.t = 0; d.spin = 0;
  d.fh = tall * NEAR * d.kind[2] * .72; d.img.style.height = d.fh + 'px'; d.w = d.fh * 1.5;
  d.vx = (d.x < W * .5 ? -1 : 1) * rnd(120, 520); d.vy = rnd(-980, -720); d.turn = rnd(500, 900) * Math.sign(d.vx);
  d.img.style.zIndex = 800;
}
function throwAt(x, y, d) {
  const f = field.getBoundingClientRect(), from = middle(swell), x0 = from.x - f.left, y0 = from.y - f.top;
  const land = () => {
    if (d && d.state === 'run') return whack(d);
    if (y < -20) say('That was the sky. It did nothing to you.', 1600);
  };
  if (still) return land();
  const img = new Image(); img.src = 'img/rock.webp'; img.alt = ''; img.style.cssText = 'width:54px;z-index:850'; herd.append(img);
  bod.animate([{ rotate: '0deg' }, { rotate: '-12deg' }, { rotate: '7deg' }, { rotate: '0deg' }], 260);
  let t = 0;
  run(dt => {
    t += dt / .36;
    if (d && d.state === 'run') { x = d.x; y = d.y - d.h * .55; }
    const high = Math.sin(Math.PI * Math.min(1, t)) * Math.min(240, H * .4);
    img.style.transform = `translate(${x0 + (x - x0) * t - 27}px,${y0 + (y - y0) * t - high - 22}px) rotate(${t * 620}deg) scale(${1.1 - .55 * t})`;
    if (t < 1) return true;
    img.remove(); land(); return false;
  });
}
meadow.addEventListener('click', e => {
  if (e.target.closest('a,button') || [$('.sarge'), $('.tyson-far')].some(d => Math.hypot(e.clientX - middle(d).x, e.clientY - middle(d).y) < 90)) return;
  const f = field.getBoundingClientRect(), x = e.clientX - f.left, y = e.clientY - f.top, room = e.pointerType === 'mouse' ? 26 : 40;
  let best = null, far = 1e9;
  for (const d of deer) {
    if (d.state !== 'run' || d.wait > 0) continue;
    const dx = Math.abs(x - d.x), dy = Math.abs(y - (d.y - d.h / 2));
    if (dx < d.h * .5 + room && dy < d.h * .5 + room && dx + dy < far) { best = d; far = dx + dy; }
  }
  throwAt(x, y, best);
});
// the bouncy stump: up you go. Falling never hurts, and whoever you land on is whacked.
const stump = $('#stump'), stumpPic = $('img', stump);
stump.addEventListener('click', async () => {
  if (stump.dataset.busy) return;
  stump.dataset.busy = 1;
  stumpPic.src = 'img/bouncy_stump_squash.webp'; await wait(170); stumpPic.src = 'img/bouncy_stump_pop.webp';
  if (!still) {
    const c = middle(swell), word = document.createElement('b');
    word.className = 'whee'; word.textContent = 'WHEEEE!'; document.body.append(word);
    word.animate([{ transform: `translate(${c.x}px,${c.y - 80}px) translate(-50%,-50%) scale(.4)`, opacity: 0 }, { transform: `translate(${c.x - 60}px,${c.y - innerHeight * .42}px) translate(-50%,-50%) rotate(-8deg)`, opacity: 1, offset: .45 }, { transform: `translate(${c.x - 80}px,${c.y - innerHeight * .46}px) translate(-50%,-50%) rotate(-8deg)`, opacity: 0 }], 1300).finished.finally(() => word.remove());
    bod.animate([{ rotate: '0deg' }, { rotate: '-360deg' }], { duration: 900, easing: 'ease-in-out' });
    await me.animate([{ translate: '0 0' }, { translate: '0 -48vh', offset: .45, easing: 'ease-in' }, { translate: '0 0' }], { duration: 1150, easing: 'cubic-bezier(.2,.6,.4,1)' }).finished;
  }
  stumpPic.src = 'img/bouncy_stump.webp';
  if (onMeadow) {
    const f = field.getBoundingClientRect(), c = middle(swell), x = c.x - f.left;
    deer.filter(d => d.state === 'run' && !(d.wait > 0) && Math.abs(d.x - x) < W * .3 && d.y > H * .25).forEach(whack);
    run(graze);
  }
  delete stump.dataset.busy;
});
$('#throw').addEventListener('click', () => {
  const up = deer.filter(d => d.state === 'run' && !(d.wait > 0) && d.y < H + d.h * .3).sort((a, b) => b.g - a.g)[0];
  if (up) throwAt(up.x, up.y, up);
});
addEventListener('resize', () => { measure(); strip(); run(graze); });

/* ------------------------------------------------ 2. twenty-two bushes (Dillion is on one of them), the starters first as in the game (GAME-008) */
const BUSHES = [
  ['shrub_rose', 'Rosebush', 'Charms a deer into fighting for you.', 'Four leaves. Delicate.', 'You start as this.'],
  ['shrub_hydrangea', 'Hydrangry', 'Changes color every 30 seconds. And its mind.', 'Mood swings. You don’t get a say.', 'You start as this.'],
  ['bush', 'Boxwood', 'A bush. Has a rock. Has had it.', 'None. You’re perfect.', 'You start as this.'],
  ['shrub_cactus', 'Cactus', 'Whoever touches you regrets it.', 'Slow. It’s the boots.', 'Last 5 minutes.'],
  ['shrub_tree', 'Christmas Tree', 'Drops ornaments. They explode.', 'Deer see you from everywhere.', 'Last until night (10:00).'],
  ['shrub_tumble', 'Tumbleweed', 'Ridiculously fast.', 'Steering is a suggestion.', 'Beat all four bosses.'],
  ['shrub_bonsai', 'Bonsai', 'Tiny. Half of what’s thrown misses.', 'Three leaves. Furious about it.', 'Spend two minutes on your last leaf.'],
  ['shrub_ivy', 'Poison Ivy', 'Touch it and you itch. So does your friend.', 'Your leaves grow back at half speed.', 'Whack 5,000 critters, all runs together.'],
  ['shrub_kale', 'Kale', 'So healthy. A leaf grows back every 45 seconds.', 'Nobody likes you. Fewer acorns.', 'Get pruned before 2:00. Five times.'],
  ['shrub_flytrap', 'Venus Flytrap', 'Swallows one whole. Spits it out, dizzy, at the others.', 'Can’t throw with its mouth full.', 'Lose your last leaf to a fawn.'],
  ['shrub_palm', 'Palm Tree', 'Coconuts, from very high up.', 'On vacation. Everything reloads slower.', 'Take the bus to the Town.'],
  ['shrub_pumpkin', 'Pumpkin Patch', 'Hit it and it blows up. All of it.', 'One leaf fewer. Worth it?', 'Beat Bigger Doug.'],
  ['shrub_swan', 'Topiary Swan', 'Fancy. Dumpsters save the good stuff for you.', 'Fragile. A hit and it needs a moment.', 'Open 100 dumpsters, all runs together.'],
  ['shrub_tomato', 'Tomato Plant', 'Three tomatoes at a time.', 'In a cage. Turns like a truck.', 'Finish a run with a full row of weapons at level 5.'],
  ['shrub_bamboo', 'Bamboo', 'A little stronger every minute. Forever.', 'The first three minutes are humbling.', 'Last 20 minutes.'],
  ['shrub_dandelion', 'Dandelion', 'Hops twice, and floats.', 'A sneeze sends it across the map.', 'Reach the Moon.'],
  ['shrub_houseplant', 'Houseplant', 'The pot takes the first three hits.', 'Dead since March. Two leaves.', 'Stand still for a whole minute in one run.'],
  ['shrub_plastic', 'Plastic Plant', 'Fake. Every other hit does nothing.', 'Fooling no one. Nothing grows back.', 'Wear 30 pieces of trash at once.'],
  ['shrub_mushroom', 'Mushrooms', 'Anyone near forgets whose side they’re on.', 'So do you. Now and then, left is right.', 'Beat Rabid Panda.'],
  ['shrub_willow', 'Weeping Willow', 'Cries puddles. They’re deep. Critters slip.', 'Can’t roll. It’s too sad.', 'Lose a run with a full row of weapons.'],
  ['shrub_golden', 'Golden Boxwood', 'Golden acorns, doubled.', 'The whole herd wants a piece.', 'Own every other bush.'],
  ['shrub_pepper', 'Ghost Pepper', 'Hot. Everything you throw hits half again as hard.', 'Three leaves. Sweats through all of them.', 'Triple Dog Dare.'],
];
const rack = $('#rack'), packet = $('.packet'), boxwood = BUSHES.findIndex(([pic]) => pic === 'bush'), sat = (boxwood + 1 + Math.random() * (BUSHES.length - 1)) % BUSHES.length | 0;
BUSHES.forEach(([pic, name], i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.setAttribute('aria-pressed', i === boxwood); b.setAttribute('aria-label', i === sat ? `${name}, with Dillion on it` : name);
  b.innerHTML = `<img src="img/${pic}.webp" alt="" loading="lazy">` + (i === sat ? '<img class="cat" src="img/dillion_loaf.webp" alt="" loading="lazy">' : '');
  b.addEventListener('click', () => {
    if (i === sat) {                                // he does not move. He looks at you.
      $('.what', packet).textContent = 'Dillion'; $('.plus', packet).textContent = 'He is sitting on that one.';
      $('.minus', packet).textContent = 'He is not going to move.'; $('.how', packet).textContent = 'There is no way to get it. He has looked at you.';
      $('img', packet).src = 'img/dillion_loaf.webp';
      return;
    }
    const [, , plus, minus, how] = BUSHES[i];
    $$('button', rack).forEach(o => o.setAttribute('aria-pressed', o === b));
    $('img', packet).src = `img/${pic}.webp`; $('.what', packet).textContent = name;
    $('.plus', packet).textContent = plus; $('.minus', packet).textContent = minus; $('.how', packet).textContent = how;
    $('.shrub', me).src = `img/${pic}.webp`; me.classList.toggle('other', i !== boxwood);
    if (!still) bod.animate([{ scale: '1.2 .8' }, { scale: '.92 1.1' }, { scale: '1 1' }], { duration: 360, easing: 'ease-out' });
  });
  rack.append(b);
});

/* ------------------------------------------------ 2. the picnic basket */
const basket = $('#basket'), tyson = $('.tyson'), ty = $('img', tyson);
const wait = ms => new Promise(ok => setTimeout(ok, ms));
basket.addEventListener('click', async () => {
  if (!tyson.hidden) return;
  ty.loading = 'eager';
  const pose = async n => { ty.src = `img/tyson_${n}.webp`; await ty.decode().catch(() => {}); tyson.dataset.pose = n; };
  for (const n of ['eat', 'sit']) new Image().src = `img/tyson_${n}.webp`;
  tyson.hidden = false;
  const r = tyson.getBoundingClientRect(), w = r.width, at = x => ({ transform: `translateX(${x}px)` });
  const run = async (from, to, ms, easing) => {
    const strides = ty.animate([{ transform: 'rotate(1.5deg)' }, { transform: 'translateY(-13px) rotate(-1.5deg)' }, { transform: 'rotate(1.5deg)' }], { duration: 330, iterations: Infinity });
    await tyson.animate([at(from), at(to)], { duration: ms, easing, fill: 'forwards' }).finished;
    strides.cancel();
  };
  const stand = x => { tyson.getAnimations().forEach(a => a.cancel()); tyson.style.transform = at(x).transform; };
  stand(innerWidth);
  if (!still) { await pose('run'); await run(innerWidth - r.left + 30, w * .3, 1700, 'cubic-bezier(.25,.5,.6,1)'); }
  await pose('eat'); stand(0); basket.style.visibility = 'hidden';
  if (!still) ty.animate([{ transform: 'none' }, { transform: 'translateY(3px) rotate(.5deg)' }], { duration: 300, iterations: 12, direction: 'alternate' });
  await wait(3600);
  await pose('sit'); stand(w * .56); basket.style.visibility = '';
  await wait(4000);
  if (!still) { await pose('run'); await run(w * .4, -r.left - w - 40, 3000, 'cubic-bezier(.4,0,.8,.8)'); }
  tyson.hidden = true; stand(0);
});

/* ------------------------------------------------ 3. the dumpster */
const bin = $('#dumpster'), found = $('#found'), wearing = $('#wearing'), holy = $('#holy');
const THOUGHTS = { 5: 'You’re wearing 5. People are starting to look.', 10: 'You’re wearing 10. The raccoons would like their stuff back.', 25: 'You’re wearing 25. You’re less of a bush and more of a location.', 50: 'You’re wearing 50. The county has given you a zip code.' };
let busy = false;
function roll() {
  let r = Math.random() * 100, rarity = 0;
  while (rarity < 3 && (r -= ODDS[rarity]) >= 0) rarity++;
  return pick(JUNK.filter(j => j[1] === rarity));
}
// Dillion is on it. He moves the third time, and not for you.
const loaf = $('.loaf', bin), stencil = $('.stencil');
let asked = 0;
bin.addEventListener('click', async () => {
  if (busy) return;
  if (asked < 2) {
    stencil.textContent = ['That’s Dillion.', 'He heard you.'][asked++];
    if (!still) bin.animate([{ transform: 'none' }, { transform: 'rotate(1.4deg)' }, { transform: 'rotate(-1.4deg)' }, { transform: 'none' }], 240);
    return;
  }
  busy = true; stencil.classList.add('gone');
  if (asked++ === 2) {
    if (!still) {
      loaf.src = 'img/dillion_sit.webp'; loaf.style.width = '33%';
      await wait(650);
      await loaf.animate([{ transform: 'none' }, { transform: 'translate(-60%,-34%) rotate(-10deg)', offset: .3 }, { transform: 'translate(-190%,150%) rotate(-24deg)', opacity: 1, offset: .9 }, { transform: 'translate(-215%,190%) rotate(-28deg)', opacity: 0 }], { duration: 900, easing: 'ease-in' }).finished;
    }
    loaf.remove();
  }
  const [kind, rarity, name, joke] = roll(), pic = new Image();
  pic.src = junkPic(kind);
  if (!still) {
    bin.animate(Array.from({ length: 9 }, (_, i) => ({ transform: i === 8 ? 'none' : `rotate(${i % 2 ? 3 : -3}deg) translateY(${i % 2 ? -5 : 0}px)` })), 430);
    await wait(430 + 170 + (rarity === 3 ? 500 : 0));
    bin.animate([{ transform: 'scale(.94,1.1)' }, { transform: 'scale(1.06,.95)' }, { transform: 'none' }], 300);
  }
  bin.classList.add('pop'); did.bin++;
  found.dataset.rarity = rarity;
  $('.pic img', found).src = pic.src; $('.what', found).textContent = name; $('.joke', found).textContent = joke; $('.rare', found).textContent = RARE[rarity];
  if (!still) $('.pic img', found).animate([{ transform: 'scale(.3) rotate(-20deg)' }, { transform: 'scale(1.15)' }, { transform: 'none' }], 320);
  if (rarity === 3) glory(pic.src);
  const c = middle(bin);
  flyToMe(pic.src, { x: c.x, y: c.y - 60 }, () => {
    wear(kind);
    wearing.textContent = THOUGHTS[did.junk] || `You’re wearing ${did.junk}.`;
  }, 110);
  await wait(still ? 250 : 620);
  bin.classList.remove('pop'); busy = false;
});
function glory(src) {
  $('img', holy).src = src; holy.hidden = false;
  const end = () => { holy.hidden = true; };
  if (still) return void setTimeout(end, 1500);
  $('i', holy).animate([{ transform: 'none' }, { transform: 'rotate(50deg)' }], 2600);
  $('img', holy).animate([{ transform: 'scale(0) rotate(-200deg)' }, { transform: 'scale(1.15)', offset: .22 }, { transform: 'none', offset: .3 }, { transform: 'none', offset: .85 }, { transform: 'scale(0)' }], 2600);
  $('b', holy).animate([{ opacity: 0, transform: 'scale(3)' }, { opacity: 0, transform: 'scale(3)', offset: .22 }, { opacity: 1, transform: 'none', offset: .32 }, { opacity: 1, offset: .9 }, { opacity: 0 }], 2600);
  holy.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .9 }, { opacity: 0 }], 2600).finished.finally(end);
}

/* ------------------------------------------------ 4. the lineup, and the one that moves when you aren't looking */
$$('.wall button').forEach(b => {
  b.setAttribute('aria-pressed', b.dataset.who === 'goose');
  b.addEventListener('click', () => {
    $$('.wall button').forEach(o => o.setAttribute('aria-pressed', o === b));
    $$('.charge').forEach(c => c.classList.toggle('on', c.id === 'c-' + b.dataset.who));
  });
});
const wolfAt = $('[data-who=wolf]'), wolf = $('img', wolfAt);
let onRidge = false, seen = 0, wx = 0, wstep = 0, back = false, caught = null;
/** It creeps along the lineup toward the others. Looked at (the pointer is close, or it was just pressed) it stops and whistles. */
function prowl(dt) {
  if (!onRidge) return false;
  seen = Math.max(0, seen - dt);
  const looked = seen > 0 || document.activeElement === wolfAt && wolfAt.matches(':focus-visible');
  if (looked !== caught) { caught = looked; wolf.src = looked ? 'img/wolf_howl.webp' : 'img/wolf.webp'; }
  if (!looked) {
    wstep += dt * 9; wx += dt * 34 * (back ? 1 : -1);
    if (wx < -wolfAt.parentElement.clientWidth * .34) back = true; else if (wx > 0) back = false;
    wolfAt.style.transform = `translate(${wx}px,${-Math.abs(Math.sin(wstep)) * 7}px) rotate(${Math.sin(wstep) * 3}deg)`;
  }
  return true;
}
addEventListener('pointermove', e => {
  if (!onRidge) return;
  const r = wolfAt.getBoundingClientRect();
  if (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < Math.max(r.width, r.height) * .62 + 30) seen = e.pointerType === 'mouse' ? 1.2 : 3;
}, { passive: true });
wolfAt.addEventListener('click', () => { seen = 3; });
if (!still) new IntersectionObserver(list => { onRidge = list.at(-1).isIntersecting; if (onRidge) run(prowl); }).observe($('.lineup'));

/* ------------------------------------------------ 5. what Deborah has on you */
function tellDeborah() {
  const about = {
    whack: did.whack && `Whacking deer during quiet hours (${did.whack} ${did.whack === 1 ? 'count' : 'counts'})`,
    junk: did.junk && `Wearing refuse in public view (${did.junk} ${did.junk === 1 ? 'piece' : 'pieces'})`,
    bin: did.bin && `Opening a dumpster without a permit${did.bin > 1 ? ` (${did.bin} times)` : ''}`,
    kevin: did.kevin && 'Encouraging Kevin', goat: did.goat && 'Being within earshot of a goat',
  };
  for (const [key, text] of Object.entries(about)) if (text) {
    const li = $(`[data-box=${key}]`);
    li.classList.add('yes'); $('span', li).textContent = text;
  }
}

/* ------------------------------------------------ 5. things you probably shouldn't do */
const tally = $('.tally');
$$('.todo button').forEach(b => b.addEventListener('click', () => {
  b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  const n = $$('.todo [aria-pressed=true]').length;
  tally.textContent = n === 0 ? 'Nothing? Deborah is pleased.' : n === 10 ? 'All ten. That’s 10 of 60. The other fifty are in the game.' : n === 1 ? '1 of 60. On a website. Bold.' : `${n} of 60. Self-reported.`;
}));

/* ------------------------------------------------ 6. four branches */
const BRANCH = [[-9, 24, 56, -16], [108, 28, 56, 14], [-5, 80, 52, -6], [106, 84, 52, 8]];
const taken = [null, null, null, null], pa = $('#branches');
$$('#shelf button').forEach(b => {
  b.setAttribute('aria-pressed', false);
  const tag = $('span', b), price = tag.textContent, name = $('b', b).textContent;
  const putBack = at => { taken[at].img.remove(); taken[at] = null; tag.textContent = price; b.setAttribute('aria-pressed', false); };
  b.addEventListener('click', () => {
    const at = taken.findIndex(t => t?.b === b);
    if (at >= 0) {
      putBack(at);
    } else {
      const free = taken.indexOf(null);
      if (free < 0) {
        pa.textContent = 'You have four branches. Put something back.';
        if (!still) pa.animate([{ translate: '0' }, { translate: '-9px' }, { translate: '9px' }, { translate: '-6px' }, { translate: '0' }], 300);
        return;
      }
      const [x, y, w, turn] = BRANCH[free], img = new Image(), src = `img/${b.dataset.w}.webp`;
      img.src = src; img.alt = ''; img.style.cssText = `left:${x}%;top:${y}%;width:${w}%;rotate:${turn}deg;visibility:hidden`;
      held.append(img); taken[free] = { b, img, src, name, putBack }; tag.textContent = 'On your bush'; b.setAttribute('aria-pressed', true);
      flyToMe(src, middle(b), () => { img.style.visibility = ''; });
      if (b.dataset.w === 'w_guinea_pig') launch(b);
    }
    const left = taken.filter(t => !t).length;
    pa.textContent = at >= 0 ? `The ${name.toLowerCase()} is back on the shelf. Nobody saw.` : left ? `${['', 'One branch', 'Two branches', 'Three branches'][left]} left.` : 'All four branches full. You look ridiculous.';
  });
});

// The guinea pig cannon is loaded the only way it can be.
function launch(from) {
  const c = middle(from), pig = new Image(), word = document.createElement('b');
  pig.src = 'img/w_guinea_pig.webp'; pig.alt = ''; pig.className = 'fly'; pig.width = 90;
  word.className = 'wheek'; word.textContent = 'WHEEK!'; word.setAttribute('aria-hidden', true);
  document.body.append(pig, word);
  const floor = innerHeight - 50, at = (x, y, r) => ({ transform: `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${r}deg)` });
  const done = () => { pig.remove(); word.remove(); };
  if (still) return void setTimeout(done, 900);
  word.animate([{ transform: `translate(${c.x}px,${c.y - 120}px) translate(-50%,-50%) scale(.3)` }, { transform: `translate(${c.x}px,${c.y - 150}px) translate(-50%,-50%) scale(1.2) rotate(-6deg)`, offset: .25 }, { transform: `translate(${c.x}px,${c.y - 170}px) translate(-50%,-50%) rotate(-6deg)`, opacity: 1, offset: .8 }, { transform: `translate(${c.x}px,${c.y - 180}px) translate(-50%,-50%)`, opacity: 0 }], 1100);
  const x = [c.x, c.x - innerWidth * .25, c.x - innerWidth * .45, c.x - innerWidth * .58, c.x - innerWidth * .7, -200];
  pig.animate([at(x[0], c.y, 0), { ...at(x[1], c.y - 260, -300), easing: 'ease-in' }, { ...at(x[2], floor, -640), easing: 'ease-out' }, { ...at(x[3], floor - 120, -820), easing: 'ease-in' }, { ...at(x[4], floor, -1000), easing: 'ease-out' }, at(x[5], floor - 50, -1240)], { duration: 1900 }).finished.finally(done);
}

// Dillion pushes one of them off the shelf. Slowly. He looks at you the whole time.
const dillion = $('#dillion'), cat = $('img', dillion);
let pushing = false;
dillion.addEventListener('click', async () => {
  const t = pick(taken.filter(Boolean));
  if (pushing) return;
  if (!t) { pa.textContent = 'Dillion would push something of yours off the shelf, but you don’t own anything.'; return; }
  pushing = true;
  t.putBack(taken.indexOf(t));
  if (!still) {
    const img = new Image(); img.src = t.src; img.alt = ''; dillion.parentElement.append(img);
    await img.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.1)' }, { transform: 'none' }], 300).finished;
    await wait(700);
    cat.src = 'img/dillion_push.webp'; cat.className = 'push';
    await img.animate([{ transform: 'none' }, { transform: 'translateX(22%)', offset: .4 }, { transform: 'translateX(22%)', offset: .55 }, { transform: 'translateX(75%) rotate(14deg)' }], { duration: 2800, fill: 'forwards' }).finished;
    img.animate([{ transform: 'translateX(75%) rotate(14deg)' }, { transform: `translate(130%,${innerHeight}px) rotate(260deg)` }], { duration: 900, easing: 'ease-in', fill: 'forwards' }).finished.finally(() => img.remove());
    await wait(900);
    cat.src = 'img/dillion_sit.webp'; cat.className = '';
  }
  pa.textContent = `Dillion pushed your ${t.name.toLowerCase()} off the shelf. He looked right at you.`;
  pushing = false;
});

/* ------------------------------------------------ 7. goats. They really bleat. */
$$('[data-goat]').forEach(b => {
  let sound;
  b.addEventListener('click', () => {
    sound ??= new Audio(`audio/goat${b.dataset.goat}.mp3`);
    sound.currentTime = 0; sound.play().catch(() => {});
    did.goat++; tellDeborah();
    const maa = document.createElement('i'); maa.className = 'maa'; maa.textContent = pick(['MAAAA!', 'BLEH-EH-EH!', 'MEHHH!']); maa.setAttribute('aria-hidden', true); b.append(maa);
    maa.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1.15) rotate(-5deg)', offset: .2 }, { transform: 'rotate(-5deg)', opacity: 1, offset: .75 }, { opacity: 0 }], 1100).finished.finally(() => maa.remove());
    if (!still) $('img', b).animate([{ transform: 'none' }, { transform: 'scale(1.06,.9)' }, { transform: 'translateY(-34px) rotate(-5deg)' }, { transform: 'scale(1.04,.94)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
  });
});
// and two dogs: Ava goes and gets an acorn, Baxter wags or wakes up
$('[data-dog=ava]').addEventListener('click', async e => {
  const img = $('img', e.currentTarget);
  if (still || img.getAnimations().length) return;
  img.src = 'img/ava_trot.webp';
  const trot = (from, to, dir) => img.animate(Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${from + (to - from) * i / 8}px,${i % 2 ? -8 : 0}px) scaleX(${dir})` })), 700).finished;
  await trot(0, -70, 1); await trot(-70, 0, -1);
  img.src = 'img/ava_sit.webp';
  img.animate([{ transform: 'scale(1.04,.92)' }, { transform: 'scale(.97,1.05)' }, { transform: 'none' }], 300);
});
const baxter = $('[data-dog=baxter]'), bax = $('img', baxter);
let nap = 0;
const asleep = on => { bax.src = `img/baxter_${on ? 'asleep' : 'run'}.webp`; baxter.dataset.nap = on ? 1 : ''; };
if (Math.random() < .5) asleep(true);
baxter.addEventListener('click', () => {
  const woke = baxter.dataset.nap; asleep(false);
  clearTimeout(nap); nap = setTimeout(asleep, 8000, true);
  if (!still) bax.animate(woke ? [{ transform: 'none' }, { transform: 'translateY(-30px) rotate(-4deg)' }, { transform: 'none' }] : Array.from({ length: 9 }, (_, i) => ({ transform: i === 8 ? 'none' : `rotate(${i % 2 ? 4 : -4}deg)` })), woke ? 380 : 620);
});
// the fair's lights, along the wire drawn in the page
const wire = $('.lights path');
for (let i = 1; i < 34; i++) {
  const p = wire.getPointAtLength(wire.getTotalLength() * i / 34), c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  for (const [k, v] of Object.entries({ cx: p.x, cy: p.y + 8, r: 8, fill: ['#FFD23E', '#EE5A24', '#FFF3DC', '#5FB0E8'][i % 4], stroke: '#2B160A', 'stroke-width': 3 })) c.setAttribute(k, v);
  wire.parentNode.append(c);
}

/* ------------------------------------------------ Kevin: after a few still seconds, at most three times */
const kevin = $('#kevin'), kSay = $('.say', kevin);
const LINES = ['I kept your leaf. I named it Leaf.', 'It brings out my eyes.', 'I know where you photosynthesize.', 'I told my mom about you.', 'Long time no prune.', 'Do you water yourself, or...?', 'I put you on my resume.', 'It’s not you. It’s shrub.', 'Finders keepers. Ask my lawyer.', 'I’d turn over a new leaf, but I like yours.', 'Nice foliage. Would be a shame.'];
let visits = 0, idle = 0, leave = 0, hush = false;
function stayed() { clearTimeout(idle); if (visits < 3 && kevin.hidden) idle = setTimeout(peek, visits ? 14000 : 7000); }
function peek() {
  if (document.hidden || hush || !tyson.hidden) return;
  visits++; kSay.textContent = ''; kevin.hidden = false; kevin.offsetWidth; kevin.classList.add('in-view');
  leave = setTimeout(goHome, 9000);
}
function goHome() { kevin.classList.remove('in-view'); setTimeout(() => { kevin.hidden = true; stayed(); }, 600); }
kevin.addEventListener('click', () => {
  if (kSay.textContent) return;
  did.kevin++; tellDeborah(); kSay.textContent = LINES.splice(Math.random() * LINES.length | 0, 1)[0];
  clearTimeout(leave); leave = setTimeout(goHome, 2800);
});

// not at the end of the page
new IntersectionObserver(list => { hush = list.at(-1).isIntersecting; if (hush) { floating = false; if (!kevin.hidden) goHome(); } showMap(); }).observe($('.for'));

/* ------------------------------------------------ the crayon map: where you have been is drawn in */
const map = $('#map'), bigmap = $('#bigmap');
// id, name, the dot, its color, where its name goes and which way it reads
const PLACES = [['meadow', 'The Meadow', 58, 140, '#8CB84C', 58, 164, 'middle'], ['cornfield', 'The Cornfield', 86, 116, '#D7A84F', 74, 121, 'end'], ['swamp', 'The Swamp', 50, 82, '#6B5A24', 50, 106, 'middle'], ['ridge', 'Snowy Ridge', 84, 46, '#E4F1F8', 84, 30, 'middle'],
  ['suburbs', 'The Suburbs', 128, 66, '#5E8A2E', 139, 70, 'start'], ['megamart', 'The Mega-Mart', 150, 106, '#8A8A8E', 150, 130, 'middle'], ['fair', 'The County Fair', 112, 150, '#9C7A52', 116, 172, 'middle'], ['moon', 'The Moon', 162, 48, '#C9C4BE', 150, 52, 'end']];
const NS = 'http://www.w3.org/2000/svg';
function drawMap(svg, big) {
  const pts = PLACES.slice(0, 7).map(p => p[2] + ' ' + p[3]).join(' L');
  svg.innerHTML = `<circle class="paper" cx="100" cy="100" r="94"/><path class="trail-line" d="M${pts}"/><path class="bus-line" d="M112 150 Q186 130 162 48"/>` +
    PLACES.map(([id, name, x, y, c, tx, ty, anchor]) => (big ? `<a href="#${id}">` : '') + `<g class="spot" data-at="${id}"><circle cx="${x}" cy="${y}" r="${big ? 7 : 8}" fill="${c}"/><text x="${tx}" y="${ty}" text-anchor="${anchor}">${name}</text></g>` + (big ? '</a>' : '')).join('') +
    `<path class="me-leaf" d="M-9 7C-10-5-2-13 12-12c1 12-7 19-21 19Z" fill="#6DB33A" stroke="#2B160A" stroke-width="2.5"/>`;
}
drawMap($('svg', map)); drawMap($('svg', bigmap), true);
const placeEls = PLACES.map(p => document.getElementById(p[0])), been = new Set(['meadow']);
let onTop = true;
function whereAmI() {
  const y = scrollY + innerHeight * .5;
  let i = 0; while (i < placeEls.length - 1 && placeEls[i + 1].offsetTop <= y) i++;
  const a = placeEls[i], b = placeEls[i + 1], f = b ? Math.min(1, (y - a.offsetTop) / (b.offsetTop - a.offsetTop)) : 0;
  been.add(PLACES[i][0]);
  const [x0, y0] = [PLACES[i][2], PLACES[i][3]], [x1, y1] = b && i < 6 ? [PLACES[i + 1][2], PLACES[i + 1][3]] : [x0, y0];
  for (const svg of [$('svg', map), $('svg', bigmap)]) {
    $('.me-leaf', svg).setAttribute('transform', `translate(${x0 + (x1 - x0) * f} ${y0 + (y1 - y0) * f - 14}) rotate(${-20 + f * 40})`);
    $$('.spot', svg).forEach(s => s.classList.toggle('seen', been.has(s.dataset.at)));
  }
}
map.hidden = false;
const showMap = () => map.classList.toggle('on', !onTop && !hush);
new IntersectionObserver(list => { onTop = list.at(-1).isIntersecting; showMap(); }, { rootMargin: '0px 0px -40% 0px' }).observe(meadow);
addEventListener('scroll', whereAmI, { passive: true }); whereAmI();
map.addEventListener('click', () => { whereAmI(); bigmap.showModal(); });
bigmap.addEventListener('click', e => { if (e.target === bigmap) bigmap.close(); const a = e.target.closest('a'); if (a) bigmap.close(); });

/* ------------------------------------------------ the TVs: YouTube only once you press play */
$$('.play[data-yt]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0`;
  f.title = a.dataset.title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
  a.replaceWith(f); f.focus();
}));

/* ------------------------------------------------ postcards: big when pressed */
const box = $('#lightbox'), shots = $$('#postcards a[data-cap]');
let shown = 0;
function showShot(i) {
  shown = (i + shots.length) % shots.length;
  const a = shots[shown];
  $('img', box).src = a.getAttribute('href'); $('img', box).alt = $('img', a).alt; $('.cap', box).textContent = a.dataset.cap;
}
shots.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); showShot(i); box.showModal(); }));
$$('[data-go]', box).forEach(b => b.addEventListener('click', () => showShot(shown + +b.dataset.go)));
box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') showShot(shown + 1); if (e.key === 'ArrowLeft') showShot(shown - 1); });
box.addEventListener('click', e => { if (e.target === box) box.close(); });

/* ------------------------------------------------ go */
small.addEventListener('change', strip); strip(); walk(0);
measure();
for (const img of $$('.herd img')) { img.removeAttribute('style'); const d = { img }; enter(d, true); deer.push(d); place(d); img.onload = () => d.state === 'run' && place(d); }
new IntersectionObserver(list => { onMeadow = list.at(-1).isIntersecting; if (onMeadow) run(graze); }).observe(meadow);
run(graze);
addEventListener('load', () => KINDS.forEach(k => { for (const n of [k[0], k[1]]) new Image().src = `img/${n}.webp`; }));
stayed();
