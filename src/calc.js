// ===== Pure calculation engine (tested in Node, inlined in the page) =====
const C = {
  kB: 1.380649e-23, NA: 6.02214e23, R: 8.314, e: 1.602e-19, eps0: 8.854e-12,
  g: 9.81, h2oMW: 18.015, proton: 1.008, kT298: 4.11e-21, RT298: 2.479, // kJ/mol
  kcal: 4.184
};

// ---------- genetic code ----------
const BASES = 'UCAG';
const AA_BY_CODON = (() => {
  const aa = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  const t = {}; let i = 0;
  for (const a of BASES) for (const b of BASES) for (const c of BASES) t[a + b + c] = aa[i++];
  return t;
})();
const CODONS_BY_AA = (() => {
  const m = {};
  for (const [c, a] of Object.entries(AA_BY_CODON)) (m[a] = m[a] || []).push(c);
  return m;
})();
const AA3 = { A:'Ala',R:'Arg',N:'Asn',D:'Asp',C:'Cys',E:'Glu',Q:'Gln',G:'Gly',H:'His',I:'Ile',L:'Leu',K:'Lys',M:'Met',F:'Phe',P:'Pro',S:'Ser',T:'Thr',W:'Trp',Y:'Tyr',V:'Val','*':'Stop' };
const AA1_FROM3 = Object.fromEntries(Object.entries(AA3).map(([k, v]) => [v.toUpperCase(), k]));
AA1_FROM3['TER'] = '*'; AA1_FROM3['STP'] = '*';
// Molecular masses exactly as printed in the exam table (g/mol, free amino acids)
const AA_MW = { A:89.09,R:174.20,N:132.12,D:133.10,C:121.16,E:147.13,Q:146.14,G:75.07,H:155.15,I:131.17,L:131.17,K:146.19,M:149.21,F:165.19,P:115.13,S:105.09,T:119.12,W:204.23,Y:181.19,V:117.15 };
// Classes as in the course figure (charged / polar uncharged / special / hydrophobic)
const AA_CLASS = { R:'charged +',H:'charged +',K:'charged +',D:'charged −',E:'charged −',S:'polar',T:'polar',N:'polar',Q:'polar',C:'special',G:'special',P:'special',A:'hydrophobic',V:'hydrophobic',I:'hydrophobic',L:'hydrophobic',M:'hydrophobic',F:'hydrophobic',Y:'hydrophobic',W:'hydrophobic' };
function hpOf(a) { const c = AA_CLASS[a]; if (!c) return '?'; if (c === 'hydrophobic') return 'H'; if (c === 'special') return a === 'C' ? 'H?' : 'P?'; return 'P'; }

function cleanNuc(s) { return (s || '').toUpperCase().replace(/[^ACGTU]/g, ''); }
function toRNA(s) { return cleanNuc(s).replace(/T/g, 'U'); }
function toDNA(s) { return cleanNuc(s).replace(/U/g, 'T'); }
function parsePeptide(s) {
  s = (s || '').trim();
  if (/[a-z]{3}/i.test(s) && /[-\s,]/.test(s) && s.split(/[-\s,]+/).every(x => x.length === 3 || x === '*' || x === '')) {
    return s.split(/[-\s,]+/).filter(Boolean).map(x => x === '*' ? '*' : (AA1_FROM3[x.toUpperCase()] || '?')).join('');
  }
  return s.toUpperCase().replace(/[^ACDEFGHIKLMNPQRSTVWY*]/g, '');
}
function translate(nuc, frame = 0) {
  const r = toRNA(nuc); let out = '';
  for (let i = frame; i + 3 <= r.length; i += 3) out += AA_BY_CODON[r.slice(i, i + 3)] || '?';
  return out;
}
function revComp(nuc) {
  const d = toDNA(nuc); const m = { A:'T', T:'A', G:'C', C:'G' };
  return d.split('').reverse().map(x => m[x]).join('');
}
function countEncodings(pep) {
  const p = parsePeptide(pep); let n = 1n; const per = [];
  for (const a of p) { const k = (CODONS_BY_AA[a] || []).length; per.push([a, k]); n *= BigInt(k); }
  return { total: n, per };
}
// Does a nucleotide sequence encode the given peptide (frame 0)?
function encodes(nuc, pep) { return translate(nuc) === parsePeptide(pep); }

