for (const [key, g0] of chunks) { const g = Endless.split(key, g0); if (!g) continue; const m = addStatic(g, { pad: 40 }); if (m && m.geometry.boundingSphere.center.x < -225) westChunks.push(m); }
Endless.mount(); Endless.guest(townTrees, 420); Roads.mount(); bakeLamps(); Endless.walls();
// ---------- the town and the coast, seen from the hills: what stands behind a ridge is not drawn ----------
const Distant = (() => {
  const L = []; let at = 0, all = true; for (const m of scene.children) { if (!m.isMesh || m.isInstancedMesh || m.matrixAutoUpdate || m.userData.tile && (m.position.x || m.position.z) || m.parent !== scene) continue; const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox(); const s = g.boundingSphere, b = g.boundingBox; if (!(s.radius < 160) || s.center.x < -640 || b.max.y > 170) continue; L.push({ m, k: m.layers.mask, x: s.center.x, z: s.center.z, r: s.radius, top: b.max.y, on: true }); }
  const clearTo = (c, x, y, z) => { const n = 26; for (let i = 1; i < n; i++) { const t = i / n * .94, X = c.x + (x - c.x) * t, Z = c.z + (z - c.z) * t; if (terrainY(X, Z) > c.y + (y - c.y) * t + 1) return false; } return true; };
  const put = (o, on) => { if (o.on !== on) { o.on = on; o.m.layers.mask = on ? o.k : 0; } };
  // three points along the skyline of each piece; one that can be seen is enough
  const seen = (o, c) => { const dx = o.x - c.x, dz = o.z - c.z, d = Math.hypot(dx, dz); if (d < o.r + 260) return true; const px = -dz / d * o.r * .8, pz = dx / d * o.r * .8; return clearTo(c, o.x, o.top, o.z) || clearTo(c, o.x + px, o.top, o.z + pz) || clearTo(c, o.x - px, o.top, o.z - pz); };
  function update(c, jump) { const west = c.x < -430 && c.y > -4 && c.y < 210 && U.uFold.value < .01; if (!west) { if (!all) { for (const o of L) put(o, true); all = true; } return; } const k = all || jump ? L.length : 14; all = false; for (let i = 0; i < k; i++) { const o = L[at = (at + 1) % L.length]; put(o, seen(o, c)); } }
  const away = []; lean.push((on, c) => { if (on) { if (!all) for (const o of L) if (o.on && Math.hypot(o.x - c.x, o.z - c.z) - o.r > 120) { o.m.layers.mask = 0; away.push(o); } } else { for (const o of away) o.m.layers.mask = o.k; away.length = 0; } });
  return { update, L };
})();
