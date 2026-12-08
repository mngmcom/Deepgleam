#!/usr/bin/env node
// Prüft, ob in jedem Level alle Goldnuggets, Edelsteine, Items, Checkpoints
// und das Ziel (Ausgang oder Schatztruhe) vom Start aus erreichbar sind.
//
// Aufruf:  node tools/reach.js [Levelnummern] [-v] [level.js]
//   node tools/reach.js        alle Level prüfen
//   node tools/reach.js 3 4    nur Level 3 und 4 prüfen (schneller)
//   -v  zeigt eine Karte, auf der unerreichbare Dinge mit ! markiert sind
//
// Vorgehen: Von jeder erreichbaren Standposition aus werden viele Eingabefolgen
// (laufen, Anlauf, Sprünge mit unterschiedlich langem Halten, Richtungswechsel in
// der Luft, durch Planken fallen) mit genau der Physik aus game.js simuliert.
// Wo die Figur landet, ist eine neue Standposition. Alles, was die Figur dabei
// berührt, gilt als erreichbar. Monster werden ignoriert, Stacheln und Lava
// zählen als tödlich, Bröckelplatten als stabil. Die Physik-Konstanten werden aus
// game.js gelesen, die Bewegung in step() muss aber von Hand zu updatePlayer() passen.
//
// Rückgabe: Exit-Code 1, wenn in einem Level etwas nicht erreichbar ist.
// Die Konstanten unten müssen zu game.js passen.

'use strict';
const fs = require('fs');
const path = require('path');

// Physik-Konstanten direkt aus game.js lesen, damit die Prüfung immer zum Spiel passt
const GAME = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const num = (re, name) => {
  const m = GAME.match(re);
  if (!m) throw new Error(`${name} nicht in game.js gefunden`);
  return Number(m[1]);
};
const konst = (name) => num(new RegExp(`\\b${name} = ([\\d.]+)`), name);
const TS = konst('TS'), STEP = 1 / 60;
const GRAV = konst('GRAV'), JUMP_V = konst('JUMP_V'), RUN = konst('RUN'), MAX_FALL = konst('MAX_FALL');
const PW = num(/P = \{[^}]*\bw: (\d+)/, 'Spielerbreite'), PH = num(/P = \{[^}]*\bh: (\d+)/, 'Spielerhöhe');

const loadLevels = (file) => new Function(fs.readFileSync(file, 'utf8') + '\n;return LEVELS;')();

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

// Level genau wie loadLevel() in game.js zusammensetzen
function build(level) {
  const chunks = level.chunks;
  let depth = 0;
  const offs = chunks.map((c) => (depth += c.down || 0));
  const ROWS = Math.max(...chunks.map((c) => c.length)) + depth;
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    let s = '';
    chunks.forEach((chunk, i) => {
      const w = Math.max(...chunk.map((l) => l.length));
      let line = chunk[clamp(r - offs[i], 0, chunk.length - 1)] || '.';
      while (line.length < w) line += line[line.length - 1];
      s += line;
    });
    rows.push(s);
  }
  const grid = rows.map((l) => l.split(''));
  const COLS = rows[0].length;
  const items = [];
  let start = null;
  const BOX = {
    o: [5, 8, 6, 5, 'Gold'], '*': [4, 6, 7, 6, 'Edelstein'], S: [4, 4, 8, 9, 'Schild'],
    D: [3, 4, 9, 9, 'Doppelgold'], H: [3, 4, 9, 9, 'Extra-Leben'], C: [4, 0, 8, 16, 'Checkpoint'],
    T: [0, 4, 16, 12, 'Schatztruhe'], E: [4, 0, 8, 16, 'Ausgang'],
  };
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      const ch = grid[y][x];
      if ('PsbovC*TfEKGLxmSDH'.includes(ch)) grid[y][x] = ch === 'L' ? '~' : '.';
      if (ch === 'P') start = { x: x * TS + 4, y: y * TS + TS - 15 };
      if (BOX[ch]) {
        const [ox, oy, w, h, name] = BOX[ch];
        items.push({ ch, name, tx: x, ty: y, x: x * TS + ox, y: y * TS + oy, w, h });
      }
    }
  return { grid, rows, ROWS, COLS, items, start };
}