function classifyMutation(orig, mut) {
  const a = toRNA(orig), b = toRNA(mut);
  const res = [];
  if (a.length !== b.length) return { type: a.length > b.length ? 'deletion (frameshift if not multiple of 3)' : 'insertion (frameshift if not multiple of 3)', changes: [] };
  const pa = translate(a), pb = translate(b);
  let type = 'silent (synonymous)';
  for (let i = 0; i < pa.length; i++) if (pa[i] !== pb[i]) {
    res.push({ pos: i + 1, from: pa[i], to: pb[i], codonFrom: a.slice(3 * i, 3 * i + 3), codonTo: b.slice(3 * i, 3 * i + 3) });
    if (pb[i] === '*') type = 'nonsense (premature stop)';
    else if (pa[i] === '*') type = 'nonstop / read-through (stop lost)';
    else if (type.startsWith('silent')) type = 'missense (amino-acid change)';
  }
  const nDiff = [...a].filter((x, i) => x !== b[i]).length;
  return { type: nDiff === 0 ? 'identical' : type, changes: res, protFrom: pa, protTo: pb, nDiff };
}

// ORFs: start ATG -> in-frame stop. Returns list sorted by length (aa, stop not counted)
function findORFs(nuc, bothStrands = true) {
  const strands = [['+', toDNA(nuc)]]; if (bothStrands) strands.push(['−', revComp(nuc)]);
  const out = [];
  for (const [st, s] of strands) {
    for (let i = 0; i + 3 <= s.length; i++) {
      if (s.slice(i, i + 3) !== 'ATG') continue;
      let j = i, prot = '';
      while (j + 3 <= s.length) {
        const aa = AA_BY_CODON[s.slice(j, j + 3).replace(/T/g, 'U')];
        if (aa === '*') { out.push({ strand: st, start: i + 1, end: j + 3, frame: (i % 3) + 1, aa: prot.length, protein: prot, closed: true }); break; }
        prot += aa; j += 3;
      }
      if (j + 3 > s.length && !out.find(o => o.start === i + 1 && o.strand === st)) out.push({ strand: st, start: i + 1, end: s.length, frame: (i % 3) + 1, aa: prot.length, protein: prot, closed: false });
    }
  }
  return out.sort((x, y) => (y.closed - x.closed) || (y.aa - x.aa));
}
// Probability a random sequence (one frame) has an ORF of exactly nAA codons incl. Met, followed by stop
function orfProbability(nAA, pStart = 1 / 64, pStop = 3 / 64) { return pStart * Math.pow(1 - pStop, nAA - 1) * pStop; }
function expectedORFs(genomeLen, nAA, strands = 2) { return strands * genomeLen * orfProbability(nAA); }

// ---------- sequence / information ----------
function seqSpace(alphabet, L) { return { log10: L * Math.log10(alphabet), value: Math.pow(alphabet, L) }; }
function minCodonLength(bases, nAA) {
  if (!(bases > 1) || !(nAA > 0)) return NaN;            // 0 or 1 base can never reach a target
  let L = 1; while (Math.pow(bases, L) < nAA && L < 4096) L++;
  return L < 4096 ? L : NaN;
}
function canEncode(bases, L, nAA) { return Math.pow(bases, L) >= nAA; }
function bitsFor(n) { return Math.ceil(Math.log2(n) - 1e-12); }
function basesPerSymbol(nSymbols, alphabet = 4) {
  if (!(alphabet > 1) || !(nSymbols > 0)) return NaN;
  let k = 1; while (Math.pow(alphabet, k) < nSymbols && k < 4096) k++;
  return k < 4096 ? k : NaN;
}
function textToBases(nChars, nSymbols) { const k = basesPerSymbol(nSymbols); return { perChar: k, total: k * nChars }; }
function genomeBytes(bp, bitsPerBase = 2) { return bp * bitsPerBase / 8; }
function mixtureBytes(nSpecies, seqBitsEach, maxCopy) { return nSpecies * (seqBitsEach + bitsFor(maxCopy)) / 8; }

// ---------- counting molecules ----------
function sphereVolume(d) { return Math.PI / 6 * d * d * d; } // d in m -> m^3
function moleculesToConc(n, volL) { return n / (C.NA * volL); }
function concToMolecules(cM, volL) { return cM * volL * C.NA; }

