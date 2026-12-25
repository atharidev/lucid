// ---------- keyboard, mouse, controller, and what touch adds (53-touch.js). All of them end in the same few numbers and the same named events. ----------
const I = { mx: 0, my: 0, lx: 0, ly: 0, thr: 0, brk: 0, steer: 0, jump: false, shift: false, crouch: false, fire: false, aim: false, analog: false, dev: 'key', ev: [], keys: new Set(), mouse: 0, locked: false, drag: false, idle: 0, photoRoll: 0, get pad() { return this.dev === 'pad'; }, get touch() { return this.dev === 'touch'; } };
const COARSE = matchMedia('(hover: none) and (pointer: coarse)').matches || /iPhone|iPad|Android/.test(navigator.userAgent); if (COARSE) I.dev = 'touch';
const press = n => I.ev.push(n);
const took = n => { const i = I.ev.indexOf(n); if (i < 0) return false; I.ev.splice(i, 1); return true; };
const setDev = d => { if (I.dev === d) return; I.dev = d; document.body.dataset.dev = d; if (typeof Game !== 'undefined') Game.onDev?.(d); if (typeof Touch !== 'undefined') Touch.show(d === 'touch'); };
document.body.dataset.dev = I.dev;
// where the keys mean what they mean: at the wheel, on foot, in the hourglass
const ctx = () => typeof Dust !== 'undefined' && Dust.on ? 'dust' : P.mode === 'drive' || Game.state === 'replay' ? 'drive' : 'foot';
const KEYEV = { KeyE: 'use', KeyV: 'view', KeyP: 'photo', KeyM: 'mute', Space: 'jump', ShiftLeft: 'shift', ShiftRight: 'shift', Enter: 'shoot', KeyT: 'time', KeyX: 'again', KeyB: 'replay', KeyC: 'call', KeyO: 'open', KeyN: 'yard', KeyQ: 'next', KeyG: 'throw' };
const KEYCTX = { drive: { KeyR: 'up', KeyF: 'down', KeyH: 'lamps' }, foot: { KeyR: 'reload', KeyF: 'melee', KeyZ: 'crouch' }, dust: { KeyR: 'reload', KeyF: 'melee', KeyV: 'melee', KeyC: 'crouch', KeyZ: 'crouch', KeyT: 'special', KeyE: 'use', KeyQ: 'swap', KeyB: '', KeyX: 'streak', KeyP: '', Tab: 'score' } };
const keyEvent = c => { const m = KEYCTX[ctx()][c]; if (m !== undefined) return m; if (/^Digit[1-9]$/.test(c)) return 'slot' + c[5]; return KEYEV[c]; };
let lockWanted = false, lockBlocked = false;
const playing = () => Game.state === 'play' || Game.state === 'replay' || Game.state === 'photo';
addEventListener('keydown', e => {
  if (e.code === 'Escape' && playing() && !document.pointerLockElement) { Game.settings(true); e.preventDefault(); return; }
  if (e.code === 'Escape' && playing() && document.pointerLockElement) { document.exitPointerLock(); e.preventDefault(); return; } // only in full screen: elsewhere the browser itself takes this key
  if (e.code === 'Escape' && Game.state === 'panel') { Game.back(); return; }
  if (!playing() || e.metaKey || e.ctrlKey || e.altKey) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  if (e.repeat) return; I.keys.add(e.code); setDev('key'); const n = keyEvent(e.code); if (n) press(n);
});
addEventListener('keyup', e => I.keys.delete(e.code));
const letGo = () => { I.keys.clear(); I.mouse = 0; I.drag = false; if (typeof Touch !== 'undefined') Touch.release(); };
addEventListener('blur', letGo); document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); });
function wantLock() {
  if (I.touch || lockBlocked || document.pointerLockElement === canvas) return; lockWanted = true;
  try { const p = canvas.requestPointerLock({ unadjustedMovement: false }); if (p && p.catch) p.catch(() => { lockWanted = false; clearTimeout(wantLock.t); if ((wantLock.n = (wantLock.n || 0) + 1) < 4) wantLock.t = setTimeout(() => { if (playing() && !I.locked) wantLock(); }, 700); }); /* right after Escape the browser says no for a second: ask again */ } catch { lockBlocked = true; lockWanted = false; }
}
document.addEventListener('pointerlockerror', () => { lockWanted = false; I.lockN = (I.lockN || 0) + 1; if (I.lockN > 3) lockBlocked = true; });
document.addEventListener('pointerlockchange', () => { const on = document.pointerLockElement === canvas; if (I.locked && !on && lockWanted && playing()) Game.settings(true); I.locked = on; if (on) { lockWanted = true; I.lockN = 0; wantLock.n = 0; } else I.mouse = 0; });
canvas.addEventListener('pointerdown', e => { if (!playing() || e.pointerType === 'touch') return; setDev('key'); if (Game.state === 'photo' && I.locked) { press('shoot'); return; } if (!I.locked) { if (!lockBlocked) wantLock(); I.drag = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } if (!lockBlocked) return; } });
// I.mouse is what the browser calls `buttons`: 1 left, 2 right, 4 middle. Control and a click is the right button of a one-button mouse
const held = e => { const b = e.buttons; return e.ctrlKey && b & 1 ? b & ~1 | 2 : b; };
addEventListener('mousedown', e => { if (!playing() || !I.locked && !lockBlocked || e.target !== canvas) return; I.mouse = held(e); if (e.button === 0 && !e.ctrlKey) press('fire'); if (e.button === 2 || e.button === 0 && e.ctrlKey) press('aim'); if (e.button === 1) { press('melee'); e.preventDefault(); } });
addEventListener('mouseup', e => { I.mouse &= held(e); });
addEventListener('pointerup', e => { if (e.pointerType !== 'touch') I.drag = false; });
addEventListener('pointermove', e => { if (!playing() || e.pointerType === 'touch') return; if (I.locked || I.drag) { const k = store.s.sens / 100 * .0022 * aimSlow(); let dx = e.movementX || 0, dy = e.movementY || 0; if (Math.abs(dx) > 300 || Math.abs(dy) > 300) dx = dy = 0; I.lx += dx * k; I.ly += dy * k * (store.s.inv ? -1 : 1); if (dx || dy) { I.idle = 0; setDev('key'); } } });
canvas.addEventListener('contextmenu', e => e.preventDefault());
// the wheel: one notch is one thing further, whatever a notch is worth on this mouse; a long stroke on a trackpad goes on at a steady pace
const Wh = { t: -1e9, sum: 0, last: -1e9 };
addEventListener('wheel', e => {
  if (!playing()) return; e.preventDefault(); const d = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1); if (!d) return; setDev('key');
  if (Game.state === 'photo') { Game.zoom(Math.exp(d * .001)); return; } if (ctx() === 'drive') { Cam.zoom = clamp(Cam.zoom * Math.exp(d * .001), .55, 1.9); return; }
  const n = performance.now(), fresh = n - Wh.t > 130 || d * Wh.sum < 0; Wh.t = n; Wh.sum = fresh ? d : Wh.sum + d; if (fresh ? n - Wh.last > 70 : Math.abs(Wh.sum) > 110 && n - Wh.last > 170) { Wh.last = n; Wh.sum = d > 0 ? 1e-6 : -1e-6; press(d > 0 ? 'next' : 'prev'); }
}, { passive: false });
// looking down a sight slows every way of looking alike
const aimSlow = () => typeof Hand !== 'undefined' ? Hand.slow : 1;

