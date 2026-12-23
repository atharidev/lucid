// Joins src/ into the single deliverable, index.html.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(dir, 'src');
const parts = fs.readdirSync(src).filter(f => f.endsWith('.js')).sort();
const js = parts.map(f => `// ======== ${f.replace(/^\d+-|\.js$/g, '')} ========\n` + fs.readFileSync(path.join(src, f), 'utf8').trim()).join('\n\n');
const html = fs.readFileSync(path.join(src, 'shell.html'), 'utf8').replace('/*__GAME__*/', () => js);
fs.writeFileSync(path.join(dir, 'index.html'), html);
fs.writeFileSync(process.argv[2] || '/dev/null', js);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB,', html.split('\n').length, 'lines');
