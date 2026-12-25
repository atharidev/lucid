// Writes docs/wake-up-words.md, every word of the ending and its source, and wake/voice/LINES.md, one row per spoken file: node tools/wake/page.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), W = JSON.parse(fs.readFileSync(root + '/wake/words.json', 'utf8')), say = [], out = [];
const verse = k => { const v = W.verses[k]; if (!v) throw new Error('no verse ' + k); return `> ${v.ar}\n>\n> ${v.en} (${k})${v.notes ? '\n>\n> ' + v.notes.replace(/\n/g, ' ') : ''}\n`; };
let part = '';
for (const s of W.screens) { if (s.part !== part) out.push(`\n## ${part = s.part}`);
  out.push(`\n### ${s.id}\n`); if (s.lead) out.push(`On screen only: **${s.lead}**\n`);
  (s.v || []).forEach((t, i) => { const f = `${String(say.length + 1).padStart(2, '0')}-${s.id}${s.v.length > 1 ? '-' + (i + 1) : ''}.m4a`; say.push([f, t]); out.push(`- Voice and text: "${t}" (\`${f}\`)`); });
  (s.text || []).forEach(t => out.push(`- Text: ${t}`)); if (s.v || s.text) out.push('');
  if (s.part_ar) { if (!W.verses[s.ayah].ar.includes(s.part_ar)) throw new Error(s.id + ': the part is not in the verse'); out.push(`Shown: ${s.part_ar}\n\n"${s.part_en}"\n\nThe whole verse:\n`); }
  for (const k of s.ayahs || (s.ayah ? [s.ayah] : [])) out.push(verse(k)); if (s.recite) out.push('Recited by ' + W.reciter + '; nothing else sounds.\n');
  (s.after || []).forEach(t => out.push(`- Text after it: ${t}`)); if (s.buttons) out.push(`- Buttons: ${s.buttons.join(' / ')}`);
  out.push(`- Source: ${s.src}`); for (const k of s.cite || []) out.push('\n' + verse(k)); }
fs.mkdirSync(root + '/docs', { recursive: true }); fs.mkdirSync(root + '/wake/voice', { recursive: true });
fs.writeFileSync(root + '/docs/wake-up-words.md', `# Wake Up: every word and its source\n\nFor Adam to read and approve. This is what is live.\n\n- English meaning of the Quran: ${W.translation}\n- ${W.other}\n- Arabic: ${W.arabic}\n- {name} is the name the player typed, or "my friend". The voice never says it.\n${out.join('\n')}\n`);
fs.writeFileSync(root + '/wake/voice/LINES.md', `# The spoken lines\n\nTo use your own recording, replace the file and keep its name.\n\n| File | Line |\n|---|---|\n${say.map(r => `| \`${r[0]}\` | ${r[1]} |`).join('\n')}\n`);
fs.writeFileSync(root + '/wake/voice/lines.json', JSON.stringify(say, null, 1) + '\n'); const times = { ...JSON.parse(fs.readFileSync(root + '/wake/voice/times.json', 'utf8')), ...JSON.parse(fs.readFileSync(root + '/wake/recite/times.json', 'utf8')) }, count = t => t.match(/(?:۞\s+)?\S+/g).length;
for (const [f, t] of say) if (times['voice/' + f]?.t.length !== count(t)) console.log('no word times for', f, '(run tools/wake/times.mjs)');
for (const s of W.screens) if (s.recite) { const f = `recite/${s.ayah.split(':').map(n => n.padStart(3, '0')).join('')}.mp3`; if (times[f]?.t.length !== count(W.verses[s.ayah].ar)) throw new Error('word times do not fit ' + s.ayah); }
W.times = times; fs.writeFileSync(root + '/wake/words.js', '// written by tools/wake/page.mjs from words.json\nwindow.WAKE = ' + JSON.stringify(W) + ';\n');
const n = say.reduce((a, r) => a + r[1].split(/\s+/).length, 0); console.log(W.screens.length, 'screens,', say.length, 'spoken lines,', n, 'words, about', (n / 125).toFixed(1), 'min of speech');
