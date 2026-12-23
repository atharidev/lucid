const westChunks = []; // these can be folded into the sky, so they are never culled while that happens
for (const [, g] of chunks) { const m = addStatic(g, { pad: 40 }); if (m && m.geometry.boundingSphere.center.x < -225) westChunks.push(m); }
bakeLamps();
