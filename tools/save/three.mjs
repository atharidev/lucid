// The fingerprint of the picture engine that src/shell.html asks for, written to three.json: node tools/save/three.mjs
import fs from 'node:fs'; import crypto from 'node:crypto'; const at = /"three":"([^"]+)"/.exec(fs.readFileSync(new URL('../../src/shell.html', import.meta.url), 'utf8'))[1], b = Buffer.from(await (await fetch(at)).arrayBuffer());
fs.writeFileSync(new URL('three.json', import.meta.url), JSON.stringify({ at, print: [crypto.createHash('sha256').update(b).digest('hex').slice(0, 24), b.length] })); console.log(at, b.length);
