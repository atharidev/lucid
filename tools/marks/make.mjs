// Draws every badge picture of both games from marks.js and cars.js:   node tools/marks/make.mjs
// A picture somebody has put in by hand is left alone (it is neither a placeholder nor one of these drawings). Afterwards: node build.mjs
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url'; import { open } from '../../../site-zero/tools/chrome.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../..'), apex = process.env.APEX || path.join(root, '../project-apex/game/apex'), sum = b => crypto.createHash('sha1').update(b).digest('hex'), json = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
// which slots each game has
const work = await import(path.join(root, 'tools/meet/badges.js')), A = await import(path.join(apex, 'slots.js')).catch(() => null), fleet = fs.readFileSync(path.join(root, 'src/57-fleet.js'), 'utf8');
const lucid = { rx7: ['front', 'rear', 'name', 'script'], ...Object.fromEntries(['gtr', 'supra', 'nsx', 's15', 'ae86'].map(k => [k, k === 'ae86' ? ['front', 'name', 'script'] : ['front', 'rear', 'name', 'script']])) }; for (const id in work.SLOTS) lucid[work.SLOTS[id].key] = Object.keys(work.SLOTS[id].at);
const apexCars = Object.fromEntries((A?.SLOTS || []).map(s => [s.key, Object.keys(s.at)])), jobs = [['lucid', path.join(root, 'assets/badges'), lucid], ['apex', path.join(apex, 'badges'), apexCars]];
const c = await open(), p = await c.page('about:blank', { w: 400, h: 300 }); await new Promise(r => setTimeout(r, 300)); await p.ev(fs.readFileSync(path.join(here, 'marks.js'), 'utf8').replace('const MARKS =', 'window.MARKS =') + ';1'); await p.ev(fs.readFileSync(path.join(here, 'cars.js'), 'utf8').replace('const CARS =', 'window.CARS =') + ';1');
for (const [game, dir, cars] of jobs) { if (!fs.existsSync(dir)) continue; const blank = json(path.join(dir, 'placeholders.json')), jf = path.join(dir, 'drawn.json'), before = json(jf), now = {}; let made = 0, kept = 0, none = [];
  for (const k in cars) for (const s of [...new Set([...cars[k], 'cap', 'horn'])]) {
    const u = await p.ev(`(()=>{const f=(CARS['${k}@${game}']||{})['${s}']||(CARS['${k}']||{})['${s}'];if(!f)return '';const L=${s === 'name' || s === 'script'},e=document.createElement('canvas');e.width=L?512:256;e.height=L?128:256;const q=e.getContext('2d');f(q);return e.toDataURL('image/png')})()`), id = `${k}/${s}.png`, f = path.join(dir, id);
    if (!u) { none.push(id); continue; } if (!u.startsWith('data:')) { console.log(id, u); continue; } const b = Buffer.from(u.split(',')[1], 'base64');
    if (fs.existsSync(f)) { const h = sum(fs.readFileSync(f)); if (h !== blank[id] && h !== before[id]) { kept++; continue; } } fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); now[id] = sum(b); made++; }
  // slots that are gone, or have no drawing: only an untouched placeholder or an old drawing is taken away
  for (const k of fs.readdirSync(dir)) { const d = path.join(dir, k); if (fs.statSync(d).isDirectory()) for (const f of fs.readdirSync(d)) { const id = `${k}/${f}`, h = sum(fs.readFileSync(path.join(d, f))); if (f !== 'plate.png' && !now[id] && (h === blank[id] || h === before[id])) { fs.rmSync(path.join(d, f)); } } }
  fs.writeFileSync(jf, JSON.stringify(now, null, 1) + '\n'); console.log(game, made, 'badges drawn,', kept, 'of your own left alone', none.length ? 'no drawing: ' + none.join(' ') : ''); }
await c.close(); process.exit();
