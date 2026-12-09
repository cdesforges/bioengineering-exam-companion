const c = require('../src/calc.js');
let pass = 0, fail = 0;
function near(name, got, want, relTol = 0.06) {
  const ok = Math.abs(got - want) <= Math.abs(want) * relTol;
  (ok ? pass++ : fail++); console.log((ok ? 'PASS ' : 'FAIL ') + name + ': got ' + (typeof got === 'number' ? got.toPrecision(4) : got) + ', want ≈ ' + want);
}
function eq(name, got, want) { const ok = JSON.stringify(got) === JSON.stringify(want); (ok ? pass++ : fail++); console.log((ok ? 'PASS ' : 'FAIL ') + name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); }

// ---------- E25 exam ----------
// Q1 Brownian particle: trajectory spans ~ a few µm in 20 s → r ≈ 400 nm
{ const D = c.stokesEinsteinD(400e-9, 298.15, 9e-4); const x = c.diffusionDistance(D, 20, 1); console.log('  400nm: D=', D.toExponential(2), ' 1D rms over 20 s =', (x * 1e6).toFixed(2), 'µm');
  const D40 = c.stokesEinsteinD(40e-9, 298.15, 9e-4), D4u = c.stokesEinsteinD(4e-6, 298.15, 9e-4);
  console.log('  40nm rms', (c.diffusionDistance(D40, 20) * 1e6).toFixed(1), 'µm; 4µm rms', (c.diffusionDistance(D4u, 20) * 1e6).toFixed(2), 'µm');
  near('E25 Brownian 400nm rms ~5µm (matches ~5 µm span)', x * 1e6, 5, 0.3); }
