// twenty seconds of The Last Door: the sea, a taste of everything, the question
import { edl as big, FX, FX2, FX3, LUFS } from './edl-last.mjs'; export { FX, FX2, FX3, LUFS };
const of = (id, o = {}, k = 0) => { const c = { ...big.filter(c => c.id === id)[k] }; delete c.word; delete c.tag; return { ...c, ...o }; }, hot = (t, n, size = .22) => ({ t, n, size, hot: true, at: 0 });
export const edl = [
  of('x01', { n: 116, fadeIn: 8, word: { t: 'THERE IS A DOOR IN THE SEA.', at: 10, n: 98, size: .098, y: .21 }, quiet: 104 }), { id: 'black', at: 0, n: 44, vol: 0, word: hot('SO PLAY FIRST.', 42), hits: [['boom', 0, 1, 1.4]] },
  of('n01', { n: 44 }), of('k05e', { n: 40 }), of('n10', { n: 40 }), of('n03', { n: 40 }), of('v02', { at: 100, n: 46 }), of('v03', { at: 110, n: 48 }), of('y02', { at: 90, n: 48 }), of('y04', { at: 76, n: 54 }),
  of('y07', { at: 150, n: 48 }), of('y08b', { n: 48 }), of('a1', { n: 34 }), of('a4', { n: 34 }), of('b5', { at: 10, n: 46 }), of('z31', { at: 44, n: 76, word: { t: 'NOBODY FALLS. THEY BLOOM.', at: 6, n: 68, size: .098, y: .2 }, quiet: 66 }),
  { id: 'black', at: 0, n: 24, vol: 0 }, of('x04', { at: 100, n: 84, fadeIn: 6, quiet: 72 }), { id: 'black', at: 0, n: 70, vol: 0, word: { t: 'WHAT IS BEHIND IT?', at: 6, n: 60, size: .13 }, hits: [['boom', 0, 1, 1.4]] }, of('x05', { at: 60, n: 310, endAt: 6 }),
];
console.error((edl.reduce((s, c) => s + c.n, 0) / 60).toFixed(1) + ' s');
