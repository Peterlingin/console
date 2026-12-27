const cv = document.getElementById('field'), g = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const COLORS = ['#e63946', '#ffbe0b', '#3a86ff', '#8338ec', '#fb5607', '#f1faee'];
let W, H, top0, score = 0, running = false, time = 60, breach = 0, ammo = 10, combo = 0, comboT = 0, best = 0, shake = 0, held = null, last = 0, cool = 0, muted = false, audio, lastThud = 0;
let cars = [], bits = [], hackers = [], cows = [];

function resize() {
  const d = devicePixelRatio || 1;
  W = innerWidth; H = innerHeight; top0 = H * 0.34;
  cv.width = W * d; cv.height = H * d;
  g.setTransform(d, 0, 0, d, 0, 0);
  for (const a of [...hackers, ...cows]) { a.x = Math.min(a.x, W - 30); a.y = Math.max(top0, Math.min(a.y, H - floor0())); }
}
try { best = +localStorage.getItem('hackerHuntBest') || 0; } catch {}
const $ = id => document.getElementById(id);
// bonus: flatten GOAL hackers within WINDOW seconds to add EXTRA seconds, up to MAX_BONUSES per round
const GOAL = 15, WINDOW = 20, EXTRA = 20, MAX_BONUSES = 3;
let kills = [], elapsed = 0, bonuses = 0;
const TYPES = {
  normal: { hp: 1, pts: 1, speed: 1, size: 1, hood: '#222b3a' },
  fast:   { hp: 1, pts: 2, speed: 3, size: .85, hood: '#b3243b' },
  big:    { hp: 2, pts: 3, speed: .6, size: 1.5, hood: '#4b2a7a' },
  gold:   { hp: 1, pts: 10, speed: 3.5, size: 1, hood: '#e0a100' }
};
function hacker() {
  const r = Math.random(), type = r < .05 ? 'gold' : r < .2 ? 'big' : r < .4 ? 'fast' : 'normal';
  const t = TYPES[type], s = spot();
  return { ...s, ...t, type, vx: s.vx * t.speed, vy: s.vy * t.speed, ttl: type === 'gold' ? 5 : Infinity, wait: 0 };
}
const spot = () => ({ x: rnd(30, W - 30), y: rnd(top0, H - floor0()), vx: rnd(-30, 30), vy: rnd(-15, 15), hop: 0 });
const floor0 = () => innerWidth < 700 ? 150 : 90;
const depth = y => 0.6 + 0.7 * (y - top0) / (H - top0);

function box(x, y, w, h, c, r = 3) {
  g.fillStyle = c; g.beginPath();
  g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
  g.fill();
}
function dot(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }

function drawHacker(h) {
  box(-11, -26, 22, 26, h.hood, 7);   // hoodie
  dot(0, -31, 12, h.hood);            // hood
  dot(0, -29, 7, '#111');
  box(-5, -31, 3, 2, '#3dff7a'); box(2, -31, 3, 2, '#3dff7a');
  box(-10, -14, 20, 11, '#aab4c2');      // laptop
  dot(0, -9, 2, '#3dff7a');
}
function drawCow() {
  for (const x of [-16, -7, 6, 13]) box(x, -10, 4, 10, '#333', 1);
  box(-20, -30, 38, 22, '#fff', 9);
  dot(-8, -22, 6, '#222'); dot(8, -16, 4, '#222');
  box(12, -40, 17, 18, '#fff', 6);
  box(15, -29, 14, 8, '#ffaeb9', 4);
  dot(18, -35, 1.5, '#000'); dot(25, -35, 1.5, '#000');
}
function drawCar(c) {
  box(-18, -32, 36, 16, c, 7);
  box(-12, -29, 24, 10, '#bde0fe');
  box(-28, -20, 56, 17, c, 7);
  dot(-17, -3, 8, '#17263b'); dot(17, -3, 8, '#17263b');
  dot(-17, -3, 3, '#ccc'); dot(17, -3, 3, '#ccc');
}

