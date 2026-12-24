// ---------- the loop ----------
applyDensity(); buildTargets(true);
let aspectW = 0; function resize() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); buildTargets(false); Game.rest(); }
addEventListener('resize', resize); resize();
let lost = 0; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = 1; }); canvas.addEventListener('webglcontextrestored', () => { if (lost) location.reload(); }); // the graphics card was taken away and given back: begin again rather than show black
const goWord = () => Arcade.from ? I.touch ? 'Tap to come back' : I.pad ? `Press ${Pad.name(0)} to come back` : 'Click to come back' : I.touch ? 'Tap to fall asleep' : I.pad ? `Press ${Pad.name(0)} to fall asleep` : 'Click to fall asleep'; let warm = false, warmN = 0; let last = performance.now(), acc = 0, simT = 0; const H = 1 / 120, rp = V3(), keyDir = V3(), wind = V3();
const seenFrom = V3();
function atmosphere(dt) {
  const c = camera.position, n = nightAt(c.x, c.y), s = spaceAt(c.y); U.uNight.value = n; U.uSpace.value = s;
  const w = waterAt(c, simT); U.uUnder.value = w > -1e8 && c.y < w ? 1 : 0; U.uDeepStar.value = s > .5 ? 0 : sstep(-150, -195, c.y);
  Clock.update(dt); U.uCloudFog.value = Math.exp(-Math.pow((c.y - CLOUD_Y) / 11, 2)); cloudMesh.visible = c.y > 20 && !U.uUnder.value; cloudMesh.renderOrder = c.y > CLOUD_Y ? 75 : 60; farFloor.visible = c.y > 2; poolMesh.visible = s > .2;
  waterU.uC.value.set(c.x, c.z); waterMesh.visible = s < .6; Scenic.cull(c, U.uUnder.value, s); Distant.update(c, c.distanceToSquared(seenFrom) > 900); seenFrom.copy(c);
  keyDir.copy(U.uSunDir.value).lerp(U.uMoonDir.value, nightAt(P.pos.x, P.pos.y)).normalize();
  const f = finalMat.uniforms, un = U.uUnder.value; f.uExpo.value = damp(f.uExpo.value, un ? lerp(1.15, 1.5, sstep(-10, -120, c.y)) : lerp(lerp(lerp(.92, 1.55, n), 0.79, TOD.k * TOD.z * (1 - n)), 1.35, s), 2, dt); { const v = P.vel.z, ahead = Math.abs(v) > 2 ? clamp(v * 1.1, -34, 34) : 0, tn = tunAt(c.x, c.y, c.z) * tunAt(c.x, c.y, clamp(c.z + ahead, 0, 900)); if (tn > 0) f.uExpo.value = damp(f.uExpo.value, 1.35, 3 * tn, dt); } f.uUnderW.value = un; f.uNightW.value = n; f.uSpaceW.value = s;
  { const g = U.uGlowC.value, d = clamp(1 - n); if (un) g.set(.34, .95, 1.02); else { g.set(lerp(.50, 1.30, d), lerp(.68, .98, d), lerp(1.12, .66, d)); if (s > 0) { g.x = lerp(g.x, .82, s); g.y = lerp(g.y, .80, s); g.z = lerp(g.z, 1.3, s); } } g.multiplyScalar(1 / f.uExpo.value); }
  f.uSeat.value = damp(f.uSeat.value, P.mode === 'drive' && Cam.view === 1 && Game.state !== 'photo' ? 1 : 0, 4, dt); P.lens = damp(P.lens, 0, 1.4, dt); f.uFade.value = 0; f.uLens.value = un ? 0 : P.lens;
}
let mirCar = null; const seatOf = () => { const c = P.mode === 'drive' && Cam.view === 1 && Q.mirrors !== 0 ? Garage.cur.m : null; if (mirCar && mirCar !== c) mirCar.cu.uMirK.value = 0; return mirCar = c; }; // whose mirrors are alive
function tick(now) {
  requestAnimationFrame(tick); let dt = Math.min(.1, (now - last) / 1000); last = now; frame(dt);
}
function frame(raw) {
  if (Dust.on) return Dust.frame(raw);
  readInput(raw); if (Game.pilot) Game.pilot(raw); Game.keys(raw); Sight.paint(); Game.pace(raw); const dt = Game.frozen ? 0 : raw * Signs.pace; acc = Math.min(acc + dt, .1); let n = 0;
  if (Replay.on) { simT += acc; acc = 0; P.prev.copy(P.pos); P.pos.copy(Car.pos); P.pos.y -= Car.C.cg; P.vel.copy(Car.vel); P.speed = Car.S.speed; P.yaw = P.pyaw = Car.yaw; } while (acc >= H) { acc -= H; simT += H; n++; const drive = P.mode === 'drive'; Garage.mute(true); Car.step(H, simT); Garage.mute(false); if (drive) { P.prev.copy(P.pos); P.pos.copy(Car.pos); P.pos.y -= Car.C.cg; P.vel.copy(Car.vel); P.speed = Car.S.speed; P.yaw = P.pyaw = Car.yaw; P.inKon = -1; P.grounded = Car.S.grounded > .5; } else stepPlayer(H, simT); }
  if (n) I.ev.length = 0; if (dt > 0) { Endless.cross(dt); Gates.cross(dt); Arcade.cross(dt); }
  const al = acc / H; U.uTime.value = simT + acc; Car.render(dt, al); Garage.render(dt); Endless.update(camera.position); West.update(camera.position); Roads.update(camera.position); Trackside.update(camera.position, dt); Woods.update(camera.position); Replay.rec(dt); Courses.step(dt); Traffic.step(dt * Signs.world); Crowd.step(dt * Signs.world); Meet.step(dt); if (P.mode === 'drive') rp.copy(Car.iPos).setY(Car.iPos.y - Car.C.cg); else rp.lerpVectors(P.prev, P.pos, al); const yaw = P.pyaw + wrapPi(P.yaw - P.pyaw) * al;
  updateCamera(raw, rp, yaw); U.uFocus.value.copy(rp); atmosphere(dt);
  const under = P.mode === 'swim'; wind.set(under ? 0 : -1.1 + noise2(simT * .3, 3) * 1.6, 0, under ? 0 : .5 + noise2(simT * .27, 8) * 1.3); if (P.inKon >= 0) wind.set(0, 0, 0);
  if (P.mode !== 'drive' && dt > 0) Dreamer.update(dt, rp, { speed: P.speed, mode: P.mode, grounded: P.grounded, under, yaw, pitch: P.pitch, roll: P.roll, turn: P.turn, wind, groundY: P.gy, reach: clamp(P.speed / 2.2) });
  Dreamer.dress(); Opening.update(dt); Dream.update(dt); Signs.update(dt); Konbini.update(dt, rp); Fx.step(dt * Signs.world, camera.position); trail.flush(rp); Snd.update(raw, U.uTime.value); Game.hint(raw);
  Range.step(dt); Gates.draw(dt); Arcade.step(dt);
  renderFrame(rp, keyDir, U.uSpace.value > .5 ? (Math.hypot(rp.x - POOL.x, rp.z - POOL.z) < 90 && camera.position.y > POOL.y ? POOL.y : null)  : U.uUnder.value || camera.position.x < -520 || wetAt(camera.position.x, camera.position.y, camera.position.z) < .02 && P.inKon < 0 ? null : CITY_Y, seatOf()); if (Hand.snap) { Hand.snap = false; const c = document.createElement('canvas'), w = 420, h = 280, r = canvas.width / canvas.height, e = document.getElementById('print'); c.width = w; c.height = h; const sw = r > 1.5 ? canvas.height * 1.5 : canvas.width, sh = sw / 1.5; c.getContext('2d').drawImage(canvas, (canvas.width - sw) / 2, (canvas.height - sh) / 2, sw, sh, 0, 0, w, h); e.replaceChildren(c); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); } if (Game.shot) Game.savePhoto(); if (DEBUG) { L.calls = renderer.info.render.calls; L.fps = L.fps * .95 + .05 / Math.max(dt, .001); L.ready = true; } if (!warm && ++warmN > 6) { warm = true; $('go').textContent = goWord(); $('title').classList.add('live'); }
}
if (DEBUG) window.L = { Dust, Prizes, Sands, Range, Glass, Runner, Hand, Arms, Guns, Shots, Till, Dreamt, Konbini, Goods, Geo, builtMat, builtMat2, Hands, Touch, Pad, Nav, Signs, GATE, ARCADE, Arcade, Scenic, Endless, Gates, Clock, LOOP, Distant, Trackside, Atlas, Woods, Courses, Replay, Shop, terrainN, Tracks, Roads, West, terrainY, groundAt, World, Meet, Traffic, Crowd, Mirrors, Badges, fps: 60, get rt() { return { main: rtMain, vol: rtVolB, bloom: rtBloom, cubeA, cubeB, planar: rtPlanar, cubeCam, plCam, CF, lastFace: ((cubeFace - 1) % 6 + 6) % 6, final: finalMat }; }, Snd, Dream, Car, CarModel, Garage, Fleet, Opening, FD, press, Motes, store, Dreamer, THREE, P, Cam, I, U, Q, Road, World, camera, scene, renderer, frame, Fx, Game, SITE, terrainY, groundAt, waterAt, trenchX, get t() { return simT; } };
// build every shader now, so nothing stutters the first time it comes into view
renderer.setRenderTarget(rtMain); const compiled = renderer.compileAsync(scene, camera).catch(() => {}); renderer.setRenderTarget(null);
$('title').addEventListener('click', Game.begin);
const KEEP = new URLSearchParams(location.search).has('title');
if (DEBUG && !KEEP) { $('title').style.display = 'none'; Game.state = 'play'; Opening.finish(true); }
// and send everything to the graphics card now, seen or not, so no corner of the dream has to be fetched the first time you look at it
function fetchAll() {
  const was = []; scene.traverse(o => { was.push(o, o.visible, o.frustumCulled); o.visible = true; o.frustumCulled = false; }); const m = camera.layers.mask; camera.layers.enableAll();
  renderShadow(P.pos, U.uMoonDir.value, 62); renderer.setRenderTarget(rtMain); renderer.render(scene, camera); renderer.setRenderTarget(null); camera.layers.mask = m;
  for (let i = 0; i < was.length; i += 3) { was[i].visible = was[i + 1]; was[i].frustumCulled = was[i + 2]; }
}
P.prev.copy(P.pos); Promise.all([compiled, Badges.load()]).then(() => { Arcade.wake(); fetchAll(); Dreamer.snap(); requestAnimationFrame(t => { last = t; tick(t); }); });
