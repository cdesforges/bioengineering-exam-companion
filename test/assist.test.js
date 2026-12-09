// Regression: run every past-exam question through the offline assistant.
const fs = require('fs');
const path = require('path');
const C = require('../src/calc.js');
C.fmt = (x, u) => { if (x === null || x === undefined || !isFinite(x)) return '—'; if (x === 0) return '0 ' + (u || ''); const a = Math.abs(x); let s = (a >= 1e5 || a < 1e-3) ? x.toExponential(4).replace('e', ' × 10^').replace('^+', '^') : x.toPrecision(5).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); return s + (u ? ' ' + u : ''); };
C.time = s => s < 1e-6 ? (s * 1e9).toPrecision(3) + ' ns' : s < 1e-3 ? (s * 1e6).toPrecision(3) + ' µs' : s < 1 ? (s * 1e3).toPrecision(3) + ' ms' : s < 90 ? s.toPrecision(3) + ' s' : s < 5400 ? (s / 60).toPrecision(3) + ' min' : s < 1.7e5 ? (s / 3600).toPrecision(3) + ' h' : s < 3e7 ? (s / 86400).toPrecision(3) + ' days' : (s / 3.156e7).toPrecision(3) + ' years';
const CALCS = require('../src/calcdefs.js');
const EXAMS = require('../src/exams.js');
eval(fs.readFileSync(path.join(__dirname, '../src/assist.js'), 'utf8'));

let withCalc = 0, calcTop1 = 0, calcTop3 = 0, optTried = 0, optRight = 0, optWrong = 0, crashed = 0;
const misses = [], wrongOpts = [];
for (const e of EXAMS) for (const q of e.qs) {
  const text = q.q + '\n' + q.o.join('\n');
  let quantities, runs, om;
  try {
    quantities = parseQuantities(text).filter(x => x.dim);
    runs = buildCalcRuns(text, quantities, CALCS, C);
    om = matchOptions(q.o, runs, q.q);
  } catch (err) { crashed++; misses.push('CRASH ' + e.id + ' ' + q.q.slice(0, 50) + ' :: ' + err.message); continue; }
  if (q.calc) {
    withCalc++;
    const ids = runs.map(r => r.def.id);
    const ALT = { seqspace: ['library', 'seqspace'], library: ['library', 'seqspace'], mu: ['growth', 'mu'], growth: ['growth', 'mu'], diffusion: ['diffusion', 'stokes', 'brownian'] };
    const want = ALT[q.calc] || [q.calc];
    if (want.includes(ids[0])) calcTop1++;
    if (ids.some(i => want.includes(i))) calcTop3++; else misses.push(`${e.id} wanted ${q.calc}, got [${ids.join(', ')}] — ${q.q.slice(0, 60)}`);
  }
  if (om && om.top) {
    optTried++;
    if (om.top.i === q.ans) optRight++;
    else { optWrong++; wrongOpts.push(`${e.id}: picked "${om.top.text.slice(0, 40)}" want "${q.o[q.ans].slice(0, 40)}" — ${q.q.slice(0, 55)}`); }
  }
}
console.log(`questions with a known calculator: ${withCalc}`);
console.log(`  right calculator ranked #1 : ${calcTop1}/${withCalc}`);
console.log(`  right calculator in top 4  : ${calcTop3}/${withCalc}`);
console.log(`option auto-picked (numeric) : ${optTried}  → correct ${optRight}, wrong ${optWrong}`);
console.log(`crashes: ${crashed}`);
console.log(`(declined to guess on ${EXAMS.reduce((a,e)=>a+e.qs.length,0) - optTried} questions)`);
if (misses.length) { console.log('\nCalculator misses:'); misses.forEach(m => console.log('  - ' + m)); }
if (wrongOpts.length) { console.log('\nWrong option picks:'); wrongOpts.forEach(m => console.log('  - ' + m)); }

// --- diagnostics: why did it decline on numeric questions? ---
console.log('\n--- decline reasons on questions that have a calculator ---');
for (const e of EXAMS) for (const q of e.qs) {
  if (!q.calc) continue;
  const text = q.q + '\n' + q.o.join('\n');
  const quantities = parseQuantities(text).filter(x => x.dim);
  const runs = buildCalcRuns(text, quantities, CALCS, C);
  const om = matchOptions(q.o, runs, q.q);
  if (om.top) continue;
  const r0 = om.ranked[0];
  console.log(`  ${e.id} [${runs[0] ? runs[0].def.id : '-'}] ${om.reason || ''} ${r0 ? '| closest "' + r0.text.slice(0,28) + '" ' + r0.best.ratio.toFixed(2) + '× vs ' + r0.best.c.label.slice(0,30) : ''} | want "${q.o[q.ans].slice(0,28)}" :: ${q.q.slice(0,45)}`);
}
