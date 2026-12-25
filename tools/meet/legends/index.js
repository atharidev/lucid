// written by bundle.mjs from order.txt
import n0 from './ep3.js'
import n1 from './ef9.js'
import n2 from './ef8.js'
import n3 from './dc5.js'
import n4 from './fd2.js'
import n5 from './fk8.js'
import n6 from './fl5.js'
export const LEGENDS = [{ ...n0, id: 49 }, { ...n1, id: 50 }, { ...n2, id: 51 }, { ...n3, id: 52 }, { ...n4, id: 53 }, { ...n5, id: 54 }, { ...n6, id: 55 }]
export const RECORDS = LEGENDS.map(l => ({ ...l.data, id: l.id }))
