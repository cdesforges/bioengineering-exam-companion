// Reworded / renumbered versions of real exam questions.
// Nothing here uses the original wording or the original numbers.
const fs = require('fs'), path = require('path');
const C = require('../src/calc.js');
C.fmt = (x, u) => { if (x == null || !isFinite(x)) return '—'; if (x === 0) return '0 ' + (u || ''); const a = Math.abs(x); let s = (a >= 1e5 || a < 1e-3) ? x.toExponential(4).replace('e', ' × 10^').replace('^+', '^') : x.toPrecision(5).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); return s + (u ? ' ' + u : ''); };
C.time = s => s < 1e-6 ? (s * 1e9).toPrecision(3) + ' ns' : s < 1e-3 ? (s * 1e6).toPrecision(3) + ' µs' : s < 1 ? (s * 1e3).toPrecision(3) + ' ms' : s < 90 ? s.toPrecision(3) + ' s' : s < 5400 ? (s / 60).toPrecision(3) + ' min' : s < 1.7e5 ? (s / 3600).toPrecision(3) + ' h' : s < 3e7 ? (s / 86400).toPrecision(3) + ' days' : (s / 3.156e7).toPrecision(3) + ' years';
const CALCS = require('../src/calcdefs.js');
const EXAMS = require('../src/exams.js');
const FORMULAS = require('../src/formulas.js');
const THEORY = require('../src/theory.js');
const { CONSTANTS, FACTS, GLOSSARY, AATABLE, EXAMTIPS } = require('../src/ref.js');
const SLIDES = require('../src/slides.js');
const buildQA = require('../src/qa/index.js');
const QA = buildQA([['BIO1', require('../src/qa/bio1.js')], ['BIO2', require('../src/qa/bio2.js')], ['BIO3', require('../src/qa/bio3.js')],
  ['BIO4', require('../src/qa/bio4.js')], ['BIO5', require('../src/qa/bio5.js')], ['BIO6', require('../src/qa/bio6.js')], ['', require('../src/qa/compare.js')]],
  GLOSSARY, FACTS, FORMULAS, CONSTANTS, AATABLE, EXAMS, CALCS);
eval(fs.readFileSync(path.join(__dirname, '../src/search.js'), 'utf8'));
eval(fs.readFileSync(path.join(__dirname, '../src/assist.js'), 'utf8'));

// the same index the page builds
const INDEX = [];
const idx = (p, a, t, b, g, extra) => INDEX.push(Object.assign({ page: p, anchor: a, title: t, raw: b, tag: g }, extra || {}));
FORMULAS.forEach(f => idx('formulas', f.id, f.name, [f.tex, f.use, f.intuition, f.worked, ...f.vars.map(v => v.join(' '))].join(' · '), f.mod));
CALCS.forEach(c => idx('calcs', 'calc-' + c.id, 'Calculator: ' + c.name, c.why + ' · ' + c.formula + ' · ' + c.inputs.map(i => i.label).join(', '), c.mod));
Object.entries(THEORY).forEach(([k, v]) => v.sections.forEach((s, i) => idx('t' + k, k + '-s' + i, v.title.split('— ')[1] + ' → ' + s.h, s.b.join(' '), k)));
EXAMS.forEach(e => e.qs.forEach(q => idx('exams', null, e.id + ': ' + q.q.slice(0, 90), q.q + ' ' + q.o.join(' ') + ' ' + (q.ex || ''), q.mod)));
GLOSSARY.forEach(g => idx('glossary', 'g', g[0], g[1], g[2]));
CONSTANTS.forEach(c => idx('ref', null, c[0] + ' = ' + c[2], c[1] + ' ' + c[3], 'const'));
FACTS.forEach(f => idx('ref', null, f[0], f[1], 'number'));
AATABLE.forEach(a => idx('ref', null, a[2], 'MW ' + a[3] + ' ' + a[4], 'amino acid'));
QA.forEach((e, i) => idx('qa', 'qa-' + i, e.q, e.a + ' · ' + e.x, e.m || 'Q&A', { qa: e, qi: i, weight: e.src === 'recipe' ? 0.82 : 1 }));
Object.entries(SLIDES).forEach(([m, ps]) => ps.forEach(p => { if (p.t && p.t.length > 25) idx('slides', null, m + ' slide ' + p.n + ': ' + p.h, p.t, m, { slide: { mod: m, n: p.n } }); }));

let pass = 0, fail = 0; const fails = [];
function ck(name, ok, info) { ok ? pass++ : (fail++, fails.push(name + ' :: ' + info)); }

