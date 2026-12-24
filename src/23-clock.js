// ---------- the hour and the weather ----------
// 'dream' keeps the world as it was dreamt: night in the city, sunset on the beach. Any other choice gives the whole world one hour.
const Clock = (() => {
  const HOUR = { noon: 12.6, sunset: 17.35, night: 23.5 }, TIMES = ['dream', 'noon', 'sunset', 'night', 'cycle'], D0 = U.uSunDir.value.clone(), C0 = U.uSunCol.value.clone(), WHITE = V3(3.55, 3.30, 2.95), d = V3(); let first = true, over = null; // over: the hour that belongs to the far side of a gate
  const settle = () => { const e = Math.sin((TOD.h - 6) / 12 * Math.PI); TOD.n = 1 - sstep(-.13, .06, e); TOD.z = sstep(.12, .60, e); return e; };
  // sun, colour and hour as the shaders get them
  function put(k, h) { const e = Math.sin((h - 6) / 12 * Math.PI), n = 1 - sstep(-.13, .06, e), z = sstep(.12, .60, e), a = (h - 6) / 12 * Math.PI; d.set(-Math.cos(a), Math.max(e, .02) + .06, .27).normalize(); U.uSunDir.value.copy(D0).lerp(d, k).normalize(); U.uSunCol.value.copy(C0).lerp(WHITE, z * k); U.uTod.value.set(k, n, z, h); return { k, n, z }; }
  // how it is over there, for a look through a gate; and back again
  const look = h => store.s.time !== 'dream' ? put(TOD.k, TOD.h) : h === null ? put(0, TOD.h) : put(1, h), back = () => put(TOD.k, TOD.h);
  function set(h, now) { over = h; if (now && store.s.time === 'dream') { if (h !== null) TOD.h = h; TOD.k = h === null ? 0 : 1; settle(); put(TOD.k, TOD.h); } }
  function update(dt) {
    const s = store.s, t = s.time, own = t !== 'dream' || over !== null, wet = s.sky !== 'dream';
    if (t === 'cycle') TOD.h = (TOD.h + dt / 30) % 24; // a day in twelve minutes
    else if (own) { const g = ((t === 'dream' ? over : HOUR[t]) - TOD.h + 36) % 24 - 12, st = 3.2 * dt; TOD.h = (TOD.h + (first || TOD.k < .02 ? g : clamp(g, -st, st)) + 24) % 24; }
    TOD.k = first ? +own : damp(TOD.k, own ? 1 : 0, 1.6, dt); TOD.wk = first ? +wet : damp(TOD.wk, wet ? 1 : 0, 1.6, dt); TOD.w = first ? +(s.sky === 'rain') : damp(TOD.w, s.sky === 'rain' ? 1 : 0, s.sky === 'rain' ? .5 : .22, dt);
    if (TOD.k < .001) TOD.k = 0; if (TOD.k > .999) TOD.k = 1; if (TOD.w < .004) TOD.w = 0; if (TOD.wk < .001) TOD.wk = 0; first = false;
    settle(); put(TOD.k, TOD.h); U.uWet.value.set(TOD.wk, TOD.w);
  }
  return { update, put, look, back, set, get over() { return over; }, TIMES, HOUR };
})();
