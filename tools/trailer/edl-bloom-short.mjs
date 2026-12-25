// twenty seconds of the film in bloom: the hook, a taste of each door, the question
import { edl as big, FX, FX2, LUFS } from './edl-bloom.mjs'; export { FX, FX2, LUFS };
const of = (id, o = {}, k = 0) => { const c = { ...big.filter(c => c.id === id)[k] }; delete c.word; delete c.tag; return { ...c, ...o }; }, tag = (i, n) => ({ ...big.filter(c => c.tag)[i].tag, at: 0, n }), hot = (t, n) => ({ t, n, size: .22, hot: true });
export const edl = [
  of('n01', { n: 96, word: { t: 'ONE CITY.', at: 8, n: 84, size: .15 } }), { id: 'black', at: 0, n: 44, vol: 0, word: hot('THREE DOORS.', 42), hits: [['boom', 0, 1, 1.6]] },
  of('k07', { at: 90, n: 48, tag: tag(0, 112) }), of('a1', { n: 34 }), of('a4', { n: 34 }),
  of('k08', { at: 60, n: 42, tag: tag(1, 112) }), of('b5', { at: 10, n: 50 }), of('b6', { at: 60, n: 58 }), of('f03', { at: 64, n: 44 }),
  of('k11', { at: 84, n: 46, tag: tag(2, 130) }), of('z02', { at: 24, n: 50 }), of('z31', { at: 44, n: 84, word: { t: 'NOBODY FALLS. THEY BLOOM.', at: 14, n: 68, size: .098, y: .2 } }), of('z33', { at: 26, n: 56 }), of('z06', { at: 30, n: 76, word: { t: 'BRING YOUR FRIENDS.', at: 8, n: 64, size: .098, y: .22 }, quiet: 74 }),
  { id: 'black', at: 0, n: 30, vol: 0 }, of('n16', { at: 60, n: 318, endAt: 6 }),
];
console.error((edl.reduce((s, c) => s + c.n, 0) / 60).toFixed(1) + ' s');
