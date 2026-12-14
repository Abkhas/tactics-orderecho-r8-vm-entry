// ORDER ECHO input + boot. Playable in desktop Chrome, mouse + keys.
// Click a hero to select, click a tile to aim (forecast reprices exact),
// Enter/Space gives the order (it echoes in 2 turns), 1/2/3 decide the
// worst pending echo (let fire / cancel 9 HP / redirect 1 charge),
// E ends the round (intents execute, echoes fire), Q cycles skill,
// C codex, M campaign ledger, Esc back to battle.
'use strict';

let st = coverState();
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'resolved') st = resolvedState();
else if (shot === 'codex') { st.screen = 'codex'; }
else if (shot === 'ledger') { st = resolvedState(); st.screen = 'ledger'; }

function worstEcho() {
  // The decision on the sheet: the soonest friendly-fire echo.
  return st.echoes.filter(e => !e.cancelled && e.friendly && e.side === 'hero')
    .sort((a, b) => a.dueIn - b.dueIn)[0] ||
    st.echoes.filter(e => !e.cancelled).sort((a, b) => a.dueIn - b.dueIn)[0];
}
function decide(n) {
  const e = worstEcho();
  if (!e) { st.log.push('No pending echo to decide.'); return; }
  if (n === 1) st.log.push('Decision: let the ' + e.skill + ' echo fire in ' +
    e.dueIn + ' turns. It will land where it lands.');
  else if (n === 2) cancelEcho(st, e.id);
  else if (n === 3) redirectEcho(st, e.id);
  draw(st);
}

cv.addEventListener('click', ev => {
  const r = cv.getBoundingClientRect();
  const mx = (ev.clientX - r.left) * 1024 / r.width;
  const my = (ev.clientY - r.top) * 640 / r.height;
  if (st.screen !== 'battle') { st.screen = 'battle'; draw(st); return; }
  // Priced-options buttons (right panel; OPT_TOP set by drawRight).
  if (mx > 642 && mx < 1014 && OPT_TOP) {
    for (let i = 0; i < 3; i++) {
      if (my > OPT_TOP + i * 55 && my < OPT_TOP + i * 55 + 50) { decide(i + 1); return; }
    }
  }
  const [gx, gy] = pickTile(mx, my); // aligned slab pick (r8 board)
  if (!inBoard(gx, gy)) return;
  const u = unitAt(st, gx, gy);
  if (u && u.side === 'hero') { st.selected = u.id; st.skillIdx = 0; }
  else {
    const sel = byId(st, st.selected);
    // Clicking a nearby empty tile moves (and the move echoes too);
    // clicking further aims the selected skill there.
    const roadBonus = terrainAt(st, sel.x, sel.y).name === 'Old Road' ? 1 : 0;
    if (sel && !u && dist(sel, { x: gx, y: gy }) <= sel.move + roadBonus && !sel.moved) {
      const dx = gx - sel.x, dy = gy - sel.y;
      sel.x = gx; sel.y = gy; sel.moved = true;
      applyTerrainEntry(st, sel); // wet/ember/frost/thorn/salt mark you
      st.echoes.push({ id: uid++, unitId: sel.id, unitName: sel.name,
        side: sel.side, skill: 'Move', dx, dy, dueIn: LAW.echoDelay,
        friendly: false, note: 'echo move (' + dx + ',' + dy + ')', cancelled: false });
      st.log.push(sel.name + ' moves to (' + gx + ',' + gy +
        '). The move echoes in 2 turns: ' + sel.name + ' will step (' +
        dx + ',' + dy + ') again, free.');
    } else st.aim = { x: gx, y: gy };
  }
  draw(st);
});

document.addEventListener('keydown', ev => {
  const k = ev.key.toLowerCase();
  if (k === 'c') st.screen = 'codex';
  else if (k === 'm') st.screen = 'ledger';
  else if (k === 'escape') st.screen = 'battle';
  else if (st.screen !== 'battle') { /* screens are read-only */ }
  else if (k === '1' || k === '2' || k === '3') { decide(Number(k)); return; }
  else if (k === 'q') st.skillIdx = (st.skillIdx + 1) % 5;
  else if (k === 'enter' || k === ' ') { ev.preventDefault(); giveOrder(st); }
  else if (k === 'e') endRound(st);
  else if (k === 'x') { const e = worstEcho(); if (e) cancelEcho(st, e.id); }
  else if (k === 'r') { const e = worstEcho(); if (e) redirectEcho(st, e.id); }
  else if (k === 'tab') {
    ev.preventDefault();
    const heroes = st.units.filter(u => u.side === 'hero' && u.hp > 0);
    const i = heroes.findIndex(u => u.id === st.selected);
    st.selected = heroes[(i + 1) % heroes.length].id; st.skillIdx = 0;
  }
  draw(st);
});

draw(st);
