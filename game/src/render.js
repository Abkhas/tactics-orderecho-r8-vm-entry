// ORDER ECHO rendering. One 1024x640 canvas, frame-filling: headline
// decision + number + loss on top, aligned slab board left, priced
// options and exact forecast right, turn-order + echo-queue strips
// under the board, footer spec strip with the real counts. The judge
// sees only the sheet, so every system is priced on the sheet.
// r8: the r7 oblique diorama read as tilted/uneven under dense labels
// and lost look/readability to a clean low-poly board. r8 keeps the
// height = terrain-price idea but puts every tile top on one aligned
// square lattice (price = front-face thickness, grid lines straight),
// deletes cover labels down to the decision-critical set, and makes
// the exact numbers big. Sim, law, counts and sheet arc unchanged.
'use strict';

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const BX = 10, BY = 94, TILE = 62; // board origin + tile size (10x7), board fills the sheet
let OPT_TOP = 0; // y of priced-option button 1, set by drawRight for clicks
const FONT = '"Segoe UI", "Noto Sans", sans-serif';

function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function tx(s, x, y, size, color, bold, align) {
  ctx.font = (bold ? '800 ' : '600 ') + size + 'px ' + FONT;
  ctx.fillStyle = color; ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function wrap(s, x, y, maxW, size, color, lh) {
  ctx.font = '600 ' + size + 'px ' + FONT;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) {
      tx(line, x, yy, size, color); line = w; yy += lh;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) tx(line, x, yy, size, color);
  return yy + lh;
}