// ---------- BIO1 physics ----------
function diffusionTime(x, D, dim = 1) { return x * x / (2 * dim * D); }
function diffusionDistance(D, t, dim = 1) { return Math.sqrt(2 * dim * D * t); }
function stokesEinsteinD(r, T = 298.15, eta = 1e-3) { return C.kB * T / (6 * Math.PI * eta * r); }
function stokesEinsteinR(D, T = 298.15, eta = 1e-3) { return C.kB * T / (6 * Math.PI * eta * D); }
function radiusFromTrajectory(msd, t, dim, T, eta) { const D = msd / (2 * dim * t); return { D, r: stokesEinsteinR(D, T, eta) }; }
function swimVsWait(v, D) { const t = 2 * D / (v * v); return { t, x: v * t }; }
function dragForce(eta, r, v) { return 6 * Math.PI * eta * r * v; }

// van 't Hoff osmotic pressure
const NONELECTROLYTES = ['glucose','sucrose','fructose','urea','glycerol','galactose','lactose','maltose','mannitol','sorbitol','ethanol','trehalose'];
const POLY = ['SO4','PO4','NO3','CO3','NH4','OH','HCO3','HPO4','H2PO4','ClO4','CH3COO','C2H3O2','SO3','NO2'];
function vantHoffI(formula) {
  const f = (formula || '').trim();
  if (NONELECTROLYTES.includes(f.toLowerCase())) return 1;
  // tokenize top-level groups: (X)n or Element+digits-or-polyatomic
  const toks = []; let i = 0, guard = 0;
  while (i < f.length) {
    if (++guard > 512) return NaN;
    const iAtStart = i;
    if (f[i] === '(') { const j = f.indexOf(')', i); if (j < 0) return NaN;   // unclosed bracket
      const inner = f.slice(i + 1, j); let k = j + 1, num = ''; while (k < f.length && /\d/.test(f[k])) num += f[k++]; toks.push({ grp: inner, n: +(num || 1) }); i = k; continue; }
    // polyatomic without parens
    let matched = null;
    for (const p of POLY.sort((a, b) => b.length - a.length)) if (f.startsWith(p, i) && toks.length > 0) { matched = p; break; }
    if (matched) { i += matched.length; let num = ''; while (i < f.length && /\d/.test(f[i])) num += f[i++]; toks.push({ grp: matched, n: 1, sub: +(num || 1) }); continue; }
    const m = /^([A-Z][a-z]?)(\d*)/.exec(f.slice(i));
    if (!m) return NaN;
    toks.push({ grp: m[1], n: +(m[2] || 1) }); i += m[0].length;
    if (i <= iAtStart) return NaN;                 // never spin on the same character
  }
  if (toks.length < 2) return 1;
  // cation = first token, anion = rest (if rest is single element token, its count; if polyatomic group: its count)
  const cat = toks[0].n; const rest = toks.slice(1);
  if (rest.length === 1) return cat + rest[0].n;
  // e.g. NaHCO3 etc: treat remainder as one anion
  return cat + 1;
}
function osmoticPressure(cM, i = 1, T = 298.15) { return i * cM * 1000 * C.R * T; } // Pa
function osmolarity(cM, i) { return cM * i; }

function jurinHeight(r, gamma = 0.072, theta = 0, rho = 1000) { return 2 * gamma * Math.cos(theta) / (rho * C.g * r); }
function jurinRadius(h, gamma = 0.072, theta = 0, rho = 1000) { return 2 * gamma * Math.cos(theta) / (rho * C.g * h); }
function poiseuilleQ(dp, d, eta, L) { return Math.PI * dp * Math.pow(d, 4) / (128 * eta * L); }
function poiseuilleD(Q, dp, eta, L) { return Math.pow(128 * eta * L * Q / (Math.PI * dp), 0.25); }
function meanVelocity(Q, d) { return Q / (Math.PI * d * d / 4); }
function reynolds(rho, u, Lc, eta) { return rho * u * Lc / eta; }

