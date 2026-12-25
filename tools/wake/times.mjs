// When each word of the spoken lines is said, taken from the voice model itself: node tools/wake/times.mjs <kokoro-js package> <model that also gives /encoder/Clip_output_0>
// Writes wake/voice/times.json; tools/wake/page.mjs puts it into wake/words.js. The sound files are not touched.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { setup } from './voice.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), { speak, say, lines } = await setup(process.argv[2], process.argv[3]), out = {};
for (const [f, text] of lines) { const words = text.split(/\s+/), ph = await speak(text), { a, i, j, dur } = await say(ph), groups = ph.split(' ');
  if (!dur || dur.length !== [...ph].length + 2) throw new Error(f + ': ' + (dur && dur.length) + ' lengths for ' + [...ph].length + ' sounds');
  const cut = Math.max(0, i - 1200) / 24000; let t = dur[0], c = 1; const G = groups.map(g => { const n = [...g].length, s = t; for (let k = 0; k < n; k++) t += dur[c++]; const e = t; if (c < dur.length - 1) t += dur[c++]; return [s * .025 - cut, e * .025 - cut, g]; });
  // small words the voice says as one
  const two = ['ðˌænə', 'təbi', 'həznɑːt', 'wɪððə'], t2 = G.flatMap(([s, e, g]) => two.includes(g) ? [[s, (s + e) / 2], [(s + e) / 2, e]] : [[s, e]]);
  if (t2.length !== words.length) throw new Error(f + ': ' + words.length + ' words, ' + t2.length + ' times: ' + ph);
  out['voice/' + f] = { len: +((Math.min(a.length, j + 4800) - Math.max(0, i - 1200)) / 24000).toFixed(2), t: t2.map(x => x.map(v => +Math.max(0, v).toFixed(2))) }; }
fs.writeFileSync(root + '/wake/voice/times.json', JSON.stringify(out)); console.log(Object.keys(out).length, 'lines timed');