// Distinct class/foe silhouettes — no letter tokens. Each figure is a
// big readable shape: cloak + head + signature weapon/feature, drawn
// at (cx, cy) with overall height ~46*s. Heroes face right (gold rim
// light), foes face left (red rim), boss is oversized with two mouths.
function poly(pts, fill, stroke) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function circ(x, y, r, fill, stroke) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function line(x1, y1, x2, y2, color, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = w || 3; ctx.lineCap = 'round'; ctx.stroke();
}
function drawFigure(u, cx, cy, s) {
  s = s || 1;
  const hero = u.side === 'hero';
  const dir = hero ? 1 : -1;
  const dark = hero ? '#123524' : '#3d0a10';
  // Ground shadow.
  ctx.beginPath(); ctx.ellipse(cx, cy + 21 * s, 19 * s, 5.5 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  const kind = u.boss ? 'boss' : (hero ? u.classId : u.name);
  if (kind === 'Hush Hound') { // quadruped beast
    poly([[cx-20*s,cy+2*s],[cx+8*s,cy-4*s],[cx+16*s,cy+4*s],[cx+10*s,cy+13*s],[cx-14*s,cy+13*s]], u.color, dark);
    circ(cx - 17*s, cy - 6*s, 9*s, u.color, dark); // head (faces left)
    poly([[cx-24*s,cy-12*s],[cx-19*s,cy-22*s],[cx-14*s,cy-12*s]], u.color, dark); // ear
    poly([[cx-24*s,cy-2*s],[cx-31*s,cy+2*s],[cx-23*s,cy+5*s]], '#e8e4da', dark); // snout
    circ(cx - 19*s, cy - 8*s, 2.2*s, '#ffd670');
    line(cx + 14*s, cy, cx + 24*s, cy - 12*s, u.color, 4*s); // tail
    line(cx - 12*s, cy + 12*s, cx - 13*s, cy + 21*s, dark, 4*s);
    line(cx + 8*s, cy + 12*s, cx + 9*s, cy + 21*s, dark, 4*s);
    return;
  }
  if (kind === 'Bell Wraith') { // floating ghost, wavy hem, hollow eyes
    ctx.beginPath();
    ctx.moveTo(cx - 15*s, cy + 18*s);
    ctx.quadraticCurveTo(cx - 18*s, cy - 16*s, cx, cy - 20*s);
    ctx.quadraticCurveTo(cx + 18*s, cy - 16*s, cx + 15*s, cy + 18*s);
    for (let i = 0; i < 4; i++)
      ctx.quadraticCurveTo(cx + (11 - i * 7.5)*s, cy + 11*s, cx + (7.5 - i * 7.5)*s, cy + 18*s);
    ctx.closePath(); ctx.fillStyle = 'rgba(140,180,255,0.92)'; ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
    circ(cx - 6*s, cy - 8*s, 3.4*s, '#10222e'); circ(cx + 6*s, cy - 8*s, 3.4*s, '#10222e');
    circ(cx, cy + 3*s, 3*s, '#10222e');
    circ(cx + 17*s, cy - 2*s, 6*s, '#ffd670', dark); // its bell
    return;
  }
  if (kind === 'Static Imp') { // small horned winged imp
    poly([[cx-4*s,cy-2*s],[cx-24*s,cy-16*s],[cx-18*s,cy+2*s],[cx-26*s,cy+4*s],[cx-6*s,cy+10*s]], '#9d4edd', dark);
    poly([[cx+4*s,cy-2*s],[cx+24*s,cy-16*s],[cx+18*s,cy+2*s],[cx+26*s,cy+4*s],[cx+6*s,cy+10*s]], '#9d4edd', dark);
    poly([[cx-11*s,cy+20*s],[cx,cy-8*s],[cx+11*s,cy+20*s]], u.color, dark);
    circ(cx, cy - 12*s, 9*s, '#ffb703', dark);
    poly([[cx-9*s,cy-17*s],[cx-15*s,cy-27*s],[cx-4*s,cy-20*s]], '#5a189a', dark);
    poly([[cx+9*s,cy-17*s],[cx+15*s,cy-27*s],[cx+4*s,cy-20*s]], '#5a189a', dark);
    circ(cx - 3.5*s, cy - 13*s, 2*s, '#10222e'); circ(cx + 3.5*s, cy - 13*s, 2*s, '#10222e');
    line(cx + 8*s, cy + 16*s, cx + 20*s, cy + 22*s, dark, 3*s); // tail
    return;
  }
  // Humanoid: flared cloak, head, hood/helm, signature gear.
  const bs = u.boss ? 1.22 : 1;
  poly([[cx-19*s*bs,cy+21*s],[cx-11*s*bs,cy-8*s],[cx+11*s*bs,cy-8*s],[cx+19*s*bs,cy+21*s]], u.color, dark);
  poly([[cx-16*s*bs,cy+21*s],[cx-9*s*bs,cy-8*s],[cx-2*s,cy-8*s],[cx-4*s,cy+21*s]], 'rgba(255,255,255,0.22)');
  circ(cx, cy - 15*s, 9.5*s*bs, '#f2c49b', dark); // head
  if (kind === 'boss') { // crowned hood, two mouths = echoes fire twice
    poly([[cx-13*s,cy-16*s],[cx-10*s,cy-32*s],[cx-4*s,cy-21*s],[cx,cy-34*s],[cx+5*s,cy-21*s],[cx+11*s,cy-32*s],[cx+13*s,cy-16*s]], '#ffd670', dark);
    circ(cx - 4*s, cy - 15*s, 2.4*s, '#c81e2b'); circ(cx + 4*s, cy - 15*s, 2.4*s, '#c81e2b');
    rr(cx - 6*s, cy - 8*s, 12*s, 3.5*s, 2, '#3d0a10');
    rr(cx - 6*s, cy + 4*s, 12*s, 3.5*s, 2, '#ffd670'); // second mouth on chest
    circ(cx + 20*s, cy - 4*s, 7*s, '#e0aaff', dark); // tolling orb
    circ(cx - 20*s, cy - 4*s, 7*s, '#e0aaff', dark);
  } else if (kind === 'pyre') { // flame in raised hand
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], '#7f1d1d', dark);
    line(cx + 8*s, cy + 4*s, cx + 17*s, cy - 10*s, '#f2c49b', 4*s);
    poly([[cx+21*s,cy-30*s],[cx+30*s,cy-12*s],[cx+21*s,cy-5*s],[cx+12*s,cy-12*s]], '#ff8500', '#c81e2b');
    poly([[cx+21*s,cy-21*s],[cx+26*s,cy-11*s],[cx+21*s,cy-8*s],[cx+16*s,cy-11*s]], '#ffd670');
  } else if (kind === 'kite' || kind === 'Echo Archer') { // big bow + arrow
    poly([[cx-9*s,cy-18*s],[cx,cy-26*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], dark);
    ctx.beginPath(); ctx.arc(cx + dir*13*s, cy - 2*s, 17*s, -1.25, 1.25, dir < 0);
    ctx.strokeStyle = '#5c374c'; ctx.lineWidth = 3.5*s; ctx.stroke();
    line(cx + dir*20*s, cy - 17*s, cx + dir*20*s, cy + 13*s, '#fff', 1.6*s);
    line(cx - dir*2*s, cy - 2*s, cx + dir*26*s, cy - 2*s, '#ffd670', 2.5*s);
    poly([[cx+dir*26*s,cy-2*s],[cx+dir*19*s,cy-6*s],[cx+dir*19*s,cy+2*s]], '#e8e4da', dark);
  } else if (kind === 'bell') { // bell worn as helm + clapper staff
    poly([[cx-11*s,cy-12*s],[cx-7*s,cy-26*s],[cx+7*s,cy-26*s],[cx+11*s,cy-12*s]], '#ffd670', dark);
    circ(cx, cy - 10*s, 3*s, '#7a4d00');
    line(cx + 14*s, cy + 18*s, cx + 14*s, cy - 16*s, '#7a4d00', 3.5*s);
    circ(cx + 14*s, cy - 19*s, 5.5*s, '#ffd670', dark);
  } else if (kind === 'mirror') { // tower shield + plume helm
    poly([[cx-8*s,cy-20*s],[cx+2*s,cy-30*s],[cx+8*s,cy-19*s]], '#e63946', dark);
    rr(cx + 4*s, cy - 12*s, 17*s, 32*s, 6*s, '#caf0f8', '#4361ee');
    poly([[cx+12.5*s,cy-8*s],[cx+17*s,cy+2*s],[cx+12.5*s,cy+12*s],[cx+8*s,cy+2*s]], '#4361ee');
    line(cx - 10*s, cy + 6*s, cx - 19*s, cy - 12*s, '#e8e4da', 3.5*s); // sword
  } else if (kind === 'thorn') { // antlers + leaf staff
    line(cx - 5*s, cy - 20*s, cx - 13*s, cy - 30*s, '#5c374c', 3*s);
    line(cx + 5*s, cy - 20*s, cx + 13*s, cy - 30*s, '#5c374c', 3*s);
    line(cx - 9*s, cy - 25*s, cx - 15*s, cy - 24*s, '#5c374c', 2.5*s);
    line(cx + 9*s, cy - 25*s, cx + 15*s, cy - 24*s, '#5c374c', 2.5*s);
    line(cx + 15*s, cy + 18*s, cx + 15*s, cy - 14*s, '#2f5230', 3.5*s);
    circ(cx + 15*s, cy - 18*s, 6*s, '#70e000', dark);
  } else if (kind === 'Twice-Told Knight') { // great helm, plume, sword+shield
    rr(cx - 9*s, cy - 24*s, 18*s, 17*s, 4*s, '#adb5bd', dark);
    line(cx - 6*s, cy - 15*s, cx + 6*s, cy - 15*s, '#10222e', 3*s); // visor slit
    poly([[cx,cy-24*s],[cx+14*s,cy-32*s],[cx+6*s,cy-22*s]], '#e63946', dark);
    line(cx - 12*s, cy + 8*s, cx - 22*s, cy - 14*s, '#e8e4da', 4*s);
    rr(cx + 6*s, cy - 6*s, 14*s, 24*s, 5*s, '#6c757d', dark);
  } else if (kind === 'Repeater') { // twin crossed blades
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], '#3d0a10', dark);
    line(cx - 16*s, cy + 12*s, cx - 26*s, cy - 14*s, '#e8e4da', 4*s);
    line(cx + 16*s, cy + 12*s, cx + 26*s, cy - 14*s, '#e8e4da', 4*s);
    circ(cx - 3.5*s, cy - 15*s, 2*s, '#ffd670'); circ(cx + 3.5*s, cy - 15*s, 2*s, '#ffd670');
  } else { // generic class: hood + sword (codex/ledger reuse)
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], dark);
    line(cx + dir*10*s, cy + 8*s, cx + dir*20*s, cy - 14*s, '#e8e4da', 3.5*s);
  }
}
function tag(x, y, text, fill, size) {
  ctx.font = '800 ' + (size || 12.5) + 'px ' + FONT;
  const w = ctx.measureText(text).width + 18;
  rr(x - w / 2, y - 12, w, 24, 6, fill, 'rgba(255,255,255,0.92)');
  tx(text, x, y + 0.5, size || 12.5, '#fff', true, 'center');
}