// ---------- the controller ----------
const Pad = (() => {
  // what each place on the controller is for; the player may put any of them somewhere else
  const ROLES = ['Jump, rise, handbrake', 'Run, sink, crouch', 'Use, reload', 'Call the car, change weapon', 'Previous item, gear down, throw', 'Next item, gear up, dream power', 'Brake, aim', 'Go, fire', 'Photograph, score', 'Menu', 'Run', 'Camera, strike', 'Lamps, reward', 'Empty hands', 'Start the run again', 'Replay'];
  const XB = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', '↑', '↓', '←', '→'], PS = ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', '↑', '↓', '←', '→'], NS = ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'L3', 'R3', '↑', '↓', '←', '→'];
  let names = XB, gp = null, rest = null, id = '', hot = 0, learn = null; const was = [], nav = { x: 0, y: 0, t: 0 };
  const st = { b: new Array(17).fill(0), ax: [0, 0, 0, 0] };
  const dead = (x, y, d) => { const l = Math.hypot(x, y); if (l < d) return [0, 0]; const k = Math.min(1, (l - d) / (.97 - d)) / l; return [x * k, y * k]; }; // round, so that slow diagonals stay diagonal
  function find() { let best = null; try { for (const g of navigator.getGamepads?.() || []) if (g && g.connected && g.axes.length >= 2 && (!best || g.timestamp > best.timestamp && (g.mapping === 'standard' || best.mapping !== 'standard'))) best = g; } catch { /* not allowed here */ } return best; }
  function meet(g) { id = g.id; const s = id.toLowerCase(); names = /054c|dualsense|dualshock|playstation|ps[345]|^wireless controller/.test(s) ? PS : /057e|nintendo|joy-con|pro controller/.test(s) ? NS : XB; rest = g.axes.map(v => v); was.length = 0; hot = 0; }
  // a controller the browser does not know by name still has sticks and triggers; what rests at the end of its way is a trigger
  function raw(g) {
    const v = i => g.buttons[i]?.value ?? 0; if (g.mapping === 'standard') { for (let i = 0; i < 17; i++) st.b[i] = v(i); return [g.axes[0], g.axes[1], g.axes[2] || 0, g.axes[3] || 0]; }
    const tr = [], sx = []; g.axes.forEach((a, i) => { if (i < 2) return; if (rest[i] < -.8) tr.push(i); else if (Math.abs(rest[i]) < .5 && sx.length < 2) sx.push(i); }); const dual = names === PS && g.buttons.length >= 13; const m = dual ? [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
    for (let i = 0; i < 16; i++) st.b[i] = v(m[i]); if (tr.length > 1) { st.b[6] = (g.axes[tr[0]] + 1) / 2; st.b[7] = (g.axes[tr[1]] + 1) / 2; }
    if (g.axes.length >= 8 && g.buttons.length < 14) { st.b[14] = g.axes[6] < -.5 ? 1 : 0; st.b[15] = g.axes[6] > .5 ? 1 : 0; st.b[12] = g.axes[7] < -.5 ? 1 : 0; st.b[13] = g.axes[7] > .5 ? 1 : 0; } return [g.axes[0], g.axes[1], g.axes[sx[0]] || 0, g.axes[sx[1]] || 0];
  }
  const EV = { drive: { 0: 'jump', 1: 'shift', 2: 'use', 3: 'call', 4: 'down', 5: 'up', 8: 'photo', 11: 'view', 12: 'lamps', 14: 'again', 15: 'replay' }, foot: { 0: 'jump', 1: 'shift', 2: 'use', 3: 'call', 4: 'prev', 5: 'next', 7: 'fire', 8: 'photo', 11: 'view', 12: 'throw', 13: 'empty', 14: 'time', 15: 'replay' }, dust: { 0: 'jump', 1: 'crouch', 2: 'reload', 3: 'next', 4: 'throw', 5: 'special', 7: 'fire', 8: 'score', 11: 'melee', 12: 'streak', 13: 'use', 14: 'prev', 15: 'next' } };
  let yHeld = 0; // the button that calls the car opens the garage when it is held
  function read(dt) {
    const g = find(); if (!g) { if (gp) { gp = null; if (I.pad) { setDev(COARSE ? 'touch' : 'key'); if (Game.state === 'play') { Game.settings(true); } } } return; }
    if (!gp || g.id !== id) meet(g); gp = g; const S = store.s, ax = raw(g), map = S.padMap || []; const src = st.b.slice(); const b = i => src[map[i] ?? i] || 0;
    if (learn) { const i = src.findIndex((v, i) => v > .6 && !was['r' + i] && i < 16); src.forEach((v, i) => { was['r' + i] = v > .5; }); if (i >= 0) { const f = learn; learn = null; f(i); for (let k = 0; k < 17; k++) was[k] = true; } return; } src.forEach((v, i) => { was['r' + i] = v > .5; });
    const sw = S.padHand === 'left', dz = S.padDead / 100, [mx, my] = dead(ax[sw ? 2 : 0], ax[sw ? 3 : 1], dz), [rx, ry] = dead(ax[sw ? 0 : 2], ax[sw ? 1 : 3], dz * .85);
    if (Math.abs(mx) + Math.abs(my) > .12 || Math.abs(rx) + Math.abs(ry) > .12 || src.some(v => v > .35)) { setDev('pad'); I.idle = 0; }
    if (playing()) {
      if (mx || my) { I.mx = mx; I.my = -my; I.steer = -mx; I.analog = true; } const drive = P.mode === 'drive' && ctx() !== 'dust';
      if (b(7) > .04) { I.thr = b(7); I.analog = true; } if (b(6) > .04) I.brk = b(6); if (!drive) { I.fire ||= b(7) > .35; I.aim ||= b(6) > .30; }
      // look: a curve that is gentle in the middle, and a little more once the stick has been held right over
      const l = Math.hypot(rx, ry), pw = { even: 1, soft: 1.8, fine: 2.6 }[S.padCurve] || 1.8; hot = l > .96 ? Math.min(1, hot + dt * 2.6) : Math.max(0, hot - dt * 6); if (l > 0) { const k = Math.pow(Math.min(l, 1), pw) / l * S.padSens / 100 * 2.75 * (1 + .45 * hot) * dt * aimSlow(); I.lx += rx * k; I.ly += ry * k * .72 * (S.padInv ? -1 : 1); I.stickLook = l; } else I.stickLook = 0;
      I.jump ||= b(0) > .5; if (b(10) > .5) I.run = true; if (Math.hypot(mx, my) < .5) I.run = false; if (ctx() !== 'dust') I.shift ||= b(1) > .5; I.shift ||= !!I.run && !drive; I.crouchPad = b(1) > .5; I.photoRoll = b(5) - b(4);
    }
    const m = EV[ctx()], ui = !playing();
    for (let i = 0; i < 17; i++) { const on = b(i) > (i === 6 || i === 7 ? .35 : .5); if (on && !was[i]) { if (ui) Nav.button(i); else if (i === 9) Game.settings(true); else { let n = m[i]; if (n === 'use' && ctx() === 'foot' && typeof Hand !== 'undefined' && Hand.armed && !Game.can()) n = 'reload'; if (n === 'replay' && ctx() === 'foot' && Open.near()) n = 'open'; if (Game.state === 'photo') n = { 2: 'shoot', 8: 'photo' }[i]; if (n === 'call') yHeld = .001; else if (n) press(n); } } if (yHeld && ((m[i] === 'call') || i === 16)) { if (m[i] === 'call' && !on) { press('call'); yHeld = 0; } } was[i] = on; } if (yHeld && (yHeld += dt) > .45) { yHeld = 0; if (!ui) press('yard'); }
    if (ui) { const x = Math.abs(ax[0]) > .55 ? Math.sign(ax[0]) : (b(15) > .5) - (b(14) > .5), y = Math.abs(ax[1]) > .55 ? Math.sign(ax[1]) : (b(13) > .5) - (b(12) > .5); nav.t -= dt; if (x !== nav.x || y !== nav.y) { nav.t = .38; nav.x = x; nav.y = y; if (x || y) Nav.move(x, y); } else if ((x || y) && nav.t <= 0) { nav.t = .11; Nav.move(x, y); } if (Math.abs(ry) > .2) Nav.scroll(ry * 900 * dt); }
  }
  addEventListener('gamepadconnected', e => { meet(e.gamepad); setTimeout(() => { if (typeof Courses !== 'undefined' && playing()) Courses.say('Controller ready', nice(), 2.2); Game.paint?.(); }, 50); }); addEventListener('gamepaddisconnected', () => Game.paint?.());
  const nice = () => names === PS ? 'PlayStation layout' : names === NS ? 'Nintendo layout' : gp && gp.mapping !== 'standard' ? 'Unknown make: every button can be set in the menu' : 'Xbox layout';
  // a push in the hands: how hard (0-1) and for how long
  function rumble(k, ms = 90, sharp = .5) { if (store.s.vib === false) return; if (I.pad && gp?.vibrationActuator?.playEffect) { try { gp.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: clamp(k * (1 - sharp * .6)), weakMagnitude: clamp(k * (.4 + sharp)) })?.catch?.(() => {}); } catch { /* it cannot */ } } else if (I.touch && k > .25 && navigator.vibrate) { try { navigator.vibrate(Math.min(60, ms * .5)); } catch { /* it cannot */ } } }
  return { read, rumble, ROLES, get on() { return !!gp; }, nice, name: i => { const m = store.s.padMap || []; return names[m[i] ?? i]; }, raw: i => names[i], learn: f => { learn = f; }, get learning() { return !!learn; } };
})();
const rumble = Pad.rumble;