function thud() {
  if (muted || !audio || audio.state !== 'running') return;
  const t = audio.currentTime;
  if (t - lastThud < 0.06) return;
  lastThud = t;
  // crash: a short burst of noise plus a falling tone that small speakers can play
  const buf = audio.createBuffer(1, audio.sampleRate * 0.25, audio.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const n = audio.createBufferSource(), nv = audio.createGain();
  n.buffer = buf; nv.gain.value = 0.35;
  n.connect(nv).connect(audio.destination); n.start(t);
  const o = audio.createOscillator(), v = audio.createGain();
  o.type = 'square';
  o.frequency.setValueAtTime(rnd(220, 320), t);
  o.frequency.exponentialRampToValueAtTime(70, t + 0.2);
  v.gain.setValueAtTime(0.2, t);
  v.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  o.connect(v).connect(audio.destination);
  o.start(t); o.stop(t + 0.22);
}

function drop(x, y) {
  if (!running || ammo < 1) return;
  ammo--;
  y = Math.max(top0, Math.min(y, H - floor0()));
  cars.push({ x: x + rnd(-12, 12), y: y + rnd(-8, 8), z: y + 80, vz: 0, a: rnd(-.6, .6), va: rnd(-3, 3),
    c: COLORS[Math.random() * COLORS.length | 0], bounced: false, life: 1.5 });
}
const say = (x, y, t) => bits.push({ x, y, vx: 0, vy: -40, t, life: 1.3, word: true });

function impact(car) {
  thud();
  if (!calm) shake = 6;
  const reach = 40 * depth(car.y);
  hackers.forEach((h, i) => {
    if (h.wait > 0 || Math.hypot(h.x - car.x, (h.y - car.y) * 1.6) > reach * h.size) return;
    if (--h.hp > 0) return say(h.x, h.y - 60, 'ONE MORE!');
    combo++; comboT = 1.5;
    kills.push(elapsed);
    kills = kills.filter(k => elapsed - k <= WINDOW);
    if (kills.length >= GOAL && bonuses < MAX_BONUSES) {
      bonuses++; time += EXTRA; kills = [];
      bits.push({ x: W / 2, y: H / 2, vx: 0, vy: -20, t: `+${EXTRA} seconds!`, life: 2, word: true, big: true });
    }
    const mult = Math.min(5, 1 + Math.floor(combo / 3)), pts = h.pts * mult;
    score += pts;
    breach = Math.max(0, breach - 3);
    for (let n = 0; n < 16; n++) bits.push({ x: h.x, y: h.y - 20, vx: rnd(-150, 150), vy: rnd(-260, -40),
      t: Math.random() < .5 ? '0' : '1', life: 1 });
    say(h.x, h.y - 40, '+' + pts + (mult > 1 ? ' x' + mult : ''));
    hackers[i] = { ...hacker(), wait: rnd(.3, 1.2) };
  });
}

function start() {
  kills = []; elapsed = 0; bonuses = 0; score = 0; time = 60; breach = 0; ammo = 10; combo = 0; comboT = 0;
  cars = []; bits = []; hackers = Array.from({ length: 9 }, hacker);
  running = true; $('panel').hidden = true;
}
function end(reason) {
  running = false; held = null;
  const record = score > best;
  if (record) { best = score; try { localStorage.setItem('hackerHuntBest', best); } catch {} }
  $('title').textContent = reason;
  $('result').textContent = `You scored ${score}. ` + (record ? 'New best!' : `Best: ${best}.`);
  $('play').textContent = 'Hunt again';
  $('panel').hidden = false;
}
function hud() {
  $('score').textContent = score; $('best').textContent = best;
  $('time').textContent = Math.ceil(time); $('ammo').textContent = Math.floor(ammo);
  $('breach').value = breach;
  $('bonus').textContent = bonuses < MAX_BONUSES ? `${kills.length}/${GOAL}` : 'MAX';
}

function step(now) {
  const dt = Math.min((now - last) / 1000 || 0, .033); last = now;
  cool -= dt;
  if (held && cool <= 0) { drop(held.x, held.y); cool = .18; }

  if (running) {
    time -= dt; elapsed += dt; kills = kills.filter(k => elapsed - k <= WINDOW); comboT -= dt; if (comboT <= 0) combo = 0;
    ammo = Math.min(10, ammo + 2 * dt);
    hackers.forEach((h, i) => {
      if (h.wait > 0) return;
      breach += .25 * dt;
      if ((h.ttl -= dt) <= 0) hackers[i] = { ...hacker(), wait: 1 };
      // fast and golden hackers run from falling cars
      if (h.speed > 1) for (const c of cars) if (c.z > 0 && Math.hypot(h.x - c.x, h.y - c.y) < 60) {
        h.x += (Math.sign(h.x - c.x) || 1) * 70 * dt;
        h.x = Math.max(30, Math.min(W - 30, h.x));
      }
    });
    if (breach >= 100) end('Data breach!');
    else if (time <= 0) { time = 0; end('Time is up'); }
  }
  for (const a of [...hackers, ...cows]) {
    if (a.wait > 0) { a.wait -= dt; continue; }
    a.x += a.vx * dt; a.y += a.vy * dt;
    if (a.x < 30 || a.x > W - 30) a.vx = a.x < 30 ? Math.abs(a.vx) : -Math.abs(a.vx);
    if (a.y < top0 || a.y > H - floor0()) a.vy = a.y < top0 ? Math.abs(a.vy) : -Math.abs(a.vy);
    a.hop = Math.max(0, a.hop - dt);
  }
  // cows dodge every falling car
  for (const w of cows) for (const c of cars) {
    const dx = w.x - c.x, dy = w.y - c.y;
    if (c.z > 0 && Math.hypot(dx, dy) < 75) {
      w.x = Math.max(30, Math.min(W - 30, w.x + (Math.sign(dx) || 1) * 260 * dt));
      w.y = Math.max(top0, Math.min(H - floor0(), w.y + (Math.sign(dy) || 1) * 120 * dt));
      w.hop = .3;
    }
  }
  for (const c of cars) {
    if (c.z > 0 || c.vz > 0) {
      c.vz -= 2200 * dt; c.z += c.vz * dt; c.a += c.va * dt;
      if (c.z <= 0) {
        c.z = 0;
        if (!c.bounced) { impact(c); c.bounced = true; c.vz = 300; }
        else { c.vz = 0; c.va = 0; }
      }
    } else c.life -= dt;
  }
  cars = cars.filter(c => c.life > 0);
  for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; if (!b.word) b.vy += 600 * dt; b.life -= dt; }
  bits = bits.filter(b => b.life > 0);
  hud();
  draw();
  requestAnimationFrame(step);
}