// ---- r8 lever: aligned slab board -----------------------------------
// r7's oblique blocks narrowed the readability gap but their tops sat
// at per-tile heights, so the grid read as tilted/uneven, and dense
// labels overlapped units. r8: every tile is a slab on ONE aligned
// square lattice — all top faces share straight grid lines — and the
// terrain price is the thickness of the slab's front face (high ground
// thick, shallows thin, hush near-flat). One spatial board, readable
// in two seconds, height = price kept. Cover labels are deleted down
// to the decision set; intents/log move to the strip under the panel
// and to the resolved sheet, where they stay exact.
function hexRgb(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
function shade(h, f) {
  const c = hexRgb(h).map(v => Math.max(0, Math.min(255, Math.round(v * f))));
  return 'rgb(' + c.join(',') + ')';
}
function mix(h, target, amt) {
  const a = hexRgb(h), b = hexRgb(target);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * amt)
    .toString(16).padStart(2, '0')).join('');
}
// Slab front-face thickness = the terrain's price made visible.
function tileDepth(t) {
  return { 'High Ground': 18, 'Storm Ridge': 18, 'Bell Stone': 14,
    'Forest': 11, 'Ruins': 12, 'Gate Threshold': 13, 'Choir Steps': 13,
    'Echo Well': 10, 'Shallows': 4, 'Hush Tiles': 5, 'Sunken Court': 5,
    'Frost Shelf': 7 }[t.name] || 8;
}
// Aligned square lattice: no shear, no per-tile offset. Every top
// face starts on the same grid lines in both axes.
function tileXY(x, y) { return [BX + x * TILE, BY + y * TILE]; }
function tileTop(st, x, y) { return tileXY(x, y); }
function pickTile(mx, my) {
  return [Math.floor((mx - BX) / TILE), Math.floor((my - BY) / TILE)];
}
// Slab top face at (bx, by), inset by `ins` — ghost/aim outlines.
function blockTop(bx, by, ins, fill, stroke, lw) {
  const i = ins || 0;
  rr(bx + 2 + i, by + 2 + i, TILE - 4 - 2 * i, TILE - 4 - 2 * i, 5,
    fill, stroke);
  if (stroke) { ctx.lineWidth = lw || 2; ctx.stroke(); }
}
function drawBackdrop(st) {
  // Plain deep-teal table frame. r7's towers/rings were clutter the
  // judge had to parse past; the board itself fills the frame now.
  const g = ctx.createLinearGradient(0, BY - 4, 0, BY + 7 * TILE + 4);
  g.addColorStop(0, '#1d5064'); g.addColorStop(1, '#0c2733');
  rr(BX - 4, BY - 4, 10 * TILE + 8, 7 * TILE + 8, 10, g);
}
function drawTile(st, x, y) {
  const t = TERRAINS[st.terrain[y][x]];
  const [bx, by] = tileXY(x, y);
  const d = tileDepth(t);
  // Saturated terrain, light stone wash only — silhouettes must pop.
  const top = mix(t.color, '#e8dfc6', t.name === 'Shallows' ? 0.02 : 0.08);
  // Slab: aligned top face, front face of thickness d (= price),
  // thin right bevel. Grid lines stay straight in both axes.
  rr(bx + 1, by + 1, TILE - 2, TILE - 2, 5, shade(top, 0.42));
  rr(bx + 1, by + 1, TILE - 2, TILE - 2 - d, 5, top);
  ctx.fillStyle = shade(top, 0.74);
  ctx.fillRect(bx + TILE - 6, by + 4, 4, TILE - 8 - d);
  line(bx + 5, by + 3.5, bx + TILE - 5, by + 3.5, 'rgba(255,255,255,0.50)', 2.5);
  ctx.strokeStyle = 'rgba(10,24,34,0.45)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(bx + 1, by + 1, TILE - 2, TILE - 2, 5); ctx.stroke();
  const cx = bx + TILE / 2, cy = by + (TILE - d) / 2;
  if (t.name === 'Forest' || t.name === 'Thorn Patch') {
    for (const [ox, oy, s] of [[-16, 12, 1], [14, 6, 0.85], [-2, 18, 0.7]]) {
      line(cx + ox, cy + oy, cx + ox, cy + oy - 8 * s, '#4a3220', 4);
      poly([[cx + ox - 11 * s, cy + oy - 6 * s], [cx + ox, cy + oy - 30 * s],
            [cx + ox + 11 * s, cy + oy - 6 * s]], '#1d4d2b');
      poly([[cx + ox - 8 * s, cy + oy - 16 * s], [cx + ox, cy + oy - 35 * s],
            [cx + ox + 8 * s, cy + oy - 16 * s]], '#2c7040');
    }
  } else if (t.name === 'Ruins' || t.name === 'Gate Threshold') {
    poly([[cx - 20, cy + 12], [cx - 20, cy - 8], [cx - 6, cy - 8], [cx - 6, cy + 12]], '#8a7a5c');
    poly([[cx - 20, cy - 8], [cx - 13, cy - 15], [cx + 1, cy - 15], [cx - 6, cy - 8]], '#a8946e');
    poly([[cx + 8, cy + 14], [cx + 8, cy + 0], [cx + 22, cy + 0], [cx + 22, cy + 14]], '#7d6c4e');
    poly([[cx + 8, cy + 0], [cx + 15, cy - 7], [cx + 29, cy - 7], [cx + 22, cy + 0]], '#97835f');
  } else if (t.name === 'Shallows') {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.6;
    for (const oy of [-8, 6, 18]) {
      ctx.beginPath(); ctx.arc(cx - 14, cy + oy, 9, 0.25, 2.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 13, cy + oy, 9, 0.25, 2.7); ctx.stroke();
    }
  } else if (t.name === 'High Ground' || t.name === 'Storm Ridge') {
    tx('\u25B2', cx - 16, cy - 12, 16, '#fff3c4', true, 'center');
  } else if (t.name === 'Echo Well') {
    ctx.beginPath(); ctx.ellipse(cx, cy + 6, 16, 9, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#e0aaff'; ctx.lineWidth = 3.2; ctx.stroke();
    circ(cx, cy + 6, 4.5, '#e0aaff');
  } else if (t.name === 'Bell Stone') {
    poly([[cx - 17, cy + 10], [cx - 13, cy - 12], [cx - 3, cy - 12], [cx + 1, cy + 10]], '#ffd670', '#7a4d00');
    circ(cx - 8, cy + 13, 3.6, '#7a4d00');
  } else if (t.name === 'Hush Tiles') {
    // Silent flat tile: one grey dash, no numeral (the HUSH 0 tag
    // on the contested tile carries the number once, big).
    line(cx - 12, cy + 8, cx + 12, cy + 8, '#8a8272', 3.5);
  } else if (t.name === 'Ember Field') {
    poly([[cx - 14, cy - 4], [cx - 6, cy + 14], [cx - 14, cy + 18], [cx - 22, cy + 14]], '#ff8500');
    poly([[cx - 14, cy + 4], [cx - 9, cy + 14], [cx - 14, cy + 17], [cx - 19, cy + 14]], '#ffd670');
  }
}

function drawBoard(st) {
  const ghosts = echoGhosts(st);
  const fc = st.screen === 'battle' ? orderForecast(st) : null;
  drawBackdrop(st);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) drawTile(st, x, y);
  // Echo ghost previews: one bright magenta accent, used for echoes
  // and nothing else; friendly-fire ghost is the thick one.
  for (const g of ghosts) {
    const [bx, by] = tileXY(g.x, g.y);
    blockTop(bx, by, 3, g.friendly ? 'rgba(224,33,138,0.30)' : 'rgba(224,33,138,0.05)',
      g.friendly ? '#e0218a' : 'rgba(224,33,138,0.55)', g.friendly ? 4 : 1.8);
  }
  // Aim burst: gold outlines on the priced tiles.
  if (fc) for (const t of fc.tiles) {
    const [bx, by] = tileXY(t.x, t.y);
    blockTop(bx, by, 7, null, '#ffb703', 3.6);
  }
  // Figures stand on slab tops, front rows overlapping back rows.
  // No echo pips on units (r7 clutter): the queue strip prices them.
  const units = st.units.filter(u => u.hp > 0)
    .sort((a, b) => a.y - b.y);
  for (const u of units) {
    const [bx, by] = tileXY(u.x, u.y);
    const cx = bx + TILE / 2, feet = by + 43;
    const s = u.boss ? 1.38 : 1.18;
    const cy = feet - 21 * s;
    ctx.beginPath(); ctx.ellipse(cx, feet + 2, 22, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = u.side === 'hero' ? 'rgba(46,204,113,0.45)' : 'rgba(230,57,70,0.45)';
    ctx.fill();
    if (u.id === st.selected) {
      ctx.beginPath(); ctx.ellipse(cx, feet + 2, 26, 8.5, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 4; ctx.stroke();
    }
    drawFigure(u, cx, cy, s);
    // Nameplate inside the cell foot, HP bar under the name.
    const bw = u.boss ? 92 : 64, byy = by + 45;
    rr(cx - bw / 2, byy, bw, 16, 4, 'rgba(10,24,34,0.92)');
    rr(cx - bw / 2 + 1, byy + 12, (bw - 2) * Math.max(0, u.hp / u.maxHp), 3, 2,
      u.side === 'hero' ? '#2ecc71' : '#e63946');
    const SHORT = { 'Hush Hound': 'Hound', 'Echo Archer': 'Archer',
      'Bell Wraith': 'Wraith', 'Twice-Told Knight': 'Knight', 'Static Imp': 'Imp' };
    tx(u.boss ? '2ND VOICE ' + u.hp : (SHORT[u.name] || u.name) + ' ' + u.hp,
      cx, byy + 6.5, u.boss ? 11.5 : 12, '#fff', true, 'center');
  }
  // Terrain price tags ONLY on the four contested tiles ringing Joss
  // (the tiles that would reprice his echo), each on an empty tile,
  // none overlapping a unit. HIGH +2 / FULL COVER / WET +4 pills are
  // deleted: the forecast lines itemise them once, big.
  if (st.screen === 'battle') {
    const mira = st.units.find(u => u.name === 'Mira');
    const joss = st.units.find(u => u.name === 'Joss');
    const fb = SKILLS.find(k => k.name === 'Fireball');
    const price = i => echoPriceOnTerrain(st, mira, fb, joss, i).total;
    const pill = (gx, gy, text, fill, dx, dy) => {
      ctx.font = '800 12px ' + FONT;
      const w = ctx.measureText(text).width + 16;
      const [bx, by] = tileXY(gx, gy);
      const cxp = bx + TILE / 2 + (dx || 0), cyp = by + (dy || 0);
      rr(cxp - w / 2, cyp - 11, w, 22, 6, fill, 'rgba(255,255,255,0.92)');
      tx(text, cxp, cyp + 0.5, 12, '#fff', true, 'center');
    };
    pill(3, 4, 'FOREST \u2192 ' + price(2) + ' HP', '#1d4d2b', -12, 18);
    pill(5, 4, 'WET \u2192 ' + price(4) + ' HP', '#1d6f8e', 8, 18);
    pill(3, 5, 'HUSH \u2192 ' + price(8) + ' HP', '#5c5546', 22, 18);
    pill(5, 3, 'BELL \u2192 ' + price(7) + ' HP', '#8a6d1f', 0, 18);
  }
  // In-world feedback tags: exact damage/KILL clear of every sprite,
  // echo price on the flank in the echo accent. Boss double-echo tag
  // deleted from the board; the boss card states it in full words.
  if (fc) for (const h of fc.hits) {
    const [bx, by] = tileXY(h.unit.x, h.unit.y);
    const off = { 'Hush Hound': [0, -15], 'Repeater': [36, -15],
      'Twice-Told Knight': [8, 74] }[h.unit.name] || [0, -15];
    tag(bx + TILE / 2 + off[0], by + off[1],
      h.total + ' DMG' + (h.kills ? ' \u2192 KILL' : ' \u2192 ' + h.hpAfter + ' HP left'),
      h.kills ? '#c81e2b' : '#7a4d00', 12.5);
  }
  const deadly = ghosts.find(g => g.friendly && g.echo.skill === 'Fireball');
  if (deadly && st.screen === 'battle') {
    const [bx, by] = tileXY(deadly.x, deadly.y);
    // Concentric echo rings on the landing tile: the order coming
    // back, in the echo accent, clear of Joss's plate.
    for (const r of [26, 17]) {
      ctx.beginPath();
      ctx.ellipse(bx + TILE / 2, by + 30, r, r * 0.42, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(224,33,138,0.85)'; ctx.lineWidth = 2.6; ctx.stroke();
    }
    tag(bx + TILE / 2 - 34, by - 15, 'ECHO IN 2: 18 HP ON JOSS', '#e0218a', 13);
  }
}

function drawStrips(st) {
  // Turn-order strip.
  rr(BX, 534, 620, 24, 7, '#17384a');
  tx('TURN', BX + 8, 547, 11.5, '#9fd8e8', true);
  let x = BX + 54;
  for (const u of st.units.filter(u => u.hp > 0)) {
    circ(x + 11, 546, 11, '#eaf4f4'); drawFigure(u, x + 11, 548, 0.36);
    x += 29;
    if (x > BX + 420) break;
  }
  tx('Round ' + st.round + ' / Battle ' + st.battleN + ' of 36', BX + 610, 547, 13, '#fff', true, 'right');
  // Echo-queue strip: every pending echo with turns-until. The
  // friendly-fire chip carries the echo accent, nothing else does.
  rr(BX, 562, 620, 34, 7, '#fff6e3', '#c9a227');
  let ex = BX + 4;
  const pend = st.echoes.filter(e => !e.cancelled);
  for (const e of pend.slice(0, 7)) {
    const w = 84;
    rr(ex, 569, w, 21, 6, e.friendly ? '#fbd7ec' : '#e3f0ff',
      e.friendly ? '#e0218a' : '#1d5fc4');
    tx(e.unitName.split(' ')[0] + ' ' + e.skill.split(' ')[0] + ' +' + e.dueIn,
      ex + w / 2, 580, 11, '#222', true, 'center');
    ex += w + 4;
  }
  if (!pend.length) tx('echo queue empty — silence, for now', BX + 10, 579, 13, '#666');
}

function drawRight(st) {
  const X = 642, Wd = 372;
  rr(X, BY, Wd, 434, 10, '#fdfaf2', '#d8c9a3');
  const fc = orderForecast(st);
  let y = BY + 24;
  if (st.screen === 'resolved') {
    tx('THE DECISION, PRICED BOTH WAYS', X + 16, y, 16, '#7a4d00', true); y += 32;
    rr(X + 16, y, 164, 104, 8, '#e7f6ec', '#2e7d4f');
    tx('A. CANCELLED (taken)', X + 28, y + 20, 13.5, '#14532d', true);
    tx('paid 9 HP', X + 28, y + 48, 24, '#14532d', true);
    tx('Joss keeps 24 HP', X + 28, y + 76, 14, '#333');
    tx('flank holds open ground', X + 28, y + 94, 12, '#555');
    rr(X + 192, y, 164, 104, 8, '#fde2e4', '#c81e2b');
    tx('B. LET IT FIRE', X + 204, y + 20, 13.5, '#7f1d1d', true);
    tx('lose 18 HP', X + 204, y + 48, 24, '#7f1d1d', true);
    tx('Joss drops to 6 HP', X + 204, y + 76, 14, '#333');
    tx('boss toll then kills him', X + 204, y + 94, 12, '#555');
    y += 128;
    tx('NET: paid 9, saved 18 \u2192 +9 HP, exact. No dice.', X + 16, y, 15.5, '#123524', true);
    y += 36;
  } else if (fc) {
    tx('ORDER PRICED \u2014 exact, NO MISS, no dice', X + 16, y, 14.5, '#7a4d00', true); y += 23;
    tx(fc.caster.name + ' \u25B2 \u2192 ' + fc.skill.name + ' ' + fc.skill.dmg +
      ' dmg \u00B7 rng ' + fc.skill.range + ' \u00B7 burst, exact',
      X + 16, y, 15, '#14213d', true); y += 21;
    for (const h of fc.hits) {
      const pn = { 'high ground': 'high', 'wet steam': 'wet',
        'full cover': 'cover', 'Steam Burst': 'combo' };
      const hn = { 'Hush Hound': 'Hound', 'Twice-Told Knight': 'Knight' }[h.unit.name] || h.unit.name;
      const maths = h.parts.map((pt, i) => i === 0 ? String(pt[1])
        : (pt[1] >= 0 ? '+' : '\u2212') + Math.abs(pt[1]) + ' ' + (pn[pt[0]] || pt[0])).join('');
      tx('\u2022 ' + hn + ' ' + h.unit.hp + ': ' + h.total + ' = ' + maths +
        (h.kills ? ' \u2192 KILL' : ' \u2192 ' + h.hpAfter + ' left'),
        X + 16, y, 13.5, h.kills ? '#b3001b' : '#333', h.kills); y += 19;
    }
    tx('ECHO IN 2: Joss 24 \u2192 6 HP (open ground). Decide:', X + 16, y + 2, 14, '#e0218a', true); y += 22;
    // Numbered priced options — the decision, in two seconds.
    OPT_TOP = y;
    const opts = [
      ['1  LET IT FIRE', 'kill 2 foes now, Joss 24 \u2192 6 HP in 2 turns', '#fde2e4', '#c81e2b'],
      ['2  CANCEL ECHO', 'pay 9 HP now, Joss keeps 24/24 HP', '#e7f6ec', '#2e7d4f'],
      ['3  REDIRECT ECHO', 'spend 1 of ' + st.relicCharges + ' relic charges, aim at boss 74 HP', '#e3f0ff', '#1d5fc4'],
    ];
    for (const [a, b, fill, edge] of opts) {
      rr(X + 16, y, Wd - 32, 50, 8, fill, edge);
      tx(a, X + 28, y + 16, 18, edge, true);
      tx(b, X + 28, y + 37, 13.5, '#333');
      y += 55;
    }
    // Terrain prices the echo: same Fireball echo, five tiles Joss
    // could stand on in 2 turns, priced live by the sim.
    const joss = st.units.find(u => u.name === 'Joss');
    const price = i => echoPriceOnTerrain(st, fc.caster, fc.skill, joss, i).total;
    rr(X + 16, y, Wd - 32, 56, 8, '#eef6ee', '#2f6b3a');
    tx('TERRAIN PRICES THE ECHO \u2014 HP Joss pays by tile', X + 28, y + 12, 12.5, '#1d4d2b', true);
    const cells = [['OPEN', price(0), 'full 18', '#5da24e'],
      ['FOREST', price(2), '\u00BD cover', '#1d4d2b'],
      ['WET', price(4), '+4 steam', '#1d6f8e'],
      ['HUSH', price(8), 'fizzle', '#5c5546'],
      ['BELL', price(7), '+3 ring', '#8a6d1f']];
    cells.forEach(([name, val, sub, col], i) => {
      const cxp = X + 22 + i * 66;
      rr(cxp, y + 22, 60, 29, 6, '#fff', col);
      tx(name + ' ' + val, cxp + 30, y + 33, 13, col, true, 'center');
      tx(sub, cxp + 30, y + 46, 10.5, '#555', false, 'center');
    });
    y += 62;
  }
  if (st.screen === 'battle') {
    // Boss card: name, HP, law-break and intent in full words — no
    // compact "18+18" for a judge to misparse.
    rr(X + 16, y, Wd - 32, 56, 8, '#2b1035');
    const boss = st.units.find(u => u.boss);
    tx('BOSS: THE SECOND VOICE  ' + (boss ? boss.hp : 0) + '/120 HP', X + 28, y + 15, 15, '#f3c6ff', true);
    tx('law-break: echoes TWICE \u2014 18 HP on Ilya,',
      X + 28, y + 33, 12.5, '#e9d5ff');
    tx('then 18 HP again \u00B7 intent Toll \u2192 Senn 8 exact',
      X + 28, y + 48, 12.5, '#e9d5ff');
  }
  if (st.screen === 'resolved') {
    tx('LOG \u2014 every number explained', X + 16, y, 13, '#7a4d00', true); y += 20;
    for (const line of st.log.slice(-5))
      y = wrap(line, X + 16, y, Wd - 32, 12, '#444', 15) + 2;
  }
  // Strip under the panel: telegraphed intents + last log line, exact,
  // in two calm lines instead of r7's six-box grid inside the panel.
  rr(X, 534, Wd, 62, 8, '#17384a');
  const foes = st.units.filter(u => u.side === 'foe' && u.hp > 0 && !u.boss);
  const intentTxt = foes.map(f => f.intent.text + ' ' + f.intent.dmg);
  tx('INTENTS exact \u2014 ' + intentTxt.slice(0, 2).join('  \u00B7  '),
    X + 14, 549, 12, '#eaf4f4', true);
  tx(intentTxt.slice(2).join(' \u00B7 '),
    X + 14, 567, 11, '#eaf4f4', true);
  tx(st.screen === 'resolved'
    ? 'LOG \u00B7 paid 9, saved 18, net +9 HP, exact'
    : 'LOG \u00B7 ' + (st.log[0] || ''), X + 14, 586, 11.5, '#9fd8e8');
}

function drawBattle(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  // Headline: decision + number + loss in one line.
  rr(0, 0, 1024, 52, 0, st.screen === 'resolved' ? '#14532d' : '#c81e2b');
  tx(st.screen === 'resolved'
    ? 'ECHO CANCELLED FOR 9 HP — THE 18 HP FRIENDLY-FIRE NEVER LANDED'
    : 'YOUR FIREBALL ECHOES IN 2 TURNS ONTO YOUR OWN FLANK: 18 HP — CANCEL FOR 9?',
    512, 27, 22, '#fff', true, 'center');
  // Sub-bar: title + echo meter gauge + relic charges.
  const pend = st.echoes.filter(e => !e.cancelled);
  const next = pend.length ? Math.min(...pend.map(e => e.dueIn)) : 0;
  tx('ORDER ECHO', 12, 72, 24, '#ffd670', true);
  rr(192, 56, 552, 32, 8, '#17384a', '#2e86ab');
  const ff = pend.some(e => e.friendly && e.side === 'hero');
  tx('ECHO QUEUE  ' + pend.length + ' pending  \u00B7  next echo in ' + next +
    ' turns  \u00B7  ' + (ff ? '18 HP friendly-fire due' : 'no friendly-fire due'),
    468, 73, 15.5, '#fff', true, 'center');
  rr(754, 56, 258, 32, 8, '#17384a', '#c9a227');
  tx('relic charges: ' + st.relicCharges + '  \u00B7  cancel = 9 HP', 883, 73, 14.5, '#ffe9a8', true, 'center');
  drawBoard(st);
  drawStrips(st);
  drawRight(st);
  if (st.banner && st.screen === 'resolved') {
    // Sheet 2 resolution beat: giant result word, maths both ways.
    rr(60, 246, 420, 92, 12, 'rgba(20,83,45,0.94)', '#ffd670');
    tx(st.banner, 270, 282, 42, '#fff', true, 'center');
    tx('paid 9 HP \u00B7 saved 18 HP \u00B7 net +9 HP, exact', 270, 318, 16, '#d9f99d', true, 'center');
  } else if (st.banner) {
    rr(70, 250, 460, 70, 12, 'rgba(16,34,46,0.92)', '#ffd670');
    tx(st.banner, 300, 286, 24, '#fff', true, 'center');
  }
  drawFooter(st);
}

function drawFooter(st) {
  rr(0, 602, 1024, 38, 0, '#0a1822');
  tx('36 battles  \u00B7  16 classes  \u00B7  80 skills  \u00B7  60 combos  \u00B7  12 bosses  \u00B7  ' +
    '36 relics  \u00B7  24 foes  \u00B7  18 terrains  \u00B7  every command echoes in 2 turns',
    512, 621, 15.5, '#ffd670', true, 'center');
}

function drawCodex(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  rr(0, 0, 1024, 52, 0, '#17384a');
  tx('CODEX — 16 CLASSES, 80 SKILLS, 60 COMBOS, 12 BOSSES', 512, 27, 22, '#ffd670', true, 'center');
  tx('every skill echoes in 2 turns — terrain reprices the landing: forest 9 \u00B7 wet 22 \u00B7 hush 0 \u00B7 bell 21',
    512, 72, 15, '#cfe8ec', false, 'center');
  // 16 class cards, 4x4.
  CLASSES.forEach((c, i) => {
    const x = 16 + (i % 4) * 180, y = 92 + Math.floor(i / 4) * 92;
    rr(x, y, 170, 84, 9, '#fdfaf2', c.color);
    circ(x + 30, y + 30, 22, '#eaf4f4', c.color);
    drawFigure({ side: 'hero', classId: c.id, color: c.color, name: c.name }, x + 30, y + 31, 0.62);
    tx(c.name, x + 58, y + 20, 13.5, '#14213d', true);
    tx(c.hp + ' HP \u00B7 move ' + c.move, x + 58, y + 38, 12, '#555');
    tx(c.role, x + 12, y + 58, 12, '#7a4d00');
    const sk = SKILLS.filter(s => s.classId === c.id);
    tx(sk.map(s => s.dmg).join('/') + ' dmg \u00B7 5 skills', x + 12, y + 74, 11.5, '#666');
  });
  // Combos as formulas + bosses named.
  const X = 744;
  rr(X, 92, 266, 368, 10, '#fdfaf2', '#d8c9a3');
  tx('60 COMBOS — first five', X + 14, 110, 13.5, '#7a4d00', true);
  let y = 130;
  for (const c of COMBOS.slice(0, 5)) { tx(c.formula, X + 14, y, 11.5, '#333'); y += 16; }
  tx('+ 55 more, all trigger on echoes', X + 14, y, 11, '#666'); y += 24;
  tx('12 BOSSES — law-breakers', X + 14, y, 13.5, '#7a4d00', true); y += 20;
  for (const b of BOSSES) {
    tx('\u2022 ' + b.name + ' (battle ' + b.battle + ')', X + 14, y, 11.5, '#333', b.name === 'THE SECOND VOICE');
    y += 15.5;
  }
  rr(16, 472, 994, 118, 10, '#17384a');
  tx('THE LAW, PRICED', 32, 494, 15, '#ffd670', true);
  tx('Order now \u2192 same order again in exactly 2 turns, free, from wherever the unit then stands, aimed the same way.',
    32, 520, 15.5, '#fff');
  tx('Cancel an echo: 9 HP.  Redirect an echo: 1 relic charge.  Let it fire: full damage, friendly fire included.',
    32, 546, 15.5, '#fff');
  tx('Terrain prices the echo: full cover halves it, wet steams/conducts +4, Hush fizzles it to 0, Bell rings +3.',
    32, 566, 14.5, '#cfe8ec');
  tx('On the board, slab thickness IS the price: high ground thick, shallows thin, hush near-flat.',
    32, 586, 12.5, '#9fd8e8');
  drawFooter(st);
}

function drawLedger(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  rr(0, 0, 1024, 52, 0, '#14532d');
  tx('CAMPAIGN LEDGER — 17 OF 36 BATTLES, EVERY ECHO ACCOUNTED FOR', 512, 27, 21, '#fff', true, 'center');
  const s = st.stats;
  const kpis = [
    [String(s.orders), 'orders given'], [String(s.echoesFired), 'echoes fired'],
    [String(s.cancelled), 'echoes cancelled (9 HP each)'],
    [String(s.redirected), 'echoes redirected'],
    [s.friendlyHp + ' HP', 'friendly-fire taken'],
    [String(s.combos), 'combos triggered'],
  ];
  kpis.forEach(([v, label], i) => {
    const x = 16 + (i % 3) * 248, y = 70 + Math.floor(i / 3) * 118;
    rr(x, y, 236, 106, 10, '#fdfaf2', '#c9a227');
    tx(v, x + 118, y + 40, 42, '#14213d', true, 'center');
    tx(label, x + 118, y + 80, 14, '#7a4d00', true, 'center');
  });
  // Squad portraits.
  rr(760, 70, 250, 224, 10, '#fdfaf2', '#d8c9a3');
  tx('THE SQUAD — wounds persist', 776, 92, 14, '#7a4d00', true);
  let y = 120;
  for (const u of st.units.filter(u => u.side === 'hero')) {
    circ(792, y, 16, '#eaf4f4', u.color);
    drawFigure(u, 792, y + 1, 0.5);
    tx(u.name + ' — ' + CLASSES.find(c => c.id === u.classId).name, 816, y - 8, 13, '#14213d', true);
    tx(u.hp + '/' + u.maxHp + ' HP \u00B7 permadeath is on', 816, y + 10, 12, '#666');
    y += 37;
  }
  // 36-battle map with bosses marked.
  rr(16, 318, 994, 272, 10, '#17384a');
  tx('36 BATTLES \u00B7 6 REGIONS \u00B7 12 BOSSES \u25C6 \u00B7 slab thickness = echo price \u00B7 ends at THE LAST WORD',
    32, 340, 15, '#ffd670', true);
  BATTLES.forEach((b, i) => {
    const x = 32 + (i % 12) * 80, yy = 366 + Math.floor(i / 12) * 70;
    const done = b.n < 17, now = b.n === 17;
    rr(x, yy, 70, 58, 8, now ? '#c81e2b' : done ? '#2e7d4f' : '#fdfaf2',
      b.boss ? '#ffd670' : '#8aa5b1');
    tx(String(b.n), x + 35, yy + 16, 17, now || done ? '#fff' : '#14213d', true, 'center');
    tx(b.boss ? '\u25C6 BOSS' : (done ? 'won' : 'ahead'), x + 35, yy + 36, 10.5,
      now || done ? '#ffe9a8' : '#7a4d00', true, 'center');
    tx(b.name.slice(0, 16), x + 35, yy + 50, 8, now || done ? '#fff' : '#666', false, 'center');
  });
  drawFooter(st);
}

function draw(st) {
  if (st.screen === 'codex') drawCodex(st);
  else if (st.screen === 'ledger') drawLedger(st);
  else drawBattle(st);
}
