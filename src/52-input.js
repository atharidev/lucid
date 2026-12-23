// ---------- keyboard, mouse, gamepad ----------
const I = { mx: 0, my: 0, lx: 0, ly: 0, thr: 0, brk: 0, steer: 0, jump: false, shift: false, analog: false, pad: false, ev: [], keys: new Set(), locked: false, drag: false, idle: 0, photoRoll: 0 };
const press = n => I.ev.push(n);
const took = n => { const i = I.ev.indexOf(n); if (i < 0) return false; I.ev.splice(i, 1); return true; };
const KEYEV = { KeyE: 'use', KeyC: 'call', KeyV: 'view', KeyP: 'photo', KeyM: 'mute', KeyR: 'up', KeyF: 'down', Space: 'jump', ShiftLeft: 'shift', ShiftRight: 'shift', Enter: 'shoot', KeyH: 'lamps', KeyT: 'time', KeyX: 'again', KeyB: 'replay' };
let lockWanted = false, lockBlocked = false;
const playing = () => Game.state === 'play' || Game.state === 'replay' || Game.state === 'photo';
addEventListener('keydown', e => {
  if (e.code === 'Escape' && playing() && !document.pointerLockElement) { Game.settings(true); e.preventDefault(); return; }
  if (e.code === 'Escape' && Game.state === 'panel') { Game.settings(false); return; }
  if (!playing() || e.metaKey || e.ctrlKey || e.altKey) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  if (e.repeat) return; I.keys.add(e.code); I.pad = false; if (KEYEV[e.code]) press(KEYEV[e.code]);
});
addEventListener('keyup', e => I.keys.delete(e.code));
addEventListener('blur', () => I.keys.clear());
function wantLock() {
  if (lockBlocked || document.pointerLockElement === canvas) return; lockWanted = true;
  try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => { lockBlocked = true; lockWanted = false; }); } catch { lockBlocked = true; lockWanted = false; }
}
document.addEventListener('pointerlockerror', () => { lockBlocked = true; lockWanted = false; });
document.addEventListener('pointerlockchange', () => { const on = document.pointerLockElement === canvas; if (I.locked && !on && lockWanted && playing()) Game.settings(true); I.locked = on; if (on) lockWanted = true; });
canvas.addEventListener('pointerdown', e => { if (!playing()) return; if (Game.state === 'photo' && I.locked) { press('shoot'); return; } if (!I.locked) { if (!lockBlocked && e.pointerType === 'mouse') wantLock(); I.drag = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } } });
addEventListener('pointerup', () => { I.drag = false; });
addEventListener('pointermove', e => { if (!playing()) return; if (I.locked || I.drag) { const k = store.s.sens / 100 * .0022; let dx = e.movementX || 0, dy = e.movementY || 0; if (Math.abs(dx) > 300 || Math.abs(dy) > 300) dx = dy = 0; I.lx += dx * k; I.ly += dy * k * (store.s.inv ? -1 : 1); if (dx || dy) I.idle = 0; } });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { if (Game.state === 'photo') { Game.zoom(Math.exp(e.deltaY * .001)); e.preventDefault(); } else if (playing()) { Cam.zoom = clamp(Cam.zoom * Math.exp(e.deltaY * .001), .55, 1.9); e.preventDefault(); } }, { passive: false });
const padWas = [];
function readInput(dt) {
  const k = c => I.keys.has(c) ? 1 : 0; let x = k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft'), y = k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown');
  I.steer = -x; I.thr = Math.max(0, y); I.brk = Math.max(0, -y); I.analog = false; I.jump = !!k('Space'); I.shift = !!(k('ShiftLeft') || k('ShiftRight'));
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } I.mx = x; I.my = y;
  let gp = null; try { for (const g of navigator.getGamepads?.() || []) if (g && g.connected && g.mapping === 'standard') { gp = g; break; } } catch { /* gamepads not allowed here */ }
  if (gp) {
    const dz = v => Math.abs(v) < .14 ? 0 : (v - Math.sign(v) * .14) / .86, ax = gp.axes.map(dz), b = i => gp.buttons[i]?.value || 0;
    if (ax.some(v => v) || gp.buttons.some(q => q.pressed)) { I.pad = true; I.idle = 0; }
    if (ax[0] || ax[1]) { I.mx = ax[0]; I.my = -ax[1]; I.steer = -ax[0]; I.analog = true; }
    if (b(7) > .03) I.thr = b(7); if (b(6) > .03) I.brk = b(6);
    const s = store.s.sens / 100 * 2.7 * dt; I.lx += ax[2] * Math.abs(ax[2]) * s; I.ly += ax[3] * Math.abs(ax[3]) * s * .8 * (store.s.inv ? -1 : 1);
    I.jump ||= !!b(0); I.shift ||= !!(b(1) || b(10));
    const map = { 0: 'jump', 1: 'shift', 2: 'use', 3: 'call', 4: 'down', 5: 'up', 8: 'photo', 9: 'panel', 11: 'view', 12: 'lamps', 14: 'again', 15: 'replay' };
    for (const i in map) { const on = !!b(i); if (on && !padWas[i]) { if (map[i] === 'panel') Game.settings(Game.state !== 'panel'); else if (playing()) press(map[i]); } padWas[i] = on; }
  }
  if (I.ev.length > 12) I.ev.length = 0; I.idle += dt; I.idleLook = I.lx || I.ly ? 0 : (I.idleLook || 0) + dt; if (x || y || I.jump) I.idle = 0;
}