function capacitorSphere(dCell, eps_r, dMem, V) {
  const A = Math.PI * dCell * dCell; const Cap = C.eps0 * eps_r * A / dMem; const Q = Cap * Math.abs(V);
  return { A, C: Cap, Q, nCharges: Q / C.e, E: Q * Math.abs(V) / 2 };
}
function capacitorFromSpecific(dCell, cSpec_uF_cm2, V) { // specific capacitance (µF/cm²)
  const Acm2 = Math.PI * dCell * dCell * 1e4; const Cap = cSpec_uF_cm2 * 1e-6 * Acm2; const Q = Cap * Math.abs(V);
  return { A: Acm2 / 1e4, C: Cap, Q, nCharges: Q / C.e, E: 0.5 * Cap * V * V };
}
function atpEnergyInSphere(dCell, cATP_M, dG_kJ = 50) { const VL = sphereVolume(dCell) * 1000; const mol = cATP_M * VL; return { VL, mol, molecules: mol * C.NA, E: mol * dG_kJ * 1000 }; }
function atpPerDay(kcal, fraction, kJperMol, MW = 507) { const kJ = kcal * C.kcal * fraction; const mol = kJ / kJperMol; return { kJ, mol, kg: mol * MW / 1000 }; }

// ---------- BIO2/3 energetics ----------
function boltzmannRatio(dE_kJ, RT = C.RT298) { return Math.exp(-dE_kJ / RT); }
function energyForErrorRate(err, RT = C.RT298, steps = 1) { return RT * Math.log(1 / err) / steps; }
function rateEnhancement(ddG_kJ, RT = C.RT298) { return Math.exp(ddG_kJ / RT); }
function enzymeMass(nSubstrate_mol, kcat, t_s, MW) { const nE = nSubstrate_mol / (kcat * t_s); return { nE, grams: nE * MW }; }
function pcr(N0, cycles, eff = 1) { return N0 * Math.pow(1 + eff, cycles); }
function landauer(T = 298.15) { return C.kB * T * Math.LN2; }

// peptide mass / charge
function peptideMass(pep) { const p = parsePeptide(pep).replace(/\*/g, ''); let m = 0; for (const a of p) m += AA_MW[a]; return m - Math.max(0, p.length - 1) * C.h2oMW; }
function peptideChargeAcidic(pep) { const p = parsePeptide(pep); let z = 1; for (const a of p) if ('KRH'.includes(a)) z++; return z; }
function peptideChargeNeutral(pep) { const p = parsePeptide(pep); let z = 0; for (const a of p) { if ('KR'.includes(a)) z++; if ('DE'.includes(a)) z--; } return z; } // termini cancel (+1 −1)
function mzAcidic(pep, protonMass = C.proton) { const M = peptideMass(pep), z = peptideChargeAcidic(pep); return { M, z, mz: (M + z * protonMass) / z }; }
function searchPeptidesByMZ(target, len, tol = 0.6) {
  const aas = Object.keys(AA_MW); const hits = [];
  const rec = (pref) => {
    if (pref.length === len) { const r = mzAcidic(pref); if (Math.abs(r.mz - target) <= tol) hits.push({ seq: pref, ...r }); return; }
    for (const a of aas) rec(pref + a);
  };
  if (len <= 3) rec('');
  // collapse permutations (same composition) for display
  const seen = new Map();
  for (const h of hits) { const k = h.seq.split('').sort().join(''); if (!seen.has(k)) seen.set(k, { ...h, perms: [] }); seen.get(k).perms.push(h.seq); }
  return [...seen.values()].sort((a, b) => Math.abs(a.mz - target) - Math.abs(b.mz - target));
}
function toHP(pep) { return parsePeptide(pep).split('').map(hpOf).join(' '); }
function matchesHP(pep, hp) {
  const p = parsePeptide(pep); hp = hp.toUpperCase().replace(/[^HP]/g, '');
  if (p.length !== hp.length) return { ok: false, why: 'length differs' };
  const bad = [];
  for (let i = 0; i < p.length; i++) { const x = hpOf(p[i]); if (x.length === 1 && x !== hp[i]) bad.push({ pos: i + 1, aa: p[i], is: x, need: hp[i] }); }
  return { ok: bad.length === 0, bad };
}

function mutantLibrary(L, nAlph = 20) {
  const k = nAlph - 1; const singles = L * k; const doubles = L * (L - 1) / 2 * k * k;
  return { singles, doubles, upToDouble: singles + doubles, fullyRandom: Math.pow(nAlph, L) };
}
function synthesisYield(perStep, nCouplings) { return Math.pow(perStep, nCouplings); }
function maxLengthForYield(perStep, target) { return Math.floor(Math.log(target) / Math.log(perStep)); }

