// Packs the car works of Project Apex that the night meet needs into src/60-meet-works.js. Run after a body in Apex changes:
//   node tools/meet/bundle.mjs        (APEX=path of game/apex, ESBUILD=path of an installed esbuild)
import path from 'node:path'; import fs from 'node:fs'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), root = path.join(dir, '../..'), APEX = process.env.APEX || path.join(root, '../project-apex/game/apex'), ES = process.env.ESBUILD || path.join(root, '../brainstorm/node_modules/esbuild');
const { build } = createRequire(import.meta.url)(ES);
export const CARS = { 0: 'eg6', 2: 'r32', 9: 'na6', 10: '22b', 11: 'evo6', 13: 'ek9', 14: 'r35', 15: 'yaris', 16: 'gr86', 17: 'lfa', 26: '930', 45: 'r33', 46: 'z33', 47: 'dc2', 48: 'rz34' };
fs.writeFileSync(path.join(dir, 'tables.js'), '// written by bundle.mjs\n' + Object.entries(CARS).map(([, c], i) => `import c${i} from '@apex/bodies/${c}.js'`).join('\n') + `\nexport const TABLES = { ${Object.keys(CARS).map((k, i) => `${k}: c${i}`).join(', ')} }\n`);
const r = await build({ entryPoints: [path.join(dir, process.env.NODE_TEST ? 'entry.js' : 'worker.js')], bundle: true, write: false, minify: true, format: 'esm', target: 'es2022', legalComments: 'none', external: ['three'], plugins: [{ name: 'apex', setup(b) {
  b.onResolve({ filter: /three\.js$/ }, () => ({ path: 'three', external: true }));
  b.onResolve({ filter: /-floor\.js$/ }, a => ({ path: a.path, namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'export const chassis=null' }));
  b.onResolve({ filter: /^@apex\// }, a => ({ path: path.join(APEX, a.path.slice(6)) })); } }] });
const raw = r.outputFiles[0].text, code = process.env.NODE_TEST ? raw : raw.replace(/from"three"/g, 'from"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"');
if (process.env.NODE_TEST) fs.writeFileSync(process.env.NODE_TEST, code); else fs.writeFileSync(path.join(root, 'src/60-meet-works.js'), '// written by tools/meet/bundle.mjs from my own drawings in Project Apex: the works that builds the cars of the night meet, run in a worker\nconst MeetWorks = ' + JSON.stringify(code).replace(/<\/script/g, '<\\/script') + ';\n');
console.log('works', (code.length / 1024).toFixed(0) + ' KB');