function makeSim(L) {
  const { grid, ROWS, COLS } = L;
  const LH = ROWS * TS;
  const tile = (tx, ty) => (tx < 0 || tx >= COLS || ty < 0 ? '#' : ty >= ROWS ? '.' : grid[ty][tx]);
  const isSolid = (c) => c === '#' || c === 'B';
  const isPlatform = (c) => c === '=' || c === '%';

  // Ein Bild (1/60 s) wie updatePlayer() in game.js. Rückgabe false = tot.
  function step(P, dir, jumpPressed, jumpHeld, down) {
    const acc = P.onGround ? 12 : 7;
    P.vx += (dir * RUN - P.vx) * Math.min(1, acc * STEP);
    if (!dir && Math.abs(P.vx) < 1) P.vx = 0;
    if (jumpPressed) P.jumpBuf = 0.13; else P.jumpBuf -= STEP;
    P.coyote = P.onGround ? 0.1 : P.coyote - STEP;
    if (P.dropT > 0) P.dropT -= STEP;
    if (P.onGround && P.onPlatform && down) { P.dropT = 0.2; P.onGround = false; P.coyote = 0; }
    if (P.jumpBuf > 0 && P.coyote > 0) { P.vy = -JUMP_V; P.jumpBuf = 0; P.coyote = 0; P.onGround = false; }
    let g = GRAV;
    if (P.vy < 0 && !jumpHeld) g *= 2.2;
    P.vy = Math.min(P.vy + g * STEP, MAX_FALL);

    // moveX
    P.x += P.vx * STEP;
    let y0 = Math.floor(P.y / TS), y1 = Math.floor((P.y + PH - 0.01) / TS);
    if (P.vx > 0) {
      const tx = Math.floor((P.x + PW) / TS);
      for (let ty = y0; ty <= y1; ty++) if (isSolid(tile(tx, ty))) { P.x = tx * TS - PW; P.vx = 0; break; }
    } else if (P.vx < 0) {
      const tx = Math.floor(P.x / TS);
      for (let ty = y0; ty <= y1; ty++) if (isSolid(tile(tx, ty))) { P.x = (tx + 1) * TS; P.vx = 0; break; }
    }
    // moveY
    const prevBottom = P.y + PH;
    P.y += P.vy * STEP;
    P.onGround = false; P.onPlatform = false;
    const x0 = Math.floor(P.x / TS), x1 = Math.floor((P.x + PW - 0.01) / TS);
    if (P.vy > 0) {
      const ty = Math.floor((P.y + PH) / TS);
      let landed = false, solidHit = false;
      for (let tx = x0; tx <= x1; tx++) {
        const c = tile(tx, ty);
        if (isSolid(c)) { landed = true; solidHit = true; }
        else if (isPlatform(c) && prevBottom <= ty * TS + 0.5 && P.dropT <= 0) landed = true;
      }
      if (landed) { P.y = ty * TS - PH; P.vy = 0; P.onGround = true; P.onPlatform = !solidHit; }
    } else if (P.vy < 0) {
      const ty = Math.floor(P.y / TS);
      for (let tx = x0; tx <= x1; tx++) if (isSolid(tile(tx, ty))) { P.y = (ty + 1) * TS; P.vy = 0; break; }
    }
    // Stacheln und Lava
    y0 = Math.floor(P.y / TS); y1 = Math.floor((P.y + PH) / TS);
    const x2 = Math.floor((P.x + PW) / TS);
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x2; tx++) {
        const c = tile(tx, ty);
        if (c === '^' && overlap({ x: P.x, y: P.y, w: PW, h: PH }, { x: tx * TS + 1, y: ty * TS + 9, w: 14, h: 7 })) return false;
        if (c === '~' && P.y + PH > ty * TS + 7) return false;
      }
    return P.y <= LH + 24;
  }
  return step;
}

// Eingabefolgen: [Richtung, Anlauf-Bilder, Halten des Sprungs (Bilder), Richtung nach k Bildern loslassen, Verzögerung der Richtung]
const PROGRAMS = [];
for (const dir of [-1, 1]) {
  PROGRAMS.push({ dir, walk: 6 });
  PROGRAMS.push({ dir, walk: 14 });
}
PROGRAMS.push({ dir: 0, drop: true });
for (const dir of [-1, 0, 1])
  for (const runup of dir ? [0, 30] : [0])
    for (const hold of [1, 6, 12, 40])
      for (const release of dir ? [999, 8, 18] : [999])
        for (const delay of dir && !runup ? [0, 12] : [0])
          PROGRAMS.push({ dir, runup, hold, release, delay });
// Kantensprung: mit voller Geschwindigkeit laufen und im letzten Moment vor
// Stacheln, Lava oder einer Kante abspringen
for (const dir of [-1, 1])
  for (const look of [2, 5])
    for (const hold of [12, 40])
      for (const release of [999, 18])
        PROGRAMS.push({ dir, edge: look, hold, release, delay: 0 });