function entropicForce(R, contourL, persistence, T = 298.15) {
  const l = 2 * persistence; const N = contourL / l; return { kuhn: l, N, f: 3 * C.kB * T * R / (N * l * l) };
}
function foldingEntropy(nAA, states = 3, T = 298.15) { const S = nAA * C.kB * Math.log(states); return { S_perMolecule: S, TS_kJmol: S * T * C.NA / 1000, S_kB: nAA * Math.log(states) }; }
function levinthal(nAA, states = 3, tPerState = 1e-9) { const log10N = nAA * Math.log10(states); return { log10N, log10t: log10N + Math.log10(tPerState) }; }

// antivenom / antibodies
function weightedMW(parts) { // [{mw, pct}]
  const s = parts.reduce((a, p) => a + p.pct, 0); return parts.reduce((a, p) => a + p.mw * p.pct, 0) / s;
}
function antibodyNeeded(toxin_g, toxinMW, abPerToxin, abMW = 150000) { const n = toxin_g / toxinMW; const nAb = n * abPerToxin; return { molToxin: n, molAb: nAb, gAb: nAb * abMW }; }

// microbial growth
function growthRate(g) { return Math.LN2 / g; }
function growthN(N0, mu, t) { return N0 * Math.exp(mu * t); }
function timeToReach(N0, N, mu) { return Math.log(N / N0) / mu; }
function inoculum(N, mu, t) { return N / Math.exp(mu * t); }
function muFromCounts(N0, N, dt) { return Math.log(N / N0) / dt; }
function doublings(N0, N) { return Math.log2(N / N0); }

function genotypes(nAlleles) { return nAlleles * (nAlleles + 1) / 2; }
function allometric(Y0, M, b) { return Y0 * Math.pow(M, b); }

// Needleman–Wunsch global alignment (course scoring: match +1, mismatch −1, gap −1)
function needlemanWunsch(a, b, match = 1, mismatch = -1, gap = -1) {
  a = a.toUpperCase(); b = b.toUpperCase();
  const n = a.length, m = b.length; const F = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) F[i][0] = i * gap; for (let j = 0; j <= m; j++) F[0][j] = j * gap;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) F[i][j] = Math.max(F[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? match : mismatch), F[i - 1][j] + gap, F[i][j - 1] + gap);
  let i = n, j = m, A = '', B = '';
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && F[i][j] === F[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? match : mismatch)) { A = a[i - 1] + A; B = b[j - 1] + B; i--; j--; }
    else if (i > 0 && F[i][j] === F[i - 1][j] + gap) { A = a[i - 1] + A; B = '-' + B; i--; }
    else { A = '-' + A; B = b[j - 1] + B; j--; }
  }
  return { score: F[n][m], A, B, F };
}

function extinctionsExpected(rateEMSY, nSpecies, years) { return rateEMSY * nSpecies / 1e6 * years; }
function pHRatio(pH1, pH2) { return Math.pow(10, pH1 - pH2); } // [H+]2/[H+]1

if (typeof module !== 'undefined') module.exports = { C, AA_BY_CODON, CODONS_BY_AA, AA_MW, AA_CLASS, AA3, hpOf, translate, revComp, toRNA, toDNA, parsePeptide, countEncodings, encodes, classifyMutation, findORFs, orfProbability, expectedORFs, seqSpace, minCodonLength, canEncode, bitsFor, basesPerSymbol, textToBases, genomeBytes, mixtureBytes, sphereVolume, moleculesToConc, concToMolecules, diffusionTime, diffusionDistance, stokesEinsteinD, stokesEinsteinR, radiusFromTrajectory, swimVsWait, dragForce, vantHoffI, osmoticPressure, osmolarity, jurinHeight, jurinRadius, poiseuilleQ, poiseuilleD, meanVelocity, reynolds, capacitorSphere, capacitorFromSpecific, atpEnergyInSphere, atpPerDay, boltzmannRatio, energyForErrorRate, rateEnhancement, enzymeMass, pcr, landauer, peptideMass, peptideChargeAcidic, peptideChargeNeutral, mzAcidic, searchPeptidesByMZ, toHP, matchesHP, mutantLibrary, synthesisYield, maxLengthForYield, entropicForce, foldingEntropy, levinthal, weightedMW, antibodyNeeded, growthRate, growthN, timeToReach, inoculum, muFromCounts, doublings, genotypes, allometric, needlemanWunsch, extinctionsExpected, pHRatio };