// ---------- moving about in a menu without a mouse ----------
const Nav = (() => {
  const root = () => [...document.querySelectorAll('[data-layer]')].filter(e => e.offsetParent !== null || e.classList.contains('on')).pop() || document.getElementById('panel');
  const list = () => [...root().querySelectorAll('button,input,a[href],[tabindex="0"]')].filter(e => !e.disabled && e.offsetParent !== null);
  const mid = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  const cur = () => { const a = document.activeElement; return a && root().contains(a) ? a : null; }, take = e => { if (!e) return; e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); Snd.tick?.(); };
  function move(x, y) {
    if (Game.state === 'title') { const l = [...document.querySelectorAll('#games a')], k = l.indexOf(document.activeElement); if (y < 0) { document.activeElement?.blur(); return; } l[k < 0 ? 0 : (k + (x || 0) + l.length) % l.length]?.focus(); return; } const a = cur(), L = list(); if (!a) { take(root().querySelector('.main') || L[0]); return; }
    if (x && a.type === 'range') { const st = (a.max - a.min) / 20; a.value = +a.value + x * st; a.dispatchEvent(new Event('input', { bubbles: true })); a.dispatchEvent(new Event('change', { bubbles: true })); return; }
    const m = mid(a); let best = null, bd = 1e9; for (const e of L) { if (e === a) continue; const q = mid(e), dx = q.x - m.x, dy = q.y - m.y; const f = x ? dx * x : dy * y, s = x ? Math.abs(dy) : Math.max(0, Math.abs(dx) - (m.w + q.w) / 2); if (f < 4 || x && s > (m.h + q.h) / 2) continue; const d = f + s * 2.2; if (d < bd) { bd = d; best = e; } } take(best);
  }
  function button(i) { if (Game.state === 'title') { if (i === 0 && document.activeElement?.dataset?.game) document.activeElement.click(); else if (i === 0 || i === 9) Game.begin(); return; } if (Game.state !== 'panel') return; if (i === 0) { const a = cur(); if (a) a.click(); else move(0, 1); } else if (i === 1 || i === 9) Game.back(); else if (i === 4 || i === 5) { const T = [...root().querySelectorAll('[role=tab]')].filter(e => e.offsetParent !== null), k = T.findIndex(e => e.getAttribute('aria-selected') === 'true'); if (T.length) { const e = T[(k + (i === 5 ? 1 : -1) + T.length) % T.length]; e.click(); take(e); } } }
  return { move, button, scroll(d) { const s = root().querySelector('.scroll') || root(); s.scrollTop += d; }, root };
})();

function readInput(dt) {
  const k = c => I.keys.has(c) ? 1 : 0; let x = k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft'), y = k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown');
  I.steer = -x; I.thr = Math.max(0, y); I.brk = Math.max(0, -y); I.analog = false; I.jump = !!k('Space'); I.shift = !!(k('ShiftLeft') || k('ShiftRight')); I.crouch = !!(k('KeyZ') || ctx() === 'dust' && k('KeyC')); I.crouchPad = I.sink = false; I.photoRoll = k('KeyR') - k('KeyF');
  I.fire = !!(I.mouse & 1); { const m = !!(I.mouse & 2); if (store.s.aimBtn === 'press') { if (took('aim')) I.aimOn = !I.aimOn; if (I.shift || ctx() === 'drive') I.aimOn = false; } else { I.aimOn = m; took('aim'); } I.aim = !!I.aimOn; }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } I.mx = x; I.my = y;
  Touch.read(dt); Pad.read(dt); I.crouch ||= I.crouchPad;
  if (I.ev.length > 12) I.ev.length = 0; I.idle += dt; I.idleLook = I.lx || I.ly ? 0 : (I.idleLook || 0) + dt; if (I.mx || I.my || I.jump || I.fire) I.idle = 0;
}