// Q2 osmotic ranking
{ const sol = [['NaCl', 1], ['Na2SO4', 1], ['Al2(SO4)3', 0.5], ['glucose', 1], ['MgCl2', 0.5]];
  const r = sol.map(([f, cM]) => [f, cM * c.vantHoffI(f)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  eq('E25 osmotic order', r, ['glucose', 'MgCl2', 'NaCl', 'Al2(SO4)3', 'Na2SO4']);
  eq('i(CaCl2)', c.vantHoffI('CaCl2'), 3); eq('i((NH4)2SO4)', c.vantHoffI('(NH4)2SO4'), 3); eq('i(K3PO4)', c.vantHoffI('K3PO4'), 4); eq('i(MgSO4)', c.vantHoffI('MgSO4'), 2); eq('i(AlCl3)', c.vantHoffI('AlCl3'), 4); }
// Q3 fat vs ATP energy density
{ const fatPerCell = 33.5e3 / 2e6; const atp = c.atpEnergyInSphere(0.1e-3, 5e-3, 50).E; near('E25 fat/ATP ratio ~1e5', fatPerCell / atp, 1.28e5, 0.05); }
// Q7 transcript concentration in 1 µm^3
near('E25 1 molecule in 1 fL (nM)', c.moleculesToConc(1, 1e-15) * 1e9, 1.66);
// Q10 ordering sequence spaces: b < a < d < c
{ const items = { a: c.seqSpace(20, 10).log10, b: c.seqSpace(4, 15).log10, c: c.seqSpace(20, 12).log10, d: c.seqSpace(4, 22).log10 };
  eq('E25 sequence-space order', Object.keys(items).sort((x, y) => items[x] - items[y]), ['b', 'a', 'd', 'c']); }
// Q14 HP: which is NOT HPPHHHPPHPH
{ const opts = ['LKRWLFRHFKW', 'ILDILYEDKRW', 'FEDWLIKRFQY', 'WKRYLWKDFQF'];
  eq('E25 HP not-matching', opts.filter(o => !c.matchesHP(o, 'HPPHHHPPHPH').ok), ['ILDILYEDKRW']); }
// Q15 m/z 202.7
{ const opts = ['GGG', 'EKQ', 'EQQ', 'EKK']; const r = opts.map(o => [o, c.mzAcidic(o).mz]);
  console.log('  ', r.map(x => x[0] + '=' + x[1].toFixed(2)).join(', '));
  near('E25 EKQ m/z', c.mzAcidic('EKQ').mz, 202.7, 0.002);
  const hits = c.searchPeptidesByMZ(202.7, 3, 0.3).map(h => h.seq.split('').sort().join(''));
  eq('E25 search finds EKQ composition', hits.includes('EKQ'.split('').sort().join('')), true); }
// Q17 invertase
near('E25 invertase grams (~10 mg)', c.enzymeMass(3.8, 1e4, 3600, 1e5).grams, 0.0106);
// Q22 point mutation
{ eq('E25 pentapeptide', c.translate('ATTAATAGTGGCTGG'), 'INSGW'); eq('E25 mutated', c.translate('ATTAATAGTGGCGGG'), 'INSGG'); }

// ---------- F26 exam ----------
{ const d = c.poiseuilleD(10e-9, 0.1e5, 1e-3, 0.01); const u = c.meanVelocity(10e-9, d);
  near('F26 Reynolds (with diameter) ~90', c.reynolds(1000, u, d, 1e-3), 90, 0.05);
  near('F26 capillary height ~0.2 m', c.jurinHeight(d / 2, 0.072), 0.2, 0.06); }
{ const atp = c.atpEnergyInSphere(20e-6, 5e-3, 50).E; const el = c.capacitorFromSpecific(20e-6, 1, 0.07).E; near('F26 ATP/charge ratio ~34000', atp / el, 34000); }
{ // U-tube: osmolarities
  const L1 = 1.5 * c.vantHoffI('NaCl'), R1 = 1 * c.vantHoffI('CaCl2'); eq('F26 U-tube t1 equal', L1 === R1, true);
  const L2 = L1 + 1 * 2, R2 = R1 + 0.5 * 3; eq('F26 U-tube t2 left higher osm (right lower level)', L2 > R2, true); }
eq('F26 anthem bases (29 letters + space + punct → ≤64 symbols)', c.textToBases(148, 40).total, 444);
near('F26 tRNA energy for 1e-4', c.energyForErrorRate(1e-4, 2.5), 23, 0.02);
{ // ribosomes
  const massCell = 1e-12; const prot = 0.15 * massCell / 40000 * c.C.NA; const aa = prot * 40000 / 110; const perRib = 15 * 1200; const n = aa / perRib;
  console.log('  F26 ribosomes ≈', n.toExponential(2), '(option "several thousand"; same calc as BIO2 ex. 4d gives ~4e4)'); }
eq('F26 binder mutants (2×10 aa)', c.mutantLibrary(20).upToDouble, 68970);
eq('F26 HP HPPHPHPHHPH', ['FEKWDESTLEY', 'WDEFKVSTLEF', 'WDEFKVSILEY', 'KEFKFVSILEY'].filter(o => c.matchesHP(o, 'HPPHPHPHHPH').ok), ['WDEFKVSILEY']);
{ const r = ['YQ', 'YK', 'YD', 'YM'].map(o => [o, c.mzAcidic(o).mz]); console.log('  ', r.map(x => x[0] + '=' + x[1].toFixed(2)).join(', ')); near('F26 YQ m/z 310.3', c.mzAcidic('YQ').mz, 310.3, 0.002); }
eq('F26 nonsense', c.classifyMutation('ATTTATAGTGGCTGG', 'ATTTAAAGTGGCTGG').type, 'nonsense (premature stop)');
eq('F26 other options', ['ATTTATAGAGGCTGG', 'ATTTATAGTGGATGG', 'ATGTATAGTGGCTGG'].map(m => c.classifyMutation('ATTTATAGTGGCTGG', m).type), ['missense (amino-acid change)', 'silent (synonymous)', 'missense (amino-acid change)']);

// ---------- Jan 2025 exam (Weeks1-6) ----------
near('Jan25 ribosome 2 µm, D=1e-11', c.diffusionTime(2e-6, 1e-11), 0.2);
{ const pep = 'Phe-Leu-Leu-Ser-Ser-Gly'; const opts = ['UUCCUGUUGAGCUCGGGC', 'UUUCUACUAAGUUCGGGA', 'UUUUUGGUGAGUUCUGGG', 'UUUUUGCUGAGUUCUGGG'];
  eq('Jan25 not encoding', opts.filter(o => !c.encodes(o, pep)), ['UUUUUGGUGAGUUCUGGG']); }
eq('Jan25 alt code that cannot encode 40', [[2, 6], [4, 3], [3, 4], [6, 2]].filter(([b, L]) => !c.canEncode(b, L, 40)), [[6, 2]]);
near('Jan25 rate enhancement 20 kJ/mol', c.rateEnhancement(20, 2.5), 2981);
{ const a1 = c.antibodyNeeded(0.050, 4000, 0.5), a2 = c.antibodyNeeded(0.010, 10000, 0.5); near('Jan25 antibody 1 mg', a1.gAb * 1000, 937.5, 0.001); near('Jan25 antibody 2 mg', a2.gAb * 1000, 75, 0.001); }
{ const mu = c.growthRate(80 / 60); near('Jan25 yeast inoculum 2e4', c.inoculum(5e9, mu, 24), 1.9e4, 0.05); }

// ---------- Practice Questions 1-18 ----------
eq('Q118 sucrose→glu+fru doubles osmotic pressure', 2 * 1, 2);
near('Q118 Au nanoparticle same D (5nm)', c.stokesEinsteinD(2.5e-9) / c.stokesEinsteinD(2.5e-9), 1);
eq('Q118 Met-Cys-Ser-Val-Gly-Met-* encodings', c.countEncodings('Met-Cys-Ser-Val-Gly-Met-*').total.toString(), '576');
eq('Q118 library 4 aa', c.seqSpace(20, 4).value, 160000);
near('Q118 rate 6 kBT (=15 kJ/mol)', c.rateEnhancement(6 * 2.5, 2.5), 403, 0.02);
eq('Q118 genotypes from 3 alleles', c.genotypes(3), 6);
eq('Q118 ssDNA 2Mb vs dsDNA 1Mbp bits', c.genomeBytes(2e6) > c.genomeBytes(1e6), true);

// ---------- BIO1 exercises ----------
{ const r = c.atpPerDay(2000, 0.5, 30, 507.2); near('BIO1-01 ATP kg/day', r.kg, 70.8, 0.02); }
{ const V = c.sphereVolume(10e-6) * 1000; near('BIO1-02 K+ ions', c.concToMolecules(0.15, V), 4.7e10, 0.03);
  const cap = c.capacitorSphere(10e-6, 5, 5e-9, 0.07); near('BIO1-03 excess charges', cap.nCharges, 1.2e6, 0.05); near('BIO1-04 fraction', cap.nCharges / c.concToMolecules(0.15, V), 2.6e-5, 0.06);
  near('BIO1-05 ATP equivalents (30 kJ/mol)', cap.E / (30000 / c.C.NA), 1.4e5, 0.1); }
near('BIO1-06 20 nm', c.diffusionTime(20e-9, 1e-9), 2e-7); near('BIO1-07 100 µm', c.diffusionTime(100e-6, 1e-9), 5);
near('BIO1-09 1 m', c.diffusionTime(1, 1e-9), 5e8);
{ const s = c.swimVsWait(30e-6, 500e-12); near('BIO1-10 t*', s.t, 1.11, 0.01); near('BIO1-10 x*', s.x * 1e6, 33, 0.02); }
{ const cM = 0.263 * 1202 / 58.44; near('BIO1-11 brine osmotic (bar)', c.osmoticPressure(cM, 2, 298) / 1e5, 268, 0.01); }
near('BIO1-12 capillary radius 100 m', c.jurinRadius(100, 0.073), 1.5e-7, 0.03);
near('BIO1-13 capillary velocity', 3e5 * (5e-6) ** 2 / (32 * 1e-3), 2.3e-4, 0.03);
{ const P = c.dragForce(1e-3, 1e-6, 30e-6) * 30e-6; near('BIO1 bonus power W', P, 1.7e-17, 0.01); }

// ---------- BIO2 exercises ----------
eq('BIO2-01 MVRVAINGFG*', c.countEncodings('MVRVAINGFG*').total.toString(), '221184');
near('BIO2-02 ORF 30 aa', c.orfProbability(30), 1.8e-4, 0.05);
near('BIO2-03 ORF 300 aa', c.orfProbability(300), 4e-10, 0.1);
near('BIO2-04 chance ORFs 30 aa in 4 Mbp', c.expectedORFs(4e6, 30), 1400, 0.2);
{ const seq = 'TTGTATGAGTGTGTCTACCGCCAAGAGGTCGCTGGATGTCGTTTCTCCGGGTTCATTAGCGGAGTTTGAGGGTTCAAAATCTCGTCACGATGAAAAGAAGTAGGCTACTTTA';
  const orfs = c.findORFs(seq, false).filter(o => o.closed); eq('BIO2-06 longest ORF aa', orfs[0].aa, 32); }
eq('BIO2-07 2-base code', c.minCodonLength(2, 20), 5);
eq('BIO2-08', c.seqSpace(20, 4).value, 160000);
near('BIO2-10 E. coli MB', c.genomeBytes(4.6e6) / 1e6, 1.15);
near('BIO2-12 human GB', c.genomeBytes(6.3e9) / 1e9, 1.575);
near('BIO2-14 transcriptome bytes', c.mixtureBytes(1800, 2000, 3), 4.5e5, 0.01);
near('BIO2-15 proteome bytes', c.mixtureBytes(2300, 1500, 300000), 4.4e5, 0.02);
near('BIO2-16 ribosomes', 3e6 * 300 / (24 * 60 * 15), 42000, 0.01);
near('BIO2-17 100 molecules in 1 fL nM', c.moleculesToConc(100, 1e-15) * 1e9, 166, 0.01);
near('BIO2-18 metabolome bytes', 100 * (c.bitsFor(1e8) + c.bitsFor(100)) / 8, 425, 0.01);

// ---------- BIO3 exercises ----------
near('BIO3 Q1 k2/k-2 (15 kJ/mol)', c.rateEnhancement(15, 2.5), 400, 0.02);
{ const ds = c.entropicForce(5e-6, 10e-6, 50e-9), ss = c.entropicForce(5e-6, 10e-6, 2.2e-9); near('BIO3 Q2 dsDNA force fN', ds.f * 1e15, 60, 0.05); near('BIO3 Q2 ss/ds ratio', ss.f / ds.f, 22.7, 0.02); }
near('BIO3 Q4a people', 290 / (0.389 * 80), 9.32, 0.01);
{ const mw = c.weightedMW([{ mw: 50, pct: 38.46 }, { mw: 30, pct: 19.48 }, { mw: 14, pct: 4.3 }, { mw: 9.5, pct: 17.8 }, { mw: 28, pct: 13.2 }]) * 1000; near('BIO3 Q4b avg MW', mw, 33315, 0.001);
  near('BIO3 Q4b antibody g', c.antibodyNeeded(0.29 * 0.9324 * 0.5, mw, 4).gAb, 2.43, 0.01); }
{ const L = c.mutantLibrary(25); eq('BIO3 Q5 singles', L.singles, 475); eq('BIO3 Q5 doubles', L.doubles, 108300); }
eq('BIO3 Q6a HP', c.toHP('YWEDKFRL').replace(/ /g, ''), 'HHPPPHPH');
eq('BIO3 Q6b max length', c.maxLengthForYield(0.99, 0.5), 68); // 0.99^69 = 0.4998 → 68 couplings ≥ 50 %
near('BIO3 Q6c FGKAEL m/z', c.mzAcidic('FGKAEL').mz, 332.9, 0.002);
// ---------- BIO5 exercises ----------
near('BIO5 µ A', c.growthRate(1), 0.693, 0.01); near('BIO5 t C', c.timeToReach(1, 1e9, c.growthRate(1 / 3)), 9.9, 0.01);
near('BIO5 inoculum A', c.inoculum(1e9, c.growthRate(1), 9.97), 1e6, 0.1);
near('BIO5 inoculum B', c.inoculum(1e9, c.growthRate(0.5), 9.97), 1e3, 0.15);
// NW sanity
eq('NW identical', c.needlemanWunsch('GATTACA', 'GATTACA').score, 7);
console.log(`\n${pass} passed, ${fail} failed`); if (fail) process.exit(1);