// ---------- A. numeric questions, reworded AND renumbered ----------
// `expect` is computed independently in the test, from first principles.
const NUM = [
{n:"capacitor/ATP ratio", calc:"atpcap",
 t:"A round cell measuring 8 µm across holds ATP at 2 mM. Its lipid bilayer behaves as a capacitor of about 1 µF/cm2 and sits at a transmembrane potential of 60 mV. Hydrolysing a mole of ATP liberates roughly 55 kJ. Approximately how many times larger is the stored chemical energy than the stored electrical energy?",
 expect:()=>{const d=8e-6,V=Math.PI/6*d**3*1000,n=2e-3*V,E=n*55e3;const A=Math.PI*d*d*1e4,Cc=1e-6*A,Ee=0.5*Cc*0.06**2;return E/Ee;}, row:/E\(ATP\)\/E\(charge\)/},
{n:"Reynolds from flow", calc:"flow",
 t:"Liquid passes along a 2 cm long vessel at a volumetric rate of 25 µl/s under a driving pressure of 0.2 bar. Treat the liquid as water, with viscosity 1e-3 Pa s and density 1000 kg/m3. Estimate the Reynolds number of this flow.",
 expect:()=>{const Q=25e-9,dp=0.2e5,L=0.02,eta=1e-3;const d=Math.pow(128*eta*L*Q/(Math.PI*dp),0.25);const u=Q/(Math.PI*d*d/4);return 1000*u*d/eta;}, row:/Reynolds number \(L = diameter\)/},
{n:"capillary rise", calc:"jurin",
 t:"Assuming perfect wetting, to what height does water climb in a vertical tube whose radius is 30 µm? Take the surface tension of water as 72 mN/m.",
 expect:()=>2*0.072/(1000*9.81*30e-6), row:/Rise height h/},
{n:"diffusion time", calc:"diffusion",
 t:"A signalling molecule has a diffusion coefficient of 4e-10 m2/s. Roughly how long does it take to spread across a gap of 50 µm?",
 expect:()=>(50e-6)**2/(2*4e-10), row:/Time to diffuse x/},
{n:"enzyme mass", calc:"enzmass",
 t:"An industrial enzyme of molecular weight 60 kDa has a turnover number of 2000 s-1. You must convert 2 L of a 1.5 M substrate solution completely within 30 minutes. What mass of enzyme is required?",
 expect:()=>{const nS=1.5*2;return nS/(2000*1800)*60000;}, row:/Mass of enzyme/},
{n:"inoculum", calc:"growth",
 t:"A fermentation must reach 2e8 bacteria per ml. The organism doubles every 45 minutes and the run may last 18 hours. What starting density is needed?",
 expect:()=>2e8/Math.pow(2,18/0.75), row:/Required inoculum/},
{n:"growth rate from counts", calc:"mu",
 t:"A culture rises from 2e5 to 4e8 cells per ml over 7 hours in the exponential phase. What is its specific growth rate?",
 expect:()=>Math.log(4e8/2e5)/7, row:/Specific growth rate/},
{n:"osmotic pressure", calc:"osmotic",
 t:"What osmotic pressure does a 0.4 mol/L solution of CaCl2 exert at 310 K, assuming ideal behaviour?",
 expect:()=>3*0.4*1000*8.314*310, row:/Osmotic pressure/},
{n:"rate enhancement", calc:"rate",
 t:"An enzyme lowers the activation barrier of a reaction from 36 kJ/mol to 14 kJ/mol. Assuming an unchanged pre-exponential factor and RT = 2.5 kJ/mol, by what factor is the reaction accelerated?",
 expect:()=>Math.exp((36-14)/2.5), row:/Rate enhancement/},
{n:"proofreading energy", calc:"proofread",
 t:"Equilibrium binding alone must deliver an error frequency of one in a million. With kBT equal to 2.5 kJ/mol, what free-energy difference between correct and incorrect binding does that require?",
 expect:()=>2.5*Math.log(1e6), row:/Required ΔE/},
{n:"antibody mass", calc:"antivenom",
 t:"A bite delivers 0.08 g of a toxin whose molar mass is 20 kDa. Using the conservative assumption of four IgG molecules (150 kDa each) per toxin molecule, how much antibody is needed?",
 expect:()=>0.08/20000*4*150000, row:/Mass of antibody/},
{n:"library size", calc:"library",
 t:"You intend to mutate 12 positions of a binding site. How many distinct single and double mutants exist in total?",
 expect:()=>12*19+12*11/2*361, row:/Singles \+ doubles/},
{n:"sequence encodings", calc:"codon",
 t:"Consider the peptide Trp-Cys-Leu-Gly-Met followed by a stop. How many distinct DNA sequences could encode it?",
 expect:()=>1*2*6*4*1*3, row:/Number of DNA sequences encoding/},
{n:"molecules to concentration", calc:"conc",
 t:"A spherical compartment 2 µm in diameter contains 500 copies of a molecule. What concentration is that?",
 expect:()=>500/(6.02214e23*(Math.PI/6*(2e-6)**3*1000)), row:/^Concentration$/},
{n:"peptide synthesis yield", calc:"synth",
 t:"Solid-phase synthesis couples with 97.5 % efficiency per step. What overall yield of correct product remains after 40 couplings?",
 expect:()=>Math.pow(0.975,40), row:/Overall yield/},
{n:"entropic force ratio", calc:"entropic",
 t:"Two polymers of identical contour length are stretched to the same end-to-end distance. One has a persistence length of 40 nm, the other of 1.5 nm. What is the ratio of the forces required?",
 expect:()=>(2*40e-9)/(2*1.5e-9), row:/Force ratio/},
{n:"information content", calc:"info",
 t:"A bacterial chromosome comprises 3.2 million base pairs. How many bytes of information does that correspond to?",
 expect:()=>3.2e6*2/8, row:/Genome bytes/},
{n:"PCR amplification", calc:"pcr",
 t:"Beginning from 50 template molecules and assuming perfect doubling, how many copies exist after 22 thermal cycles?",
 expect:()=>50*Math.pow(2,22), row:/Final copies/},
{n:"diploid genotypes", calc:"genotypes",
 t:"A locus is present as five different variants in a diploid population. How many genotype combinations are possible?",
 expect:()=>5*6/2, row:/Distinct diploid genotypes/},
{n:"ATP per day", calc:"atpday",
 t:"Someone consumes 2600 kcal in a day and devotes 40 % of it to making ATP, at a cost of 32 kJ per mole. What mass of ATP is that?",
 expect:()=>2600*4.184*0.4/32*507, row:/Mass of ATP per day/},
{n:"m/z of a peptide", calc:"mz",
 t:"At low pH, what mass-to-charge ratio would the tripeptide KYD give in a mass spectrometer?",
 expect:()=>{const M=146.19+181.19+133.10-2*18.015;return (M+2*1.008)/2;}, row:/^m\/z$/},
{n:"folding entropy", calc:"folding",
 t:"Estimate the conformational entropy cost of folding a 250-residue chain, assuming three accessible conformations per residue at 298 K.",
 expect:()=>250*8.314*298*Math.log(3)/1000, row:/TΔS on folding/},
{n:"ORF probability", calc:"orf",
 t:"In a random sequence read in one frame, how likely is an open reading frame coding for 120 amino acids?",
 expect:()=>(1/64)*Math.pow(1-3/64,119)*(3/64), row:/P\(random ORF/},
{n:"Stokes-Einstein", calc:"stokes",
 t:"A globular particle of radius 8 nm sits in water at 293 K with viscosity 1.0e-3 Pa s. What is its diffusion coefficient?",
 expect:()=>1.380649e-23*293/(6*Math.PI*1e-3*8e-9), row:/Diffusion coefficient D/},
{n:"shannon diversity", calc:"shannon",
 t:"A community contains four taxa in the proportions 50, 25, 15 and 10 percent. What is its Shannon diversity index?",
 expect:()=>{const p=[.5,.25,.15,.10];return -p.reduce((a,x)=>a+x*Math.log(x),0);}, row:/Shannon H/},
{n:"swim or wait", calc:"swim",
 t:"A microorganism moves at 45 µm/s. Its nutrient has a diffusion coefficient of 600 µm2/s. Beyond what distance is it quicker to swim than to wait?",
 expect:()=>2*600e-12/45e-6, row:/Crossover distance/},
{n:"ribosomes needed", calc:"ribosomes",
 t:"A cell must assemble 5 million protein molecules of 250 residues each within 30 minutes. Each ribosome adds 18 amino acids per second. How many ribosomes are required?",
 expect:()=>5e6*250/(18*1800), row:/Ribosomes needed/},
];

console.log('--- A. reworded + renumbered calculation questions ---');
for (const t of NUM) {
  const qs = parseQuantities(questionBody(t.t)).filter(x => x.dim);
  const runs = buildCalcRuns(t.t, qs, CALCS, C);
  const ids = runs.map(r => r.def.id);
  ck('[' + t.n + '] picks ' + t.calc, ids.includes(t.calc), 'got ' + JSON.stringify(ids));
  const run = runs.find(r => r.def.id === t.calc);
  if (!run) { console.log('  MISS  ' + t.n + ' -> ' + ids.join(',')); continue; }
  const row = (run.res.rows || []).find(r => t.row.test(String(r[0])));
  ck('[' + t.n + '] has row ' + t.row, !!row, 'rows: ' + (run.res.rows || []).map(r => r[0]).join(' | '));
  if (!row) continue;
  const txt = String(row[1]);
  const cands = [];
  const canon = parseQuantities(txt).filter(q => isFinite(q.v))[0];
  if (canon) cands.push(canon.v);
  const lead = /(-?\d+(?:\.\d+)?)(?:\s*(?:×|x)\s*10\^(-?\d+)|e(-?\d+))?/.exec(txt);
  if (lead) cands.push(+lead[1] * Math.pow(10, +(lead[2] || lead[3] || 0)));
  const want = t.expect();
  const ratio = Math.min(...cands.map(c => Math.max(Math.abs(c / want), Math.abs(want / c))));
  const got = { v: cands[Math.min(...cands.map((c, i) => [Math.max(Math.abs(c / want), Math.abs(want / c)), i])).length ? 0 : 0] };
  got.v = cands.reduce((a, c) => Math.max(Math.abs(c / want), Math.abs(want / c)) < Math.max(Math.abs(a / want), Math.abs(want / a)) ? c : a, cands[0]);
  const ok = ratio < 1.05;
  ck('[' + t.n + '] value correct', ok, 'got ' + (got ? got.v.toPrecision(5) : 'none') + ' want ' + want.toPrecision(5) + ' (ratio ' + (isFinite(ratio) ? ratio.toFixed(3) : '∞') + ')');
  console.log((ok ? '  ok   ' : '  FAIL ') + t.n.padEnd(26) + ' → ' + (got ? (+got.v.toPrecision(5)) : '—') + '  (expected ' + (+want.toPrecision(5)) + ')  [' + ids[0] + ']');
}

// ---------- B. reworded theory questions: does the right Q&A come up? ----------
const THEO = [
{n:"biofilm behaviour", t:"For what reason do bacteria living inside a surface-attached community respond differently to treatment than the same strain grown in a shaken flask?", want:/gradient|oxygen|nutrient/i},
{n:"conjugation", t:"Two bacterial cells touch and one passes a circular piece of DNA to the other. What is this process called?", want:/conjugation/i},
{n:"H2 acceptor", t:"During respiration without oxygen, which of these substances is unable to serve as the terminal electron acceptor?", want:/H2|hydrogen|donor/i},
{n:"kinetic proofreading", t:"Why is a second checking step needed when the ribosome selects the matching transfer RNA?", want:/proofread|error rate|free energy|1 in 10/i},
{n:"phage display idea", t:"What is the central concept shared by all methods that present engineered proteins on a particle surface for selection?", want:/genotype|phenotype|sequence information|retriev/i},
{n:"overfitting", t:"A predictor is excellent on the data it was trained on but disappointing on fresh laboratory measurements. What has gone wrong?", want:/overfit|noise|spurious/i},
{n:"autoencoder", t:"A network compresses a protein sequence into a small internal representation and then rebuilds the same sequence from it. What kind of network is that?", want:/autoencoder|latent/i},
{n:"gene drive", t:"Explain the technique that makes a chosen genetic element appear in almost every descendant rather than only half of them.", want:/gene drive|inherit|50/i},
{n:"de-extinction requirement", t:"Besides a reconstructed genome, what else must you have before an extinct mammal could be brought back?", want:/egg cell|surrogate|closely related/i},
{n:"water density", t:"At what temperature is liquid water at its heaviest per unit volume?", want:/4 ?°?C|density/i},
{n:"lac operon logic", t:"Under which combination of sugar availability does the bacterium strongly switch on the enzymes for milk sugar?", want:/lactose.*glucose|AND NOT|cAMP|CRP/i},
{n:"IDR function", t:"Which job is NOT performed by the shapeless stretches found in many eukaryotic proteins?", want:/catalys|active site|metabolite/i},
{n:"biodiversity leakage", t:"Turning farmland in one country into protected woodland can increase forest clearance elsewhere. What is this effect called?", want:/leakage/i},
{n:"ALE limits", t:"Which outcome cannot be reached by simply culturing an organism for many generations under selection?", want:/genetic code|orthogonal|expand/i},
{n:"nanobody advantage", t:"Why might a single-domain camelid binder work better than a conventional immunoglobulin for reaching a buried pocket?", want:/small|penetrat|cryptic|active site|stable/i},
{n:"ocean acidification", t:"Explain why a more acidic sea takes up less carbon dioxide.", want:/carbonate|solubilis|dissolv/i},
{n:"molecular clock", t:"On what basis can the ribosomal gene be used to time the divergence of all organisms?", want:/conserved|all organisms|constant rate|chronometer/i},
{n:"transistor analogy", t:"A membrane protein that opens and closes according to the voltage across the membrane is the biological counterpart of which electronic component?", want:/transistor/i},
{n:"attention", t:"What does the weighting mechanism inside a transformer actually accomplish?", want:/focus|weigh|importance|distant/i},
{n:"nonsense mutation", t:"What is the term for a base change that turns an amino acid codon into a termination signal?", want:/nonsense|stop/i},
{n:"great plate count anomaly", t:"Why do microscope counts of a soil sample far exceed the number of colonies that grow on agar?", want:/culturable|plate count anomaly|only a minor part/i},
{n:"ATP equilibrium", t:"In which of these forms would a cell be unable to keep any usable energy?", want:/equilibrium/i},
{n:"Luria-Delbruck", t:"Which experiment demonstrated that resistance appears before the challenge rather than because of it?", want:/Luria|random|variance/i},
{n:"dual use", t:"Why does the ability to invent new proteins on a computer worry biosecurity specialists?", want:/dual|harmful|toxin|misuse/i},
{n:"HP model", t:"In the simplified two-letter description of a protein chain, which group do tyrosine and tryptophan belong to?", want:/H\b|hydrophobic|aromatic/i},
];
console.log('\n--- B. reworded theory questions: top Q&A retrieved ---');
for (const t of THEO) {
  const terms = keyTerms(t.t, 9).join(' ');
  const hits = runSearch(INDEX.filter(e => e.qa), terms).hits.slice(0, 3);
  const joined = hits.map(h => h.e.qa.q + ' ' + h.e.qa.a).join(' ');
  const top = hits[0] ? hits[0].e.qa.q : '(none)';
  const ok = t.want.test(joined);
  ck('[theory:' + t.n + ']', ok, 'top="' + top.slice(0, 70) + '"');
  console.log((ok ? '  ok   ' : '  FAIL ') + t.n.padEnd(26) + ' → ' + top.slice(0, 68));
}

// ---------- C. reworded sequence / text-input questions ----------
const SEQ = [
{n:"mutation classifier", calc:"mutation",
 t:"The DNA sequence ATG CAC TTT GGA TGG codes for a pentapeptide. Which of the following single-base changes is a nonsense mutation? a) ATG CAC TTT GGA TGA b) ATG CAC TTC GGA TGG c) ATG CAT TTT GGA TGG d) ATG CAC TTT GGC TGG",
 check:(res)=>/nonsense/i.test(JSON.stringify(res.rows)) && /TGA/.test(JSON.stringify(res.rows))},
{n:"HP translator", calc:"hp",
 t:"Using the two-letter hydrophobic/polar alphabet, which sequence CANNOT be written as HPPHHPH? a) FSTLIQW b) WKNMLDA c) ILDILYE",
 check:(res)=>/HPPHHPH|H P|does not|cannot|✗|no/i.test(JSON.stringify(res.rows))},
{n:"alternative codes", calc:"altcode",
 t:"Which of these alternative genetic codes could NOT encode 25 different amino acids plus a stop signal? a) 4 bases with codons of length 3 b) 6 bases with codons of length 2 c) 2 bases with codons of length 4 d) 3 bases with codons of length 3",
 check:(res)=>/16|2\^4|cannot|insufficient|too few|< ?26/i.test(JSON.stringify(res.rows))},
{n:"sequence space ordering", calc:"seqspace",
 t:"Order these from the smallest number of possible sequences to the largest: a) a peptide of 6 amino acids b) a DNA strand of 14 nucleotides c) a protein of 9 amino acids",
 check:(res)=>{const j=JSON.stringify(res.rows); return /20\^6/.test(j) && /4\^14/.test(j) && /20\^9/.test(j);}},
{n:"alignment", calc:"align",
 t:"Align the two peptides ACGTTGCA and ACGTGCA with a match score of +1, a mismatch of -1 and a gap penalty of -2. What is the optimal score?",
 check:(res)=>/score/i.test(JSON.stringify(res.rows))},
{n:"particle size from trajectory", calc:"brownian",
 t:"A particle tracked in water at 298 K (viscosity 1e-3 Pa s) wanders 3 µm in 2 s of two-dimensional motion. What is its radius?",
 check:(res)=>{const m=/([\d.]+(?:e-?\d+)?)\s*nm/.exec(JSON.stringify(res.rows)); if(!m) return false;
   const D=(3e-6)**2/(2*2*2), r=1.380649e-23*298/(6*Math.PI*1e-3*D); return Math.abs((+m[1])*1e-9/r-1)<0.15;}},
];
console.log('\n--- C. reworded sequence / option questions ---');
for (const t of SEQ) {
  const qs = parseQuantities(questionBody(t.t)).filter(x => x.dim);
  const runs = buildCalcRuns(t.t, qs, CALCS, C);
  const ids = runs.map(r => r.def.id);
  ck('[' + t.n + '] picks ' + t.calc, ids.includes(t.calc), 'got ' + JSON.stringify(ids.slice(0, 4)));
  const run = runs.find(r => r.def.id === t.calc);
  if (!run) { console.log('  MISS  ' + t.n); continue; }
  let ok = false; try { ok = t.check(run.res); } catch (e) { ok = false; }
  ck('[' + t.n + '] output sane', ok, JSON.stringify((run.res.rows || []).slice(0, 4)));
  console.log((ok ? '  ok   ' : '  FAIL ') + t.n.padEnd(26) + ' → ' + (run.res.rows || []).slice(0, 2).map(r => r[0] + '=' + String(r[1]).slice(0, 40)).join(' | '));
}

// ---------- D. second batch of reworded theory questions ----------
const THEO2 = [
{n:"why 1e9 cells/ml ceiling", t:"What sets the upper limit on how many bacteria a millilitre of rich broth can hold?", want:/1e9|10\^9|volume|packing|nutrient/i},
{n:"population heterogeneity", t:"Why is it useful for a genetically identical population to have cells doing different things?", want:/bet.?hedging|heterogene|subpopulation|persister/i},
{n:"CRISPR origin", t:"What is the natural biological role of the system now used for genome editing?", want:/adaptive immun|phage|spacer|defence|defense/i},
{n:"codon degeneracy", t:"Why can several different triplets specify the same building block?", want:/degenerat|redundan|64|20/i},
{n:"misfolding disease", t:"Which class of illness arises when polypeptides clump together instead of folding properly?", want:/misfold|aggregat|neurodegener|amyloid/i},
{n:"turnover number", t:"What does it mean that an enzyme performs 1000 conversions every second?", want:/turnover|kcat|per second|catalytic/i},
{n:"ribosome composition", t:"Is the machine that makes proteins built from protein or from nucleic acid?", want:/rRNA|ribozyme|RNA/i},
{n:"laminar flow at small scale", t:"Why does stirring not help a bacterium mix its surroundings?", want:/laminar|Reynolds|viscous|diffusion/i},
{n:"directed evolution loop", t:"Describe the repeated cycle used to improve a protein in the laboratory without knowing its structure.", want:/diversif|screen|select|iterat|round/i},
{n:"why proteins are not stable forever", t:"What limits how long a folded protein keeps working inside a cell?", want:/degrad|turnover|denatur|proteas|marginal/i},
{n:"horizontal gene transfer routes", t:"By which three routes can a bacterium acquire DNA from outside its own lineage?", want:/transformation|conjugation|transduction/i},
{n:"anaerobic energy yield", t:"Why does a cell get far less energy from sugar when oxygen is absent?", want:/ATP|fermentation|electron acceptor|oxidis|less/i},
{n:"synthetic minimal cell", t:"What was learned from stripping a bacterial genome down to the smallest working set of genes?", want:/minimal|essential|JCVI|Mycoplasma|unknown function/i},
{n:"protein design vs prediction", t:"How does inventing a new sequence for a desired shape differ from guessing the shape of a known sequence?", want:/inverse|design|predict/i},
{n:"antibiotic resistance spread", t:"Why does using one antibiotic on a farm matter for hospitals far away?", want:/horizontal|plasmid|resistance gene|spread|mobile/i},
];
console.log('\n--- D. second batch of reworded theory questions ---');
for (const t of THEO2) {
  const terms = keyTerms(t.t, 9).join(' ');
  const hits = runSearch(INDEX.filter(e => e.qa), terms).hits.slice(0, 3);
  const joined = hits.map(h => h.e.qa.q + ' ' + h.e.qa.a).join(' ');
  const ok = t.want.test(joined);
  ck('[theory2:' + t.n + ']', ok, 'top="' + (hits[0] ? hits[0].e.qa.q : '(none)').slice(0, 70) + '"');
  console.log((ok ? '  ok   ' : '  FAIL ') + t.n.padEnd(28) + ' → ' + (hits[0] ? hits[0].e.qa.q : '(none)').slice(0, 64));
}

// ---------- E. second renumbered case per calculator, with unit twists ----------
const NUM2 = [
{n:"diffusion, mm scale", calc:"diffusion",
 t:"A metabolite with a diffusion coefficient of 1e-9 m2/s must cross a gap of 0.2 mm. How long does that take?",
 expect:()=>(2e-4)**2/(2*1e-9), row:/Time to diffuse x/},
{n:"capillary rise from diameter", calc:"jurin",
 t:"Water wets a glass capillary of diameter 0.5 mm perfectly. How high does the column stand? Surface tension 72 mN/m.",
 expect:()=>2*0.072/(1000*9.81*2.5e-4), row:/Rise height h/},
{n:"Stokes-Einstein, mPa s", calc:"stokes",
 t:"What is the diffusion coefficient of a 12 nm protein complex in a medium of viscosity 0.89 mPa s at 310 K?",
 expect:()=>1.380649e-23*310/(6*Math.PI*0.89e-3*12e-9), row:/Diffusion coefficient D/},
{n:"osmotic in celsius", calc:"osmotic",
 t:"What osmotic pressure does physiological saline, 0.15 M NaCl, exert at 37 °C?",
 expect:()=>2*0.15*1000*8.314*310.15, row:/Osmotic pressure/},
{n:"growth rate, minutes", calc:"mu",
 t:"An exponential culture climbs from 1e3 to 1e7 cells per ml in 200 minutes. What is the specific growth rate per hour?",
 expect:()=>Math.log(1e4)/(200/60), row:/Specific growth rate/},
{n:"enzyme mass, mmol", calc:"enzmass",
 t:"You need to turn over 500 mmol of substrate in 10 minutes using an enzyme of 45 kDa with a turnover number of 50 s-1. How much enzyme?",
 expect:()=>0.5/(50*600)*45000, row:/Mass of enzyme/},
{n:"ATP per day from MJ", calc:"atpday",
 t:"A person takes in 10 MJ of food energy per day and channels 35 % of it into ATP synthesis at a cost of 30 kJ per mole. What mass of ATP is made?",
 expect:()=>10e6/1000*0.35/30*507, row:/Mass of ATP per day/},
{n:"PCR from one molecule", calc:"pcr",
 t:"Starting from a single template molecule with perfect doubling, how many copies are present after 30 cycles?",
 expect:()=>Math.pow(2,30), row:/Final copies/},
{n:"library, 3 positions", calc:"library",
 t:"You randomise 3 positions in a binding loop. How many single and double mutants are there altogether?",
 expect:()=>3*19+3*2/2*361, row:/Singles \+ doubles/},
{n:"m/z of GF", calc:"mz",
 t:"What m/z does the dipeptide GF give at acidic pH?",
 expect:()=>{const M=75.07+165.19-18.015; return (M+1.008)/1;}, row:/^m\/z$/},
{n:"info from Mbp", calc:"info",
 t:"A genome of 4.6 Mbp is stored as a computer file. How many bytes does the sequence need?",
 expect:()=>4.6e6*2/8, row:/Genome bytes/},
{n:"folding entropy, 2 states", calc:"folding",
 t:"Estimate the entropic penalty of folding a 100-residue protein at 310 K if each residue has 2 accessible conformations when unfolded.",
 expect:()=>100*8.314*310*Math.log(2)/1000, row:/TΔS on folding/},
{n:"synthesis, 99 % x 25", calc:"synth",
 t:"A peptide is assembled in 25 coupling steps, each 99 % efficient. What fraction of the chains are full length?",
 expect:()=>Math.pow(0.99,25), row:/Overall yield/},
{n:"swim or wait, mm/s", calc:"swim",
 t:"A flagellated cell swims at 0.05 mm/s. Its substrate diffuses with 500 µm2/s. Above what distance does swimming beat waiting?",
 expect:()=>2*500e-12/5e-5, row:/Crossover distance/},
{n:"capacitor ratio, 20 µm cell", calc:"atpcap",
 t:"A spherical cell 20 µm in diameter holds 5 mM ATP, each mole of which yields 50 kJ/mol on hydrolysis. Its membrane has a specific capacitance of 1 µF/cm2 and a potential of 70 mV. How many times more energy is stored chemically than electrically?",
 expect:()=>{const d=20e-6,V=Math.PI/6*d**3*1000,E=5e-3*V*50e3;const A=Math.PI*d*d*1e4,Cc=1e-6*A,Ee=0.5*Cc*0.07**2;return E/Ee;}, row:/E\(ATP\)\/E\(charge\)/},
{n:"proofreading, 1 in 10^3", calc:"proofread",
 t:"Equilibrium discrimination must reach an error rate of 1 in 10^3. With kBT = 2.5 kJ/mol, what binding free-energy difference is needed?",
 expect:()=>2.5*Math.log(1000), row:/Required ΔE/},
{n:"antibody, two per toxin", calc:"antivenom",
 t:"A sting delivers 25 mg of a toxin of 8 kDa. Assuming two IgG molecules of 150 kDa each are needed per toxin molecule, what mass of antibody must be given?",
 expect:()=>0.025/8000*2*150000, row:/Mass of antibody/},
{n:"genotypes, 8 alleles", calc:"genotypes",
 t:"How many diploid genotypes can be formed from 8 alleles at one locus?",
 expect:()=>8*9/2, row:/Distinct diploid genotypes/},
{n:"molecules to conc, 5 µm cell", calc:"conc",
 t:"A spherical cell of diameter 5 µm holds 12000 copies of a transcription factor. What is its concentration?",
 expect:()=>12000/(6.02214e23*(Math.PI/6*(5e-6)**3*1000)), row:/^Concentration$/},
{n:"rate enhancement, RT given", calc:"rate",
 t:"Catalysis drops the barrier from 80 kJ/mol to 45 kJ/mol. With RT = 2.5 kJ/mol and an unchanged prefactor, what is the speed-up?",
 expect:()=>Math.exp((80-45)/2.5), row:/Rate enhancement/},
];
console.log('\n--- E. second renumbered case per calculator ---');
for (const t of NUM2) {
  const qs = parseQuantities(questionBody(t.t)).filter(x => x.dim);
  const runs = buildCalcRuns(t.t, qs, CALCS, C);
  const ids = runs.map(r => r.def.id);
  ck('[' + t.n + '] picks ' + t.calc, ids.includes(t.calc), 'got ' + JSON.stringify(ids));
  const run = runs.find(r => r.def.id === t.calc);
  if (!run) { console.log('  MISS  ' + t.n.padEnd(28) + ' → ' + ids.join(',')); continue; }
  const row = (run.res.rows || []).find(r => t.row.test(String(r[0])));
  ck('[' + t.n + '] has row', !!row, 'rows: ' + (run.res.rows || []).map(r => r[0]).join(' | '));
  if (!row) continue;
  const txt = String(row[1]); const cands = [];
  const canon = parseQuantities(txt).filter(q => isFinite(q.v))[0]; if (canon) cands.push(canon.v);
  const lead = /(-?\d+(?:\.\d+)?)(?:\s*(?:×|x)\s*10\^(-?\d+)|e(-?\d+))?/.exec(txt);
  if (lead) cands.push(+lead[1] * Math.pow(10, +(lead[2] || lead[3] || 0)));
  const want = t.expect();
  const ratio = Math.min(...cands.map(c => Math.max(Math.abs(c / want), Math.abs(want / c))));
  const ok = ratio < 1.05;
  ck('[' + t.n + '] value correct', ok, 'got ' + cands.map(c => +c.toPrecision(5)).join(' / ') + ' want ' + want.toPrecision(5));
  console.log((ok ? '  ok   ' : '  FAIL ') + t.n.padEnd(28) + ' → ' + txt.slice(0, 26) + '   (expected ' + (+want.toPrecision(5)) + ')');
}

// ---------- F. forty more paraphrased theory probes ----------
const THEO3 = [
{n:"conditions for life", t:"What does an environment have to provide before anything can actively live there?", want:/liquid water|energy|carbon|nutrient/i},
{n:"extremophile range", t:"How hostile can a habitat be and still contain organisms?", want:/hot spring|vent|ice|underground|exotic|hostile/i},
{n:"three domains", t:"Into which top-level groups is all cellular life divided?", want:/Bacteria.*Archaea.*Eukary|three domains/i},
{n:"16S rRNA use", t:"Which gene is sequenced to work out who is present in an environmental sample?", want:/16S|rRNA/i},
{n:"microbiome definition", t:"What is meant by the collection of microbes living in or on a host?", want:/microbiome|microbial communit/i},
{n:"viable but not culturable", t:"Why does a plate count underestimate how many organisms a sample contains?", want:/culturable|plate count|minor part/i},
{n:"bioremediation", t:"How can microorganisms be used to clean up contaminated ground?", want:/degrad|remediat|pollut|hydrocarbon|contamina/i},
{n:"methane and climate", t:"Why does the gas released by cattle and wetlands matter more per molecule than carbon dioxide?", want:/methane|greenhouse|potent|warming/i},
{n:"iron fertilisation", t:"Does adding nutrients to the open ocean reliably lock away carbon?", want:/fertilis|fertiliz|iron|bloom|uncertain|not work/i},
{n:"why conserve microbes", t:"Is there any reason to protect microbial variety the way we protect animals?", want:/function|redundan|ecosystem|service|biodivers/i},
{n:"CRISPR mechanism", t:"How is a cut made at one chosen place in a genome?", want:/guide RNA|Cas9|PAM|double.strand/i},
{n:"embryo editing ethics", t:"Why is changing the DNA of a human embryo treated differently from treating a patient?", want:/germline|heritable|consent|future generation/i},
{n:"phage lytic vs lysogenic", t:"What are the two fates of a virus after it enters a bacterium?", want:/lytic|lysogen|prophage|integrat/i},
{n:"virus classification", t:"On what basis are viruses grouped, given they are not part of the tree of life?", want:/functional|genome type|Baltimore|replicat/i},
{n:"DNA repair advantage", t:"Why can a cell correct damage to its DNA but not to its proteins?", want:/double.strand|template|intact|complementary/i},
{n:"transformation", t:"What is it called when a bacterium takes up naked DNA from its surroundings?", want:/transformation|competen/i},
{n:"transduction", t:"What is it called when a virus carries bacterial genes from one host to another?", want:/transduction|phage/i},
{n:"frameshift severity", t:"Why is losing a single base usually worse than swapping one?", want:/frameshift|reading frame|downstream|scrambl/i},
{n:"ORF definition", t:"What exactly are you looking for when you scan a genome for genes?", want:/open reading frame|start.*stop|ORF/i},
{n:"sequencing cost trend", t:"What has happened to the price of reading a genome over the past twenty years?", want:/cost|cheaper|fell|Moore|dropped/i},
{n:"mass spec proteomics", t:"How are the proteins in a complex mixture identified?", want:/mass spec|peptide|database|fragment/i},
{n:"PTM", t:"What are the chemical decorations added to a protein after it is made?", want:/post.translational|phosphoryl|modification/i},
{n:"IDP prevalence", t:"Roughly how much of a eukaryotic proteome has no fixed structure?", want:/disorder|30|40|third|intrinsic/i},
{n:"antibody structure", t:"Which parts of an immunoglobulin actually touch the target?", want:/CDR|variable|Fab|loop/i},
{n:"display selection", t:"How do you recover the gene for a binder you have just selected?", want:/genotype|phenotype|linked|amplif|sequenc/i},
{n:"rational design needs", t:"What do you need to know before you can redesign an enzyme by reasoning rather than by screening?", want:/structur|mechanis|understand/i},
{n:"AlphaFold impact", t:"What changed once structures could be predicted accurately from sequence alone?", want:/structure predict|AlphaFold|experiment|CASP|accurate/i},
{n:"training data leakage", t:"Why must test proteins be dissimilar to the training set?", want:/homolog|similar|leak|overestimat|independen/i},
{n:"one-hot encoding", t:"How is an amino-acid sequence turned into numbers a network can read?", want:/one.hot|encod|embedding|vector/i},
{n:"transfer learning", t:"Why start from a model trained on millions of unrelated sequences?", want:/pretrain|transfer|little data|general/i},
{n:"generative models", t:"How can a model propose sequences nobody has ever seen?", want:/generat|sample|latent|design/i},
{n:"biosecurity screening", t:"What safeguard is applied before a company synthesises an ordered DNA sequence?", want:/screen|biosecur|dangerous|sequence of concern|order/i},
{n:"membrane as capacitor", t:"Why does a lipid bilayer behave like a charge store?", want:/capacitor|insulat|thin|charge/i},
{n:"ion channel selectivity", t:"How does a pore let one ion through and not another?", want:/selectiv|filter|size|charge/i},
{n:"Reynolds number meaning", t:"What does it tell you that the value is far below one for a swimming bacterium?", want:/viscous|laminar|inertia|no coasting/i},
{n:"osmosis direction", t:"Which way does water move across a membrane separating two salt solutions?", want:/towards|higher|concentrat|dilute/i},
{n:"ATP as currency", t:"Why is one particular molecule used to pay for almost everything in a cell?", want:/ATP|currency|coupl|hydrolys/i},
{n:"Levinthal paradox", t:"Why can a protein not possibly find its fold by trying every shape?", want:/Levinthal|astronom|age of the universe|funnel/i},
{n:"bits per base", t:"How much information does one position of a DNA sequence carry?", want:/2 bits|log2 4|two bits/i},
{n:"lac operon as logic", t:"Which logical operation does the sugar-sensing switch in E. coli perform?", want:/AND NOT|logic|gate|AND/i},
];
console.log('\n--- F. forty more paraphrased theory probes ---');
let f3 = 0;
for (const t of THEO3) {
  const terms = keyTerms(t.t, 9).join(' ');
  const hits = runSearch(INDEX.filter(e => e.qa), terms).hits.slice(0, 3);
  const joined = hits.map(h => h.e.qa.q + ' ' + h.e.qa.a).join(' ');
  const ok = t.want.test(joined);
  if (!ok) f3++;
  ck('[theory3:' + t.n + ']', ok, 'top="' + (hits[0] ? hits[0].e.qa.q : '(none)').slice(0, 70) + '"');
  console.log((ok ? '  ok   ' : '  FAIL ') + t.n.padEnd(24) + ' → ' + (hits[0] ? hits[0].e.qa.q : '(none)').slice(0, 62));
}
console.log('  (' + (THEO3.length - f3) + '/' + THEO3.length + ' of the new probes hit)');

console.log('\n' + pass + '/' + (pass + fail) + ' checks passed');
if (fails.length) { console.log('\nFAILURES:'); fails.forEach(f => console.log(' - ' + f)); process.exit(1); }
