// the short cut, for a feed: fourteen seconds, the strongest pictures only
export { FX } from './edl-reveal.mjs';
export const edl = [
  { id: 'k00', at: 40, n: 150, ev: .20, vol: 1.3, cap: 'You never remember arriving.', capAt: 24, capN: 122 },
  { id: 'black', at: 0, n: 18, ev: 0, vol: 0, hit: ['thud', 1.5] },
  { id: 'k05d', at: 40, n: 72, ev: .06, vol: 1.1 },
  { id: 'p0', at: 12, n: 60, ev: .16, vol: 1.4, hit: ['carDoor', 1.2] },
  { id: 'k06d', at: 12, n: 42, ev: .55, vol: 1.2 },
  { id: 't1', at: 96, n: 84, ev: .36, vol: 1.1, with: 't1b', withVol: .8, cap: 'Stay awake.', capAt: 4, capN: 126 },
  { id: 'a1', at: 40, n: 66, ev: .20, vol: 1.0, hit: ['blowoff', .9] },
  { id: 'u1', at: 60, n: 78, ev: .16, vol: 1.2 },
  { id: 'b3', at: 42, n: 60, ev: .10, vol: 1.6 },
  { id: 'black', at: 0, n: 24, ev: 0, vol: 0 },
  { id: 'k09', at: 300, n: 216, ev: .14, vol: 1.2, title: 'PROJECT LUCID|Play free in your browser|games.athari.dev', titleAt: 0, fadeOut: 24 },
];
