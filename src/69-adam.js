// ---------- Adam's voice, now and then: where the Wake Up door is, and a question worth taking along. And strangers who call "Wake up!" as they turn to petals ----------
// The words live in wake/say/lines.json (docs/adam-lines.md to read and approve them). He only asks and invites; the answers, with their sources, are behind the door.
const Adam = (() => {
  const W = /*__ADAM__*/{ lines: [], shouts: [] }, S = store.s, $ = id => document.getElementById(id), box = $('adam'), said = Array.isArray(S.said) ? S.said : S.said = [], fresh = Date.now() - (S.saidAt || 0) > 3e5;
  let since = 0, next = fresh ? 70 : 240, calm = 0, asking = false, turn = said.length, count = 0, cryT = 0, last = '', warm = false, going = null;
  const may = () => Game.state === 'play' && !Dust.on && !Wake.on && !Arcade.busy && !Arcade.gone && !Replay.on && S.adam !== false && !document.hidden;
  const quiet = () => may() && !Opening.on && !Courses.run && !(I.fire && Arms.id) && !S.mute && S.vol > 0 && !$('toast').classList.contains('on') && !$('ask').classList.contains('on');
  function pick() { // before the door has been opened: where it is, and a question, in turn. Afterwards mostly questions
    const fits = l => (!l.when || l.when === P.mode) && (l.kind === 'ask' || l.kind === (S.woke ? 'after' : 'hint')), want = S.woke ? turn % 3 ? 'ask' : 'after' : turn % 2 ? 'ask' : 'hint';
    for (const kind of [want, 'ask', S.woke ? 'after' : 'hint']) { const all = W.lines.filter(l => l.kind === kind && fits(l)); let L = all.filter(l => !said.includes(l.id)); if (!L.length && all.length) { for (const l of W.lines) if (l.kind === kind && said.indexOf(l.id) >= 0 && said.indexOf(l.id) < said.length - 1) said.splice(said.indexOf(l.id), 1); L = all.filter(l => !said.includes(l.id)); } if (L.length) return kind === 'hint' ? L[0] : L[Math.floor(Math.random() * L.length)]; }
    return null;
  }
  const way = () => I.touch ? 'Menu, Places, takes you there' : I.pad ? 'The menu, Places, takes you there' : 'Esc, Places, takes you there';
  async function speak(l) {
    asking = true; const n = await Snd.speak(l.id, whole => { box.classList.remove('on'); going = null; next = since + 230 + Math.random() * 170; if (whole) { turn++; count++; if (!said.includes(l.id)) said.push(l.id); S.saidAt = Date.now(); store.save(); } }); asking = false;
    if (!n) { next = since + 25; return; } if (!Snd.mouth) return; going = l; box.children[1].textContent = l.text; box.children[2].textContent = l.kind === 'hint' ? way() : ''; box.classList.add('on');
  }
  function still() { Snd.still(); box.classList.remove('on'); }
  function step(dt) {
    cryT -= dt; if (Snd.mouth) { if (!may()) still(); return; } if (Game.state !== 'play' || Dust.on) { calm = 0; return; } since += dt; calm = quiet() ? calm + dt : 0;
    if (!warm && since > 6) { warm = true; for (const w of W.shouts) Snd.line(w[0]); }
    if (!asking && since > next && calm > 4 && count < 8) { const l = pick(); if (l) speak(l); else next = since + 60; }
  }
  // not everybody, never two at once, never over him
  function cry(p) { const c = camera.position, d = Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z), t = performance.now() / 1000; if (d > 60 || t < cry.t || Snd.mouth || Math.random() > (Dust.on ? .5 : .6)) return; cry.t = t + (Dust.on ? 3.5 : 1.8); const L = W.shouts.filter(w => w[0] !== last), w = L[Math.floor(Math.random() * L.length)]; if (!w) return; last = w[0]; cry.n++; Snd.cry(last, { x: p.x, y: p.y + 1.5, z: p.z }); }
  cry.t = 0; cry.n = 0;
  return { step, still, cry, W, get now() { return going; }, get since() { return since; }, set next(v) { next = v; }, pick };
})();
