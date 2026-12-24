Places.here();
// ---------- the highlands west of town: eight by eight tiles, coarser the further away they are ----------
const West = (() => {
  const CX = 9, CZ = 8, seg = 80, n = seg + 1, group = new THREE.Group(), tiles = []; scene.add(group);
  const index = s => { const m = seg / s, ix = new Uint32Array(m * m * 6); let w = 0; for (let j = 0; j < seg; j += s) for (let i = 0; i < seg; i += s) { const k = j * n + i, a = k + s, b = k + n * s, c = b + s; ix[w++] = k; ix[w++] = b; ix[w++] = a; ix[w++] = a; ix[w++] = b; ix[w++] = c; } // a skirt hides the seams between coarse and fine
    return new THREE.BufferAttribute(ix, 1); };
  const IX = [index(1), index(2), index(5)];
  for (let cz = 0; cz < CZ; cz++) for (let cx = 0; cx < CX; cx++) {
    const pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3); let q = 0; const H = (i, j) => HW_[clamp(j, 0, TN - 1) * WN + clamp(i, 0, WN - 1)];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++, q += 3) { const gi = cx * seg + i, gj = cz * seg + j; pos[q] = WX0 + gi * TS; pos[q + 1] = H(gi, gj); pos[q + 2] = TZ0 + gj * TS; const a = H(gi - 1, gj) - H(gi + 1, gj), b = H(gi, gj - 1) - H(gi, gj + 1), l = Math.hypot(a, 5, b); nor[q] = a / l; nor[q + 1] = 5 / l; nor[q + 2] = b / l; }
    const P = new THREE.BufferAttribute(pos, 3), N = new THREE.BufferAttribute(nor, 3); const g = IX.map(ix => { const g = new THREE.BufferGeometry(); g.setAttribute('position', P); g.setAttribute('normal', N); g.setIndex(ix); return g; }); g[0].computeBoundingSphere(); g[0].computeBoundingBox(); g[1].boundingBox = g[2].boundingBox = g[0].boundingBox; g[1].boundingSphere = g[2].boundingSphere = g[0].boundingSphere;
    const m = new THREE.Mesh(g[0], terrainMat); m.matrixAutoUpdate = false; m.renderOrder = 2; group.add(m); tiles.push({ m, g, x: WX0 + (cx + .5) * seg * TS, z: TZ0 + (cz + .5) * seg * TS }); }
  function update(c) { const on = c.x < 260 && c.y > -4 && !U.uCityW.value.x; group.visible = on; if (on) for (const t of tiles) { const d = Math.max(Math.abs(t.x - c.x), Math.abs(t.z - c.z)); t.m.geometry = t.g[d < 330 ? 0 : d < 700 ? 1 : 2]; } }
  return { update, tiles, group };
})();
Places.here('hills');
