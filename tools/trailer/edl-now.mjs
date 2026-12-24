// the film for people who scroll: thirty seconds, everything in it, and at the end a door that stands open
export { FX } from './edl-reveal.mjs';
export const FX2 = ['arrive', 'splash', 'whoosh', 'boom', 'glassTurn', 'moved', 'shift2', 'thud2', 'cap'];
export const LUFS = -14;
export const edl = [
  { id: 'n01', at: 0, n: 162, ev: .48, vol: 1.0, big: true, cap: 'Every night, you dream.', capAt: 10, capN: 136, capY: .055, hits: [['glassTurn', -6, .55], ['boom', 0, .5]] },
  { id: 'n02', at: 6, n: 78, ev: .02, vol: 1.1, hits: [['cap', 62, .8]] },
  { id: 'n03', at: 30, n: 132, ev: .50, vol: .95, big: true, cap: 'Tonight, you know it.', capAt: 8, capN: 120, hits: [['arrive', -42, .5]] },
  { id: 'g13', at: 0, n: 60, ev: .35, vol: 1.6, hits: [['splash', -3, 1.0, 1.6]] },
  { id: 'n05', at: 74, n: 150, ev: .14, vol: 2.0, hits: [['arrive', 1, .8]] },
  { id: 'k05d', at: 108, n: 82, ev: .16, vol: 1.9, hits: [['carDoor', -2, 1.0], ['blowoff', 40, .45]] },
  { id: 'n07', at: 12, n: 54, ev: .22, vol: 1.4, hits: [['lock1', 8, 1.2]] },
  { id: 'k06c', at: 16, n: 42, ev: .75, vol: 1.2, hits: [['shift', 17, 1.6]] },
  { id: 'n09', at: 10, n: 258, ev: .16, vol: 1.05, big: true, cap: 'How far would you go?', capAt: 112, capN: 140, hits: [['arrive', 13, .7], ['boom', 54, .6, 1.2]] },
  { id: 'n10', at: 84, n: 66, ev: .06, vol: 1.1, hits: [['pop', 0, .9]] },
  { id: 'u1', at: 26, n: 90, ev: .20, vol: 1.2, hits: [['thud', 0, .8]] },
  { id: 'k07', at: 86, n: 60, ev: .20, vol: 1.2, hits: [['blowoff', 2, .8]] },
  { id: 'a1', at: 30, n: 54, ev: .30, vol: .7, hits: [['shift', 0, 1.0]] },
  { id: 'a4', at: 20, n: 45, ev: .02, vol: .7, hits: [['pop', 0, .8]] },
  { id: 'k08', at: 30, n: 54, ev: .10, vol: 1.2, hits: [['thud', 0, .9]] },
  { id: 'b3', at: 70, n: 58, ev: .14, vol: 2.6, hits: [['whoosh', 0, 1.0, .6], ['lock2', 20, 1.0], ['thud', 44, .6]] },
  { id: 'n16', at: 20, n: 355, ev: .10, vol: 1.7, fadeIn: 0, quiet: 34, big: true, cap: 'The door is open.', capAt: 26, capN: 92, end: 'PROJECT LUCID|Play free now|No download. Phone or computer.|games.athari.dev', endAt: 128, fadeOut: 0 },
];
console.error((edl.reduce((s, c) => s + c.n, 0) / 60).toFixed(1) + ' s');