function analyse(level) {
  const L = build(level);
  const step = makeSim(L);
  const reached = new Set();
  const seen = new Set();
  const key = (x, y) => Math.round(x / 3) + ',' + Math.round(y);
  const touch = (P) => {
    const box = { x: P.x, y: P.y, w: PW, h: PH };
    for (let i = 0; i < L.items.length; i++) if (!reached.has(i) && overlap(box, L.items[i])) reached.add(i);
  };

  // Startposition auf den Boden setzen
  const P0 = { x: L.start.x, y: L.start.y, vx: 0, vy: 0, onGround: false, onPlatform: false, coyote: 0, jumpBuf: 0, dropT: 0 };
  for (let i = 0; i < 120 && !P0.onGround; i++) step(P0, 0, false, false, false);
  const queue = [P0];
  seen.add(key(P0.x, P0.y));
  touch(P0);

  while (queue.length) {
    const S = queue.shift();
    for (const pr of PROGRAMS) {
      if (pr.drop && !S.onPlatform) continue;
      const P = { ...S, vx: 0, vy: 0, coyote: 0, jumpBuf: 0, dropT: 0 };
      let alive = true, f = 0;
      const total = (pr.walk || 0) + (pr.runup || 0) + (pr.edge ? 120 : 0) + 150;
      let jumpedAt = pr.edge ? Infinity : (pr.walk || pr.drop) ? -1 : (pr.runup || 0);
      for (; f < total; f++) {
        let dir = 0, jp = false, jh = false, down = false;
        if (pr.walk) dir = f < pr.walk ? pr.dir : 0;
        else if (pr.drop) down = f < 2;
        else {
          if (jumpedAt === Infinity) {
            // Absprung, wenn in den nächsten pr.edge Bildern Gefahr oder eine Kante droht
            const Q = { ...P };
            let danger = f >= 120;
            for (let k = 0; k < pr.edge && !danger; k++) danger = !step(Q, pr.dir, false, false, false) || !Q.onGround;
            if (danger) jumpedAt = f;
          }
          const t = f - jumpedAt; // Bilder seit dem Absprung
          if (t < 0) dir = pr.dir;
          else {
            dir = t >= pr.delay && t < pr.release ? pr.dir : 0;
            jp = t === 0;
            jh = t < pr.hold;
          }
        }
        alive = step(P, dir, jp, jh, down);
        if (!alive) break;
        touch(P);
        // Laufen: warten, bis die Figur steht. Sprung: die Landestelle zählt.
        if (pr.walk || pr.drop) { if (f > (pr.walk || 4) && P.onGround && Math.abs(P.vx) < 1) break; }
        else if (f > jumpedAt + 2 && P.onGround) break;
      }
      if (!alive || !P.onGround) continue;
      const k = key(P.x, P.y);
      if (seen.has(k)) continue;
      seen.add(k);
      queue.push({ x: P.x, y: P.y, vx: 0, vy: 0, onGround: true, onPlatform: P.onPlatform, coyote: 0, jumpBuf: 0, dropT: 0 });
    }
  }
  return { L, reached, seen };
}

function main() {
const args = process.argv.slice(2);
const verbose = args.includes('-v');
const only = args.filter((a) => /^\d+$/.test(a)).map(Number);
const file = args.find((a) => !a.startsWith('-') && !/^\d+$/.test(a)) || path.join(__dirname, '..', 'level.js');
const LEVELS = loadLevels(file);
let failed = false;
LEVELS.forEach((level, i) => {
  if (only.length && !only.includes(i + 1)) return;
  const { L, reached } = analyse(level);
  const count = (ch) => L.items.filter((it) => it.ch === ch).length;
  const missing = L.items.filter((_, j) => !reached.has(j));
  const goal = count('T') ? 'Schatztruhe' : count('E') ? 'Ausgang' : 'KEIN ZIEL';
  const itemList = L.items.filter((it) => 'SDH'.includes(it.ch)).map((it) => it.ch).join('') || '-';
  const bad = L.rows.map((r, y) => r.length !== L.COLS ? y : -1).filter((y) => y >= 0);
  console.log(
    `Level ${i + 1} ${level.name}: ${L.COLS} Spalten, ${L.ROWS} Zeilen | Gold ${count('o')}, Edelsteine ${count('*')}, ` +
    `Items ${itemList}, Checkpoints ${count('C')}, Ziel ${goal} | ` +
    (missing.length || goal === 'KEIN ZIEL' ? 'NICHT ALLES ERREICHBAR' : 'alles erreichbar'));
  // Abschnittsbreiten prüfen: jede Zeile eines Abschnitts muss gleich lang sein
  level.chunks.forEach((c, j) => {
    const w = new Set(c.map((r) => r.length));
    if (w.size > 1) { console.log(`  Abschnitt ${j + 1}: Zeilen unterschiedlich lang (${[...w].join(', ')})`); failed = true; }
  });
  if (bad.length) failed = true;
  for (const it of missing) console.log(`  nicht erreichbar: ${it.name} bei Spalte ${it.tx}, Zeile ${it.ty} (Abschnitt ${Math.floor(it.tx / 30) + 1}, Spalte ${it.tx % 30})`);
  if (missing.length || goal === 'KEIN ZIEL') failed = true;
  if (verbose && missing.length) {
    const map = L.rows.map((r) => r.split(''));
    for (const it of missing) map[it.ty][it.tx] = '!';
    console.log(map.map((r) => '  ' + r.join('')).join('\n'));
  }
});
process.exit(failed ? 1 : 0);
}

if (require.main === module) main();
module.exports = { analyse, build, loadLevels, makeSim };
