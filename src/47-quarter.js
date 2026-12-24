// ---------- the quarter that closes the ring: tall offices west of the old ferry lot, so that the town can follow on from itself ----------
{
  const r = rng(9091), { building, row, slab, pole, wires, line, lampPost } = Scenic, Y = CITY_Y + .012, CB = CITY_Y + .15, z0 = LOOP.z0, W = [[-249, -287], [-293, -341.5], [-348.5, -397], [-403, -432]], rows = [[z0, -293], [-287, -241.5]], E2 = [[-290, 6], [-238, 7]];
  for (const [a, b] of W) for (const [c, d] of rows) { slab(b, c, a, d); const dep = (d - c) / 2 - .9, F = [6, 11], K = ['office', 'office', 'flat', 'shop', 'office']; row(b, a, d, 0, dep, CB, F, K); row(b, a, c, Math.PI, dep, CB, F, K); }
  // a few that stand high above the rest, with a red lamp for whatever flies at night
  const beacon = (x, y, z) => { const g = chunkOf(x, z); g.m(.4, .4, .42, { me: .5 }); g.cyl(x, y, z, .10, .05, 6, 6); g.m(1, .05, .03, { t: T_.neon, em: 8, seed: .85 }); g.box(x - .22, y + 5.8, z - .22, x + .22, y + 6.3, z + .22); };
  Scenic.beacon = beacon;
  for (const [x, z, yaw] of E2.flatMap(([z, w]) => { const o = []; for (let x = -262; x > -430; x -= 24.6) if (!NS.some(n => Math.abs(n[0] - x) < n[1] / 2 + .8)) o.push([x, z - w / 2 - .45, 1]); return o; })) { void yaw; pole(x, z, true); }
  for (const [z, w] of E2) { let p = null; for (let x = -262; x > -430; x -= 24.6) { if (NS.some(n => Math.abs(n[0] - x) < n[1] / 2 + .8)) continue; const q = [x, z - w / 2 - .45]; if (p) wires(p, q, true); p = q; } for (const s of [-1, 1]) line(-432, z + s * (w / 2 - .5) - .07, -249, z + s * (w / 2 - .5) + .07); }
  for (const [x, w] of NS) { if (x > -250) continue; let p = null; for (const z of [-332, -306, -274, -250]) { const q = [x + w / 2 + .45, z]; pole(...q, false); if (p) wires(p, q, false); p = q; } for (const [z, h] of E2) for (const s of [-1, 1]) for (let k = -w / 2 + .5; k < w / 2 - .4; k += .95) line(x + k, z + s * (h / 2 + 2.1) - 1.4, x + k + .5, z + s * (h / 2 + 2.1) + 1.4, Y + .004); }
  // the wide street along the seam, where the last house of the north looks at the first of the south
  for (const x of [-262, -276, -312, -328, -366, -384, -418]) lampPost(x, 246.6, CITY_Y, Math.PI, x % 3 === 0); for (let x = -120; x > -430; x -= 8) line(x - 4, 236.92, x, 237.08, Y, [.8, .62, .25]);
  // over the rails, and the rails themselves down to the seam
  for (const [z, w] of E2) { const g = chunkOf(RAIL, z); g.m(.16, .165, .17, { t: T_.concrete, ro: .5 }); g.box(RAIL - 5.6, CITY_Y + .02, z - w / 2, RAIL + 5.6, CITY_Y + .215, z + w / 2, 'nst'); World.add(RAIL - 5.6, 2, z - w / 2, RAIL + 5.6, CITY_Y + .205, z + w / 2, 'asphalt'); }
  { const g = chunkOf(RAIL, -340), a = z0, b = -330; g.m(.20, .19, .19, { t: T_.rock }); g.quad([RAIL - 5.4, CITY_Y + .06, b], [RAIL + 5.4, CITY_Y + .06, b], [RAIL + 5.4, CITY_Y + .06, a], [RAIL - 5.4, CITY_Y + .06, a]); for (let q = a; q < b; q += .75) for (const t of [-2.1, 2.1]) g.m(.17, .15, .14, { t: T_.concrete }).box(RAIL + t - 1.05, CITY_Y + .06, q, RAIL + t + 1.05, CITY_Y + .12, q + .24, 'nst'); g.m(.55, .52, .50, { me: .9, ro: .25 }); for (const t of [-2.1, 2.1]) for (const s of [-.535, .535]) g.box(RAIL + t + s - .035, CITY_Y + .1, a, RAIL + t + s + .035, CITY_Y + .22, b, 'ewt'); }
  Scenic.E2 = E2; void r; void building;
}