function draw() {
  g.save();
  g.fillStyle = '#8fd0f4'; g.fillRect(0, 0, W, H);
  if (shake > .3) { g.translate(rnd(-shake, shake), rnd(-shake, shake)); shake *= .85; }
  dot(W * .2, top0 + 130, 180, '#79b94b'); dot(W * .75, top0 + 190, 260, '#86c655');
  g.fillStyle = '#6cae43'; g.fillRect(-10, top0 - 25, W + 20, H);
  const all = [
    ...hackers.filter(h => !(h.wait > 0)).map(o => ({ o, draw: drawHacker })),
    ...cows.map(o => ({ o, draw: drawCow })),
    ...cars.map(o => ({ o, draw: () => drawCar(o.c) }))
  ].sort((a, b) => a.o.y - b.o.y);
  for (const { o, draw } of all) {
    const s = depth(o.y) * (o.size || 1);
    g.fillStyle = '#0003'; g.beginPath(); g.ellipse(o.x, o.y, 24 * s, 7 * s, 0, 0, 7); g.fill();
    g.save();
    g.globalAlpha = o.life === undefined ? 1 : Math.min(1, o.life);
    g.translate(o.x, o.y - (o.z || 0) - (o.hop ? Math.sin(o.hop / .3 * Math.PI) * 30 : 0));
    g.scale(s, s);
    if (o.a) g.rotate(o.z > 0 ? o.a : o.a * .2);
    draw(o);
    g.restore();
  }
  g.textAlign = 'center';
  for (const b of bits) {
    g.font = `bold ${b.big ? 40 : b.word ? 22 : 16}px monospace`;
    g.lineWidth = 3; g.strokeStyle = '#111'; g.strokeText(b.t, b.x, b.y);
    g.fillStyle = '#3dff7a'; g.fillText(b.t, b.x, b.y);
  }
  g.restore();
}

const wake = () => { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); };
cv.addEventListener('pointerdown', e => { wake(); cv.setPointerCapture(e.pointerId); held = { x: e.clientX, y: e.clientY }; });
cv.addEventListener('pointermove', e => { if (held) held = { x: e.clientX, y: e.clientY }; });
for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, () => held = null);
addEventListener('keydown', e => {
  if (e.code !== 'Space' || e.target.tagName === 'BUTTON') return;
  e.preventDefault(); wake();
  const live = hackers.filter(h => !(h.wait > 0)), h = live[Math.random() * live.length | 0];
  if (h) drop(h.x, h.y);
});
document.getElementById('sound').onclick = e => { muted = !muted; e.target.textContent = muted ? 'Sound off' : 'Sound on'; };
for (const ev of ['pointerup', 'touchend', 'click']) addEventListener(ev, wake);
addEventListener('resize', resize);
resize();
$('play').onclick = start;
hackers = Array.from({ length: 9 }, hacker);
cows = Array.from({ length: 5 }, spot);
requestAnimationFrame(step);
