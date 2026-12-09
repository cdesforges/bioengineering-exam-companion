// Calculator definitions. Each: inputs (with units + default), compute() returning {rows:[[label,value]], note}
// compute uses the global CALC object (src/calc.js)
const CALCS = [
{id:'diffusion', mod:'BIO1', name:'Diffusion time & distance', why:'"How long does X take to diffuse across Y?" — BIO1 exercises 2a–2c, Jan25 ribosome question.',
 formula:'t = x²/(2·dim·D)  ;  x = √(2·dim·D·t)', inputs:[
  {k:'x', label:'Distance x', unit:'m', def:2e-6, hint:'20 nm synapse = 2e-8; E. coli 2 µm = 2e-6; 1 m = 1'},
  {k:'D', label:'Diffusion coefficient D', unit:'m²/s', def:1e-11, hint:'small molecule 1e-9, protein 1e-10, ribosome 1e-11'},
  {k:'t', label:'Time t (for the distance calculation)', unit:'s', def:1},
  {k:'dim', label:'Dimensions (1, 2 or 3)', unit:'–', def:1, hint:'Course default is 1 (⟨x²⟩ = 2Dt)'}],
 run:(v,C)=>({rows:[
   ['Time to diffuse x', C.fmt(C.diffusionTime(v.x, v.D, v.dim),'s')],
   ['…in convenient units', C.time(C.diffusionTime(v.x, v.D, v.dim))],
   ['Distance diffused in t', C.fmt(C.diffusionDistance(v.D, v.t, v.dim),'m')],
   ['…in µm', C.fmt(C.diffusionDistance(v.D, v.t, v.dim)*1e6,'µm')]],
  note:'Distance ∝ √time: ten times further takes a hundred times longer.'})},

{id:'stokes', mod:'BIO1', name:'Stokes–Einstein (size ↔ D)', why:'Convert particle radius to diffusion coefficient and back. Note D is independent of density/mass.',
 formula:'D = kB·T / (6·π·η·R)', inputs:[
  {k:'R', label:'Particle radius R', unit:'m', def:2.5e-9, hint:'protein ~2.5 nm; 5 nm diameter = 2.5e-9'},
  {k:'T', label:'Temperature T', unit:'K', def:298.15},
  {k:'eta', label:'Viscosity η', unit:'Pa·s', def:1e-3, hint:'water 1e-3 (20 °C), 9e-4 (25 °C)'},
  {k:'D', label:'…or give D to get R', unit:'m²/s', def:0, hint:'leave 0 to compute D from R'}],
 run:(v,C)=>{const D = v.D>0 ? v.D : C.stokesEinsteinD(v.R, v.T, v.eta); const R = v.D>0 ? C.stokesEinsteinR(v.D, v.T, v.eta) : v.R;
  return {rows:[['Diffusion coefficient D', C.fmt(D,'m²/s')], ['Radius R', C.fmt(R,'m')+' = '+(R*1e9).toPrecision(3)+' nm'],
   ['Diameter', (2*R*1e9).toPrecision(3)+' nm'], ['kB·T', C.fmt(1.380649e-23*v.T,'J')],
   ['rms distance in 1 s (1D)', (C.diffusionDistance(D,1)*1e6).toPrecision(3)+' µm']],
   note:'D ∝ 1/R only. Density and mass do NOT enter — a gold nanoparticle and a protein of equal diameter diffuse equally fast.'}}},

{id:'brownian', mod:'BIO1', name:'Particle size from a trajectory', why:'E25 Q1: read the span of a Brownian trajectory off a plot and get the particle size.',
 formula:'D = ⟨x²⟩/(2·dim·t)  then  R = kB·T/(6πηD)', inputs:[
  {k:'span', label:'Typical excursion from start (read off the plot)', unit:'m', def:5e-6, hint:'E25: ~5 µm = 5e-6'},
  {k:'t', label:'Observation time', unit:'s', def:20},
  {k:'dim', label:'Dimensions (plot of x,y = 2)', unit:'–', def:1, hint:'Use 1 for an order-of-magnitude answer; 2 changes R by 2×'},
  {k:'T', label:'Temperature', unit:'K', def:298.15},
  {k:'eta', label:'Viscosity', unit:'Pa·s', def:9e-4}],
 run:(v,C)=>{const r = C.radiusFromTrajectory(v.span*v.span, v.t, v.dim, v.T, v.eta);
  return {rows:[['D', C.fmt(r.D,'m²/s')], ['Radius', (r.r*1e9).toPrecision(3)+' nm'], ['Diameter', (2*r.r*1e9).toPrecision(3)+' nm'],
   ['Check: 4 nm particle would span', (C.diffusionDistance(C.stokesEinsteinD(2e-9,v.T,v.eta),v.t,v.dim)*1e6).toPrecision(3)+' µm'],
   ['Check: 400 nm particle', (C.diffusionDistance(C.stokesEinsteinD(200e-9,v.T,v.eta),v.t,v.dim)*1e6).toPrecision(3)+' µm'],
   ['Check: 4 µm particle', (C.diffusionDistance(C.stokesEinsteinD(2e-6,v.T,v.eta),v.t,v.dim)*1e6).toPrecision(3)+' µm']],
   note:'In a multiple-choice question, test each option: compute the span each size would give and pick the match.'}}},

{id:'osmotic', mod:'BIO1', name:'Osmotic pressure & ranking', why:'Π = i·c·R·T; ranking solutions; U-tube problems; enzyme cleaving a disaccharide.',
 formula:'Π = i · c · R · T', inputs:[
  {k:'formula', label:'Solute formula (e.g. NaCl, CaCl2, Al2(SO4)3, glucose)', unit:'text', def:'NaCl', type:'text'},
  {k:'c', label:'Concentration c', unit:'mol/L', def:1},
  {k:'T', label:'Temperature', unit:'K', def:298.15},
  {k:'iOverride', label:'Override i (0 = auto)', unit:'–', def:0}],
 run:(v,C)=>{const i = v.iOverride>0 ? v.iOverride : C.vantHoffI(v.formula); const P = C.osmoticPressure(v.c, i, v.T);
  return {rows:[['van ’t Hoff factor i', isNaN(i)?'could not parse — enter manually':i],
   ['Particle (osmolar) concentration', (v.c*i).toPrecision(4)+' osmol/L'],
   ['Osmotic pressure Π', C.fmt(P,'Pa')], ['…in bar', (P/1e5).toPrecision(4)+' bar'], ['…in atm', (P/101325).toPrecision(4)+' atm']],
   note:'Rank solutions by i·c alone (RT is common). Common i: glucose/sucrose/urea 1, NaCl 2, MgCl2/CaCl2/Na2SO4 3, AlCl3/K3PO4 4, Al2(SO4)3 5.'}}},

{id:'jurin', mod:'BIO1', name:"Jurin's law (capillary rise)", why:'How tall can a tree be; capillary height in a vessel-sized channel.',
 formula:'h = 2γcosθ/(ρ g r₀)', inputs:[
  {k:'r', label:'Capillary RADIUS r₀ (0 = solve for r from h)', unit:'m', def:7.1e-5},
  {k:'h', label:'Height h (used if r = 0)', unit:'m', def:100},
  {k:'gamma', label:'Surface tension γ', unit:'N/m', def:0.072, hint:'water 0.072–0.073'},
  {k:'theta', label:'Contact angle θ', unit:'°', def:0},
  {k:'rho', label:'Density ρ', unit:'kg/m³', def:1000}],
 run:(v,C)=>{const th=v.theta*Math.PI/180;
  if(v.r>0){const h=C.jurinHeight(v.r,v.gamma,th,v.rho); return {rows:[['Rise height h', C.fmt(h,'m')],['…in cm', (h*100).toPrecision(4)+' cm'],['Radius used', (v.r*1e6).toPrecision(4)+' µm']], note:'h ∝ 1/r — halve the radius, double the height.'};}
  const r=C.jurinRadius(v.h,v.gamma,th,v.rho); return {rows:[['Required radius r₀', C.fmt(r,'m')],['…in nm', (r*1e9).toPrecision(4)+' nm'],['…diameter', (2*r*1e9).toPrecision(4)+' nm']], note:'For a 100 m tree you need ~150 nm channels; real xylem is a few µm → capillarity alone is not enough.'};}},

{id:'flow', mod:'BIO1', name:'Poiseuille flow, velocity & Reynolds', why:'F26 Q1: get the diameter from flow + pressure, then the Reynolds number. Also blood velocity in a capillary.',
 formula:'Q = πΔp d⁴/(128ηL) ; v = Q/(πd²/4) ; Re = ρvd/η', inputs:[
  {k:'Q', label:'Flow rate Q (0 = compute from d)', unit:'m³/s', def:1e-8, hint:'10 µl/s = 1e-8'},
  {k:'d', label:'Diameter d (0 = compute from Q)', unit:'m', def:0},
  {k:'dp', label:'Pressure difference Δp', unit:'Pa', def:1e4, hint:'0.1 bar = 1e4'},
  {k:'L', label:'Length L', unit:'m', def:0.01},
  {k:'eta', label:'Viscosity η', unit:'Pa·s', def:1e-3},
  {k:'rho', label:'Density ρ', unit:'kg/m³', def:1000}],
 run:(v,C)=>{let d=v.d, Q=v.Q; if(d<=0) d=C.poiseuilleD(Q,v.dp,v.eta,v.L); else Q=C.poiseuilleQ(v.dp,d,v.eta,v.L);
  const u=C.meanVelocity(Q,d), Re=C.reynolds(v.rho,u,d,v.eta);
  return {rows:[['Diameter d', C.fmt(d,'m')+' ('+(d*1e6).toPrecision(4)+' µm)'],['Radius', (d/2*1e6).toPrecision(4)+' µm'],
   ['Flow rate Q', C.fmt(Q,'m³/s')+' = '+(Q*1e9).toPrecision(4)+' µl/s'],
   ['Mean velocity v', C.fmt(u,'m/s')+' = '+(u*1000).toPrecision(4)+' mm/s'],
   ['Reynolds number (L = diameter)', Re.toPrecision(4)],
   ['Reynolds number (L = tube length)', C.reynolds(v.rho,u,v.L,v.eta).toPrecision(4)],
   ['Flow regime', Re<2000?'laminar':'turbulent']],
   note:'Q ∝ d⁴ — halving the diameter cuts flow 16-fold. The course solution uses the DIAMETER as the characteristic length in Re.'}}},

{id:'atpcap', mod:'BIO1', name:'ATP vs membrane charge energy', why:'E25 Q3 (fat vs ATP), F26 Q3 (ATP vs charge separation), BIO1 exercise 1b.',
 formula:'E_ATP = c·V·NA·ΔG ; C = ε₀εrA/d or c_spec·A ; E_el = ½CV²', inputs:[
  {k:'dcell', label:'Cell diameter', unit:'m', def:20e-6},
  {k:'cATP', label:'ATP concentration', unit:'mol/L', def:5e-3},
  {k:'dG', label:'Energy per mole ATP', unit:'kJ/mol', def:50},
  {k:'V', label:'Membrane voltage', unit:'V', def:0.07},
  {k:'cspec', label:'Specific capacitance (0 = use ε₀εr/d)', unit:'µF/cm²', def:1},
  {k:'epsr', label:'Relative permittivity εr', unit:'–', def:5},
  {k:'dmem', label:'Membrane thickness', unit:'m', def:5e-9},
  {k:'Efat', label:'Optional: other energy to compare (e.g. fat per cell)', unit:'J', def:0}],
 run:(v,C)=>{const atp=C.atpEnergyInSphere(v.dcell,v.cATP,v.dG);
  const cap = v.cspec>0 ? C.capacitorFromSpecific(v.dcell,v.cspec,v.V) : C.capacitorSphere(v.dcell,v.epsr,v.dmem,v.V);
  const rows=[['Cell volume', C.fmt(atp.VL,'L')],['ATP molecules', C.fmt(atp.molecules,'')],['E(ATP)', C.fmt(atp.E,'J')],
   ['Membrane area', C.fmt(cap.A,'m²')],['Capacitance', C.fmt(cap.C,'F')],['Charge Q', C.fmt(cap.Q,'C')],
   ['Excess elementary charges', C.fmt(cap.nCharges,'')],['E(charge separation)', C.fmt(cap.E,'J')],
   ['E(ATP)/E(charge)', (atp.E/cap.E).toPrecision(4)],
   ['Charge energy as ATP equivalents', C.fmt(cap.E/(v.dG*1000/6.02214e23),'')]];
  if(v.Efat>0){rows.push(['Other energy given', C.fmt(v.Efat,'J')]); rows.push(['Other / E(ATP)', (v.Efat/atp.E).toPrecision(4)]);}
  return {rows, note:'Only about 1 ion in 40 000 is unbalanced, yet that charge stores ~1e5 ATP worth of energy and releases far faster.'};}},

{id:'atpday', mod:'BIO1', name:'ATP production per day', why:'BIO1 exercise 1a: do you really make your own body weight in ATP?',
 formula:'n = E/ΔG ; m = n·M', inputs:[
  {k:'kcal', label:'Daily energy intake', unit:'kcal', def:2000},
  {k:'frac', label:'Fraction used to make ATP', unit:'–', def:0.5},
  {k:'dG', label:'Cost per mole of ATP made', unit:'kJ/mol', def:30},
  {k:'M', label:'Molar mass of ATP', unit:'g/mol', def:507}],
 run:(v,C)=>{const r=C.atpPerDay(v.kcal,v.frac,v.dG,v.M);
  return {rows:[['Energy to ATP', r.kJ.toPrecision(4)+' kJ'],['Moles of ATP', r.mol.toPrecision(4)+' mol'],
   ['Mass of ATP per day', r.kg.toPrecision(4)+' kg'],['Molecules per day', C.fmt(r.mol*6.02214e23,'')],
   ['Body contains ~50 g at any time → turnover', (r.kg*1000/50).toPrecision(3)+'× per day']],
   note:'High turnover, not high inventory: each ADP is recycled thousands of times a day.'};}},

{id:'swim', mod:'BIO1', name:'Swim or wait (crossover)', why:'BIO1 exercise 2d.', formula:'t* = 2D/v² ; x* = 2D/v', inputs:[
  {k:'v', label:'Swimming speed v', unit:'m/s', def:30e-6},
  {k:'D', label:'Diffusion coefficient of food D', unit:'m²/s', def:5e-10, hint:'500 µm²/s = 5e-10'},
  {k:'R', label:'Cell radius (for the energy bonus)', unit:'m', def:1e-6},
  {k:'eta', label:'Viscosity', unit:'Pa·s', def:1e-3}],
 run:(v,C)=>{const s=C.swimVsWait(v.v,v.D); const P=C.dragForce(v.eta,v.R,v.v)*v.v;
  return {rows:[['Crossover time t*', s.t.toPrecision(4)+' s'],['Crossover distance x*', (s.x*1e6).toPrecision(4)+' µm'],
   ['Drag force', C.fmt(C.dragForce(v.eta,v.R,v.v),'N')],['Swimming power', C.fmt(P,'W')],
   ['…in kBT/s', (P/4.11e-21).toPrecision(4)],['…in ATP/s (20 kBT each)', (P/4.11e-21/20).toPrecision(4)],
   ['…in glucose/s (38 ATP each)', (P/4.11e-21/20/38).toPrecision(4)]],
   note:'Below x* diffusion is faster and free; above it swimming pays.'};}},

{id:'conc', mod:'BIO2', name:'Molecules ↔ concentration', why:'Transcript concentration in E. coli; ions in a cell; metabolite abundances.',
 formula:'c = N/(NA·V)', inputs:[
  {k:'N', label:'Number of molecules (0 = compute from c)', unit:'–', def:1},
  {k:'c', label:'Concentration (used if N = 0)', unit:'mol/L', def:0.15},
  {k:'dcell', label:'Cell diameter (sphere) — 0 to give V directly', unit:'m', def:0},
  {k:'V', label:'Volume (if diameter = 0)', unit:'L', def:1e-15, hint:'E. coli 1 µm³ = 1e-15 L'}],
 run:(v,C)=>{const V = v.dcell>0 ? C.sphereVolume(v.dcell)*1000 : v.V;
  const N = v.N>0 ? v.N : C.concToMolecules(v.c,V); const c = v.N>0 ? C.moleculesToConc(v.N,V) : v.c;
  return {rows:[['Volume', C.fmt(V,'L')+' = '+C.fmt(V/1000,'m³')],['Number of molecules', C.fmt(N,'')],
   ['Concentration', C.fmt(c,'mol/L')],['…in nM', (c*1e9).toPrecision(4)+' nM'],['…in µM', (c*1e6).toPrecision(4)+' µM'],
   ['…in mM', (c*1e3).toPrecision(4)+' mM']],
   note:'Anchor: 1 molecule in an E. coli (1 fL) ≈ 1.7 nM. So 1 nM ≈ 1 copy, 1 µM ≈ 600, 1 mM ≈ 600 000.'};}},

{id:'codon', mod:'BIO2', name:'Translate / reverse-translate / count codings', why:'Translate RNA or DNA, count how many DNA sequences encode a peptide, check a given option.',
 formula:'N = Π (codons per amino acid)', inputs:[
  {k:'seq', label:'DNA or RNA sequence (optional)', unit:'text', def:'ATGGTCCGAGTTGCTATTAACGGCTTTGGTTAG', type:'text'},
  {k:'pep', label:'Peptide (1-letter or Met-Cys-… , * = stop)', unit:'text', def:'MVRVAINGFG*', type:'text'}],
 run:(v,C)=>{const rows=[];
  const clean=String(v.seq||'').toUpperCase().replace(/[^A-Z]/g,'');
  const bad=clean.replace(/[ACGTU]/g,'').length;
  if(v.seq && v.seq.trim() && (bad>0 || clean.length<6)){
   rows.push(['DNA/RNA field', 'Not read as a sequence — '+(clean.length<6?'too short':'contains '+bad+' letter(s) outside A/C/G/T/U')+'. Ignoring it and using the peptide field only.']);
   v.seq='';
  }
  if(v.seq && v.seq.trim()){
   rows.push(['Frame +1', C.translate(v.seq,0)]); rows.push(['Frame +2', C.translate(v.seq,1)]); rows.push(['Frame +3', C.translate(v.seq,2)]);
   const rc=C.revComp(v.seq); rows.push(['Reverse complement', rc]);
   rows.push(['Frame −1', C.translate(rc,0)]); rows.push(['Frame −2', C.translate(rc,1)]); rows.push(['Frame −3', C.translate(rc,2)]);
   if(v.pep) rows.push(['Encodes the peptide (frame +1)?', C.encodes(v.seq,v.pep)?'YES ✓':'NO ✗']);
  }
  if(v.pep && v.pep.trim()){
   const r=C.countEncodings(v.pep);
   rows.push(['Peptide (1-letter)', C.parsePeptide(v.pep)]);
   rows.push(['Codons per position', r.per.map(([a,k])=>a+':'+k).join('  ')]);
   rows.push(['Number of DNA sequences encoding it', r.total.toString()]);
   const noStop = C.parsePeptide(v.pep).includes('*') ? (r.total/3n).toString() : '(no stop in peptide)';
   rows.push(['…without the stop codon', noStop]);
  }
  return {rows, note:'Degeneracy: M 1, W 1; C D E F H K N Q Y 2; I 3; A G P T V 4; L R S 6; stop 3.'};}},

{id:'orf', mod:'BIO2', name:'ORF finder & chance ORFs', why:'BIO2 exercise 2: find the longest ORF; how many ORFs would occur by chance.',
 formula:'P = (1/64)(1−3/64)^(n−1)(3/64) ; ⟨N⟩ = 2·G·P', inputs:[
  {k:'seq', label:'DNA sequence', unit:'text', def:'TTGTATGAGTGTGTCTACCGCCAAGAGGTCGCTGGATGTCGTTTCTCCGGGTTCATTAGCGGAGTTTGAGGGTTCAAAATCTCGTCACGATGAAAAGAAGTAGGCTACTTTA', type:'text'},
  {k:'n', label:'Protein length for the probability', unit:'aa', def:30},
  {k:'G', label:'Genome length', unit:'bp', def:4e6},
  {k:'both', label:'Search both strands (1 = yes)', unit:'–', def:0}],
 run:(v,C)=>{const orfs=C.findORFs(v.seq, v.both==1).filter(o=>o.closed).slice(0,5);
  const P=C.orfProbability(v.n); const rows=[];
  orfs.forEach((o,i)=>rows.push(['ORF '+(i+1)+' (strand '+o.strand+', pos '+o.start+'–'+o.end+')', o.aa+' aa: '+o.protein]));
  if(!orfs.length) rows.push(['ORFs found','none (no ATG…stop in frame)']);
  rows.push(['P(random ORF of '+v.n+' aa, one frame)', C.fmt(P)]);
  rows.push(['Expected chance ORFs in '+C.fmt(v.G,'')+' bp (2 strands)', C.expectedORFs(v.G, v.n).toPrecision(4)]);
  return {rows, note:'The stop codon is not counted as part of the protein length. Chance ORFs of 300 aa essentially never occur — real genes are not noise.'};}},

{id:'seqspace', mod:'BIO2', name:'Sequence space & ordering', why:'Compare combinatorial diversity of DNA vs protein sequences of different lengths.',
 formula:'N = A^L ; log₁₀N = L·log₁₀A', inputs:[
  {k:'list', label:'Items as A:L separated by commas (A = alphabet, L = length)', unit:'text', def:'20:10, 4:15, 20:12, 4:22', type:'text'}],
 run:(v,C)=>{const items=v.list.split(',').map(s=>s.trim()).filter(Boolean).map((s,i)=>{const [A,L]=s.split(':').map(Number); const lg=L*Math.log10(A); return {label:String.fromCharCode(97+i)+') '+A+'^'+L, A,L,lg};});
  const sorted=[...items].sort((a,b)=>a.lg-b.lg);
  const rows=items.map(it=>[it.label, '10^'+it.lg.toFixed(2)+(it.lg<15?'  = '+Math.pow(it.A,it.L).toLocaleString('en-US'):'')]);
  rows.push(['Order (smallest → largest)', sorted.map(s=>s.label).join('  <  ')]);
  return {rows, note:'Always compare the EXPONENT L·log₁₀A. log₁₀4 = 0.602, log₁₀20 = 1.301.'};}},

{id:'altcode', mod:'BIO2', name:'Alternative genetic codes', why:'"Which alternative code cannot encode 40 amino acids?" / "How long must a codon be with 2 bases?"',
 formula:'codons = B^L ≥ target', inputs:[
  {k:'list', label:'Codes as B:L separated by commas', unit:'text', def:'2:6, 4:3, 3:4, 6:2', type:'text'},
  {k:'target', label:'Amino acids to encode', unit:'–', def:40},
  {k:'B', label:'Bases (for minimum codon length)', unit:'–', def:2}],
 run:(v,C)=>{const rows=v.list.split(',').map(s=>s.trim()).filter(Boolean).map(s=>{const [B,L]=s.split(':').map(Number); const n=Math.pow(B,L); return [B+' bases, codon length '+L, n+' codons → '+(n>=v.target?'CAN encode '+v.target:'CANNOT encode '+v.target+' ✗')];});
  rows.push(['Minimum codon length with '+v.B+' bases for '+v.target+' aa', C.minCodonLength(v.B, v.target)]);
  return {rows, note:'Our code: 4³ = 64 codons for 20 amino acids + stop → degenerate on purpose.'};}},

{id:'info', mod:'BIO2', name:'Information content / DNA storage', why:'Genome, transcriptome, proteome, metabolome budgets; encoding text in DNA.',
 formula:'bits = L·log₂A ; bytes = bits/8', inputs:[
  {k:'bp', label:'Genome size', unit:'bp', def:4.6e6},
  {k:'dcell', label:'Cell/compartment diameter for the density (0 = skip)', unit:'m', def:0},
  {k:'nSp', label:'Mixture: number of species (e.g. 1800 transcripts)', unit:'–', def:1800},
  {k:'bitsEach', label:'Bits per species for its sequence', unit:'bit', def:2000, hint:'1000 nt × 2 bits; protein 300 aa × 5 = 1500'},
  {k:'maxCopy', label:'Maximum copy number', unit:'–', def:3},
  {k:'nChars', label:'Text: number of characters', unit:'–', def:148},
  {k:'nSymbols', label:'Text: number of distinct symbols', unit:'–', def:40}],
 run:(v,C)=>{const B=C.genomeBytes(v.bp); const rows=[['Genome bits', C.fmt(v.bp*2,'bit')],['Genome bytes', C.fmt(B,'B')],['…in MB', (B/1e6).toPrecision(4)+' MB'],['…in GB', (B/1e9).toPrecision(4)+' GB']];
  if(v.dcell>0){const Vm=C.sphereVolume(v.dcell); rows.push(['Volume', C.fmt(Vm,'m³')]); rows.push(['Data density', C.fmt(B/1e9/Vm,'GB/m³')]);}
  rows.push(['Mixture bytes ('+v.nSp+' species)', C.fmt(C.mixtureBytes(v.nSp,v.bitsEach,v.maxCopy),'B')]);
  rows.push(['Bits for copy number up to '+v.maxCopy, C.bitsFor(v.maxCopy)]);
  const t=C.textToBases(v.nChars,v.nSymbols);
  rows.push(['Bases per character ('+v.nSymbols+' symbols)', t.perChar]);
  rows.push(['Total bases for the text', t.total]);
  return {rows, note:'Nucleotide = 2 bits; amino acid = 5 bits (2⁵ = 32 ≥ 20). Round UP to whole bits.'};}},

{id:'pcr', mod:'BIO2', name:'PCR amplification', why:'Simple calculations on exponential amplification.', formula:'N = N₀(1+E)ⁿ', inputs:[
  {k:'N0', label:'Starting copies', unit:'–', def:1},
  {k:'n', label:'Cycles', unit:'–', def:30},
  {k:'E', label:'Efficiency (1 = perfect doubling)', unit:'–', def:1}],
 run:(v,C)=>({rows:[['Final copies', C.fmt(C.pcr(v.N0,v.n,v.E),'')],
   ['Amplification factor', C.fmt(Math.pow(1+v.E,v.n),'')],
   ['Cycles to reach 1e9 copies', (Math.log(1e9/v.N0)/Math.log(1+v.E)).toFixed(1)],
   ['Mass of DNA if 1 kbp product', C.fmt(C.pcr(v.N0,v.n,v.E)*1000*650/6.02214e23,'g')]],
   note:'2³⁰ ≈ 1e9. PCR needs DNA — RNA must be reverse-transcribed first.'})},

{id:'proofread', mod:'BIO2', name:'Error rate ↔ binding energy', why:'"What ΔE gives an error rate of 1 in 10⁴?" and the kinetic proofreading argument.',
 formula:'Perr/Pcorr = e^(−ΔE/RT)', inputs:[
  {k:'err', label:'Target error rate (0 = compute error from ΔE)', unit:'–', def:1e-4},
  {k:'dE', label:'Energy difference ΔE (used if error = 0)', unit:'kJ/mol', def:23},
  {k:'RT', label:'RT (kBT per mole)', unit:'kJ/mol', def:2.5},
  {k:'steps', label:'Number of discrimination steps', unit:'–', def:1, hint:'2 with one proofreading step'}],
 run:(v,C)=>{const rows=[];
  if(v.err>0){ rows.push(['Required ΔE for error '+v.err.toExponential(0)+' in '+v.steps+' step(s)', C.energyForErrorRate(v.err,v.RT,v.steps).toPrecision(4)+' kJ/mol']); }
  rows.push(['Error rate from ΔE = '+v.dE+' kJ/mol (1 step)', C.fmt(C.boltzmannRatio(v.dE,v.RT))]);
  rows.push(['…with 2 discrimination steps', C.fmt(Math.pow(C.boltzmannRatio(v.dE,v.RT),2))]);
  rows.push(['ΔE in kBT', (v.dE/v.RT).toPrecision(4)]);
  return {rows, note:'Base-pairing gives only ~5.7 kJ/mol → error ≈ 0.1. Observed 1e-4 needs a second, GTP-driven check: accuracy costs free energy.'};}},

{id:'rate', mod:'BIO3', name:'Catalysis: rate enhancement', why:'"How much faster is the catalysed reaction?"; comparing k2 and k−2 from an energy diagram.',
 formula:'k_cat/k_uncat = exp(ΔΔG‡/RT)', inputs:[
  {k:'dGuncat', label:'Uncatalysed barrier ΔG‡', unit:'kJ/mol', def:30},
  {k:'dGcat', label:'Catalysed barrier ΔG‡', unit:'kJ/mol', def:10},
  {k:'RT', label:'RT', unit:'kJ/mol', def:2.5},
  {k:'inkBT', label:'Barriers are given in kBT instead of kJ/mol? (1 = yes)', unit:'–', def:0}],
 run:(v,C)=>{const f=v.inkBT==1?v.RT:1; const dd=(v.dGuncat-v.dGcat)*f;
  return {rows:[['ΔΔG‡', dd.toPrecision(4)+' kJ/mol = '+(dd/v.RT).toPrecision(4)+' kBT'],
   ['Rate enhancement', C.rateEnhancement(dd,v.RT).toPrecision(4)+' ×'],
   ['Per 2.5 kJ/mol', 'factor e = 2.718'],
   ['Reference: 6 kJ/mol', C.rateEnhancement(6,v.RT).toPrecision(3)+'×'],
   ['Reference: 15 kJ/mol', C.rateEnhancement(15,v.RT).toPrecision(3)+'×'],
   ['Reference: 20 kJ/mol', C.rateEnhancement(20,v.RT).toPrecision(3)+'×']],
   note:'If the diagram labels barriers in kBT, set the last field to 1. e⁶ ≈ 400, e⁸ ≈ 3000.'};}},

{id:'enzmass', mod:'BIO3', name:'How much enzyme do you need?', why:'E25 Q17 invertase; industrial dosing.',
 formula:'n_E = n_S/(k_cat·t)', inputs:[
  {k:'c', label:'Substrate concentration', unit:'mol/L', def:3.8},
  {k:'V', label:'Volume', unit:'L', def:1},
  {k:'kcat', label:'Turnover number k_cat', unit:'1/s', def:1e4},
  {k:'t', label:'Time available', unit:'s', def:3600},
  {k:'MW', label:'Enzyme molar mass', unit:'g/mol', def:1e5}],
 run:(v,C)=>{const r=C.enzymeMass(v.c*v.V, v.kcat, v.t, v.MW);
  return {rows:[['Substrate', (v.c*v.V).toPrecision(4)+' mol'],['Required rate', (v.c*v.V/v.t).toPrecision(4)+' mol/s'],
   ['Moles of enzyme', C.fmt(r.nE,'mol')],['Mass of enzyme', C.fmt(r.grams,'g')],['…in mg', (r.grams*1000).toPrecision(4)+' mg'],
   ['Enzyme molecules', C.fmt(r.nE*6.02214e23,'')]],
   note:'Catalysts are reused: ten times longer → ten times less enzyme.'};}},

{id:'mz', mod:'BIO3', name:'Peptide mass & m/z (mass spec)', why:'E25 Q15 and F26 Q16: which peptide matches the measured m/z?',
 formula:'M = ΣMW − (n−1)·18.015 ; z = 1 + #(K,R,H) ; m/z = (M+z·1.008)/z', inputs:[
  {k:'pep', label:'Peptide (1-letter or Phe-Gly-…)', unit:'text', def:'EKQ', type:'text'},
  {k:'options', label:'Compare several (comma separated)', unit:'text', def:'GGG, EKQ, EQQ, EKK', type:'text'},
  {k:'target', label:'Target m/z (0 = none)', unit:'–', def:202.7},
  {k:'search', label:'Search all peptides of this length for the target (0 = off, max 3)', unit:'–', def:0}],
 run:(v,C)=>{const rows=[]; const r=C.mzAcidic(v.pep);
  rows.push(['Sequence', C.parsePeptide(v.pep)]);
  rows.push(['Neutral mass M', r.M.toFixed(3)+' g/mol']);
  rows.push(['Charge z at acidic pH', r.z+'  (N-terminus +1, plus each K/R/H)']);
  rows.push(['m/z', r.mz.toFixed(3)]);
  rows.push(['Net charge at neutral pH', C.peptideChargeNeutral(v.pep)]);
  if(v.options && v.options.trim()){
   for(const o of v.options.split(',').map(s=>s.trim()).filter(Boolean)){
    const x=C.mzAcidic(o); rows.push(['  option '+o, 'M = '+x.M.toFixed(2)+', z = '+x.z+' → m/z = '+x.mz.toFixed(2)+(v.target>0&&Math.abs(x.mz-v.target)<0.5?'  ← MATCH ✓':'')]);
   }}
  if(v.search>=2 && v.search<=3 && v.target>0){
   const hits=C.searchPeptidesByMZ(v.target, v.search, 0.4).slice(0,6);
   hits.forEach(h=>rows.push(['  composition '+h.seq.split('').sort().join(''), 'm/z = '+h.mz.toFixed(2)]));
   if(!hits.length) rows.push(['Search','no composition within 0.4 of the target']);
  }
  return {rows, note:'At LOW pH, D and E are protonated and neutral — they do not reduce z. More K/R/H raises z and therefore LOWERS m/z sharply.'};}},

{id:'hp', mod:'BIO3', name:'HP model translator & checker', why:'"Which sequence can (not) be represented by this HP sequence?"',
 formula:'H = A V I L M F Y W ; P = R H K D E S T N Q', inputs:[
  {k:'pep', label:'Peptide → HP', unit:'text', def:'YWEDKFRL', type:'text'},
  {k:'hp', label:'Target HP sequence', unit:'text', def:'HPPHHHPPHPH', type:'text'},
  {k:'options', label:'Check these options (comma separated)', unit:'text', def:'LKRWLFRHFKW, ILDILYEDKRW, FEDWLIKRFQY, WKRYLWKDFQF', type:'text'}],
 run:(v,C)=>{const rows=[['HP of "'+C.parsePeptide(v.pep)+'"', C.toHP(v.pep)]];
  if(v.options && v.options.trim()) for(const o of v.options.split(',').map(s=>s.trim()).filter(Boolean)){
   const m=C.matchesHP(o, v.hp);
   rows.push([o, C.toHP(o).replace(/ /g,'') + (m.ok?'  ✓ matches':'  ✗ mismatch at '+(m.bad||[]).map(b=>'pos '+b.pos+' ('+b.aa+' is '+b.is+', need '+b.need+')').join(', ')||'  ✗ '+m.why)]);
  }
  return {rows, note:'Y and W count as H (large aromatics, largely nonpolar) even though they carry OH/NH. G, C and P do not appear in the exam options.'};}},

{id:'library', mod:'BIO3', name:'Mutant library sizes', why:'Phage display library design; the F26 computational screen question.',
 formula:'singles = L·19 ; doubles = C(L,2)·19² ; random = 20^L', inputs:[
  {k:'L', label:'Number of positions mutated', unit:'–', def:20, hint:'2 regions × 10 aa = 20; antibody paratope 25'},
  {k:'A', label:'Alphabet size', unit:'–', def:20}],
 run:(v,C)=>{const r=C.mutantLibrary(v.L, v.A);
  return {rows:[['Single mutants', r.singles.toLocaleString('en-US')],['Double mutants', r.doubles.toLocaleString('en-US')],
   ['Singles + doubles', r.upToDouble.toLocaleString('en-US')],
   ['Fully randomised ('+v.A+'^'+v.L+')', C.fmt(r.fullyRandom)],
   ['Position pairs C(L,2)', (v.L*(v.L-1)/2).toLocaleString('en-US')]],
   note:'19 alternatives per position (20 minus the original). Divide pairs by 2 to avoid double counting.'};}},

{id:'synth', mod:'BIO3', name:'Peptide synthesis yield', why:'BIO3 exercise 6b: how long a peptide can be at 99 % per coupling.',
 formula:'Y = y^n', inputs:[
  {k:'y', label:'Yield per coupling step', unit:'–', def:0.99},
  {k:'n', label:'Number of couplings', unit:'–', def:69},
  {k:'target', label:'Target overall yield', unit:'–', def:0.5}],
 run:(v,C)=>({rows:[['Overall yield after '+v.n+' couplings', (C.synthesisYield(v.y,v.n)*100).toPrecision(4)+' %'],
   ['Max couplings for ≥ '+(v.target*100)+' % yield', C.maxLengthForYield(v.y,v.target)],
   ['…corresponding peptide length', C.maxLengthForYield(v.y,v.target)+1+' aa'],
   ['Possible different products (2ⁿ)', C.fmt(Math.pow(2,v.n))]],
   note:'0.99⁶⁹ = 0.4998 — so 69 couplings fall just below 50 %, 68 stay above. In practice chemical synthesis stops at ~50 aa.'})},

{id:'entropic', mod:'BIO3', name:'Entropic elasticity (polymer stretching)', why:'BIO3 exercise 2: force to stretch dsDNA vs ssDNA.',
 formula:'f = 3kBT·R/(N l²) ; l = 2·l_p ; N = L/l', inputs:[
  {k:'R', label:'End-to-end distance R', unit:'m', def:5e-6},
  {k:'L', label:'Contour length L', unit:'m', def:10e-6},
  {k:'lp1', label:'Persistence length (polymer 1)', unit:'m', def:50e-9, hint:'dsDNA 50 nm'},
  {k:'lp2', label:'Persistence length (polymer 2)', unit:'m', def:2.2e-9, hint:'ssDNA 2.2 nm'},
  {k:'T', label:'Temperature', unit:'K', def:298.15}],
 run:(v,C)=>{const a=C.entropicForce(v.R,v.L,v.lp1,v.T), b=C.entropicForce(v.R,v.L,v.lp2,v.T);
  return {rows:[['Polymer 1: Kuhn length', (a.kuhn*1e9).toPrecision(3)+' nm'],['Polymer 1: N segments', a.N.toPrecision(4)],
   ['Polymer 1: force', C.fmt(a.f,'N')+' = '+(a.f*1e15).toPrecision(4)+' fN'],
   ['Polymer 2: Kuhn length', (b.kuhn*1e9).toPrecision(3)+' nm'],['Polymer 2: N segments', b.N.toPrecision(4)],
   ['Polymer 2: force', C.fmt(b.f,'N')+' = '+(b.f*1e15).toPrecision(4)+' fN'],
   ['Force ratio (2/1)', (b.f/a.f).toPrecision(4)+' ×']],
   note:'The FLOPPIER polymer needs MORE force: it loses more conformational entropy when stretched. Force ∝ T, so heating stiffens the entropic spring.'};}},

{id:'folding', mod:'BIO3', name:'Folding entropy & Levinthal', why:'"Estimate the entropy change of protein folding as a function of protein size."',
 formula:'S = n·kB·ln ν ; TΔS = n·RT·ln ν', inputs:[
  {k:'n', label:'Number of residues', unit:'aa', def:100},
  {k:'nu', label:'Conformations per residue', unit:'–', def:3},
  {k:'T', label:'Temperature', unit:'K', def:298.15},
  {k:'tau', label:'Time to sample one conformation', unit:'s', def:1e-9}],
 run:(v,C)=>{const f=C.foldingEntropy(v.n,v.nu,v.T); const l=C.levinthal(v.n,v.nu,v.tau);
  return {rows:[['Entropy S (per molecule)', C.fmt(f.S_perMolecule,'J/K')],['S in units of kB', f.S_kB.toPrecision(4)+' kB'],
   ['TΔS on folding', f.TS_kJmol.toPrecision(4)+' kJ/mol'],['…in kBT', (f.TS_kJmol/2.479).toPrecision(4)+' kBT'],
   ['Number of conformations', '10^'+l.log10N.toFixed(1)],['Exhaustive search time', '10^'+l.log10t.toFixed(1)+' s = 10^'+(l.log10t-7.5).toFixed(1)+' years']],
   note:'≈1 kBT of entropy per residue. This is nearly cancelled by hydrophobic + H-bond terms → proteins are only marginally stable.'};}},

{id:'antivenom', mod:'BIO3', name:'Antivenom / antibody dosing', why:'BIO3 exercise 4 and the Jan25 exam question.',
 formula:'n_Ab = (m_toxin/M_toxin)·(Ab per toxin) ; m = n·150 000', inputs:[
  {k:'mass', label:'Toxin mass injected', unit:'g', def:0.135, hint:'E.g. 0.29 g × 0.9324 × 0.5'},
  {k:'MW', label:'Toxin molar mass (0 = use the composition below)', unit:'g/mol', def:0},
  {k:'comp', label:'Venom composition as MW_kDa:percent, …', unit:'text', def:'50:38.46, 30:19.48, 14:4.3, 9.5:17.8, 28:13.2', type:'text'},
  {k:'ratio', label:'Antibodies per toxin molecule', unit:'–', def:4, hint:'0.5 = best possible (2 sites/IgG); 4 = conservative in-vivo value'},
  {k:'MWab', label:'Antibody molar mass', unit:'g/mol', def:150000},
  {k:'vial', label:'Antibody per vial', unit:'g', def:1}],
 run:(v,C)=>{let MW=v.MW; const rows=[];
  if(!(MW>0)){const parts=v.comp.split(',').map(s=>s.trim()).filter(Boolean).map(s=>{const [mw,pct]=s.split(':').map(Number); return {mw,pct};});
   MW=C.weightedMW(parts)*1000; rows.push(['Composition-weighted MW', MW.toFixed(2)+' g/mol ('+(MW/1000).toFixed(2)+' kDa)']);}
  const r=C.antibodyNeeded(v.mass, MW, v.ratio, v.MWab);
  rows.push(['Moles of toxin', C.fmt(r.molToxin,'mol')]);
  rows.push(['Moles of antibody', C.fmt(r.molAb,'mol')]);
  rows.push(['Mass of antibody', r.gAb.toPrecision(4)+' g = '+(r.gAb*1000).toPrecision(4)+' mg']);
  rows.push(['Vials needed (rounded up)', Math.ceil(r.gAb/v.vial)]);
  return {rows, note:'READ THE QUESTION: "best possible stoichiometry" means 0.5 antibodies per toxin (two binding sites); the BIO3 exercise prescribes 4.'};}},

{id:'mutation', mod:'BIO4', name:'Mutation classifier', why:'"Which is a nonsense mutation?" / "Which point mutation converts X into Y?"',
 formula:'translate both, compare', inputs:[
  {k:'orig', label:'Original DNA/RNA', unit:'text', def:'ATT TAT AGT GGC TGG', type:'text'},
  {k:'options', label:'Mutant options (comma separated)', unit:'text', def:'ATT TAT AGA GGC TGG, ATT TAA AGT GGC TGG, ATT TAT AGT GGA TGG, ATG TAT AGT GGC TGG', type:'text'}],
 run:(v,C)=>{const rows=[['Original protein', C.translate(v.orig)]];
  for(const o of v.options.split(',').map(s=>s.trim()).filter(Boolean)){
   const m=C.classifyMutation(v.orig,o);
   rows.push([o, m.protTo+'  → '+m.type + (m.changes.length?'  ['+m.changes.map(c=>c.from+c.pos+c.to).join(', ')+']':'')]);
  }
  const p=C.translate(v.orig);
  const hyd='AVILMFYW'; const hs=[...p].filter(a=>hyd.includes(a));
  rows.push(['Hydrophobic residues present', hs.join(', ')+'  (most hydrophobic usually W or F)']);
  rows.push(['Smallest residue', 'G (glycine) — side chain is just H']);
  return {rows, note:'Silent = same protein; missense = one aa changed; nonsense = new stop; frameshift = indel not a multiple of 3.'};}},

{id:'genotypes', mod:'BIO4', name:'Diploid genotypes from alleles', why:'"Three alleles — how many diploid cell types?"', formula:'G = n(n+1)/2', inputs:[
  {k:'n', label:'Number of alleles', unit:'–', def:3}],
 run:(v,C)=>({rows:[['Distinct diploid genotypes', C.genotypes(v.n)],['Homozygotes', v.n],['Heterozygotes', v.n*(v.n-1)/2]],
   note:'Unordered pairs with repetition: AA, BB, CC, AB, AC, BC.'})},

{id:'align', mod:'BIO4', name:'Needleman–Wunsch alignment', why:'The sequence-alignment excursion; scoring match +1, mismatch −1, gap −1.',
 formula:'F(i,j) = max{F(i−1,j−1)+s, F(i−1,j)+gap, F(i,j−1)+gap}', inputs:[
  {k:'a', label:'Sequence A', unit:'text', def:'GATTACA', type:'text'},
  {k:'b', label:'Sequence B', unit:'text', def:'GCATGCU', type:'text'},
  {k:'match', label:'Match score', unit:'–', def:1},
  {k:'mismatch', label:'Mismatch score', unit:'–', def:-1},
  {k:'gap', label:'Gap penalty', unit:'–', def:-1}],
 run:(v,C)=>{const r=C.needlemanWunsch(v.a,v.b,v.match,v.mismatch,v.gap);
  let ident=0; for(let i=0;i<r.A.length;i++) if(r.A[i]===r.B[i]) ident++;
  return {rows:[['Score', r.score],['Alignment A', r.A],['Alignment B', r.B],
   ['Identities', ident+'/'+r.A.length+' = '+(100*ident/r.A.length).toFixed(1)+' %'],
   ['Genetic distance (differences)', (r.A.length-ident)]],
   note:'More differences ⇒ earlier divergence ⇒ longer branches in a phylogenetic tree.'};}},

{id:'growth', mod:'BIO5', name:'Microbial growth, time & inoculum', why:'BIO5 exercise 5 and the yeast fermentation exam questions.',
 formula:'µ = ln2/g ; N = N₀e^(µt) ; N₀ = N/e^(µt)', inputs:[
  {k:'g', label:'Generation time g', unit:'h', def:1.3333, hint:'80 min = 1.3333 h; 20 min = 0.3333'},
  {k:'N0', label:'Starting density N₀ (0 = solve for it)', unit:'cells/ml', def:0},
  {k:'N', label:'Target density N', unit:'cells/ml', def:5e9},
  {k:'t', label:'Time available t (0 = solve for it)', unit:'h', def:24}],
 run:(v,C)=>{const mu=C.growthRate(v.g); const rows=[['Specific growth rate µ', mu.toPrecision(4)+' h⁻¹'],['Generation time', v.g.toPrecision(4)+' h = '+(v.g*60).toFixed(1)+' min']];
  if(v.N0>0 && v.t>0){ rows.push(['Final density after '+v.t+' h', C.fmt(C.growthN(v.N0,mu,v.t),'cells/ml')]); rows.push(['Doublings', C.doublings(v.N0, C.growthN(v.N0,mu,v.t)).toFixed(2)]); }
  if(v.N0>0 && v.t<=0){ rows.push(['Time to reach N', C.timeToReach(v.N0,v.N,mu).toPrecision(4)+' h']); rows.push(['Doublings needed', C.doublings(v.N0,v.N).toFixed(2)]); }
  if(!(v.N0>0)){ const n0=C.inoculum(v.N,mu,v.t); rows.push(['Required inoculum N₀', C.fmt(n0,'cells/ml')]); rows.push(['Doublings in '+v.t+' h', (v.t/v.g).toFixed(2)]); rows.push(['Growth factor 2^(t/g)', C.fmt(Math.pow(2,v.t/v.g))]); }
  rows.push(['Time from 1 cell to 1e9', C.timeToReach(1,1e9,mu).toPrecision(4)+' h (≈30 doublings)']);
  return {rows, note:'Check with doublings: 2¹⁰ ≈ 1e3, 2²⁰ ≈ 1e6, 2³⁰ ≈ 1e9. Keep g and t in the same unit.'};}},

{id:'mu', mod:'BIO5', name:'Growth rate from two counts', why:'µ from measured densities in the exponential phase.',
 formula:'µ = (ln N − ln N₀)/(t−t₀) = (log N − log N₀)·2.303/(t−t₀)', inputs:[
  {k:'N0', label:'N at t₀', unit:'cells/ml', def:1e6},
  {k:'N', label:'N at t', unit:'cells/ml', def:1e9},
  {k:'dt', label:'Elapsed time', unit:'h', def:5}],
 run:(v,C)=>{const mu=C.muFromCounts(v.N0,v.N,v.dt);
  return {rows:[['Specific growth rate µ', mu.toPrecision(4)+' h⁻¹'],['Generation time g = ln2/µ', (Math.LN2/mu).toPrecision(4)+' h = '+(Math.LN2/mu*60).toFixed(1)+' min'],
   ['Doublings', C.doublings(v.N0,v.N).toFixed(3)],['Log form check', ((Math.log10(v.N)-Math.log10(v.N0))*2.303/v.dt).toPrecision(4)+' h⁻¹']],
   note:'Only valid in the exponential phase (phase B of the growth curve).'};}},

{id:'shannon', mod:'BIO5', name:'Shannon diversity', why:'Comparing microbiome diversity from abundance data.',
 formula:"H' = −Σ pᵢ ln pᵢ ; evenness = H'/ln S", inputs:[
  {k:'ab', label:'Abundances (counts or %, comma separated)', unit:'text', def:'40, 30, 20, 10', type:'text'}],
 run:(v,C)=>{const a=v.ab.split(',').map(Number).filter(x=>x>0); const s=a.reduce((x,y)=>x+y,0);
  const p=a.map(x=>x/s); const H=-p.reduce((acc,x)=>acc+x*Math.log(x),0);
  return {rows:[['Taxa S', a.length],['Proportions', p.map(x=>x.toFixed(3)).join(', ')],["Shannon H'", H.toPrecision(4)],
   ['Maximum possible (ln S)', Math.log(a.length).toPrecision(4)],['Evenness', (H/Math.log(a.length)).toPrecision(4)],
   ['Effective number of taxa e^H', Math.exp(H).toPrecision(4)]],
   note:'Diversity combines richness (how many) and evenness (how balanced).'};}},

{id:'ribosomes', mod:'BIO2', name:'Ribosomes needed / proteome', why:'BIO2 exercise 4d and the F26 ribosome question.',
 formula:'aa needed = N_prot × length ; ribosomes = aa/(rate × time)', inputs:[
  {k:'mode', label:'1 = from cell mass, 2 = from protein count', unit:'–', def:1},
  {k:'dcell', label:'Cell size (cube side or sphere diameter)', unit:'m', def:1e-6},
  {k:'sphere', label:'Sphere? (1 = yes, 0 = cube)', unit:'–', def:0},
  {k:'fracProt', label:'Protein fraction of cell mass', unit:'–', def:0.15},
  {k:'MWprot', label:'Average protein molar mass', unit:'g/mol', def:40000},
  {k:'nProt', label:'…or number of protein molecules (mode 2)', unit:'–', def:3e6},
  {k:'lenProt', label:'Average protein length', unit:'aa', def:300},
  {k:'rate', label:'Ribosome rate', unit:'aa/s', def:15},
  {k:'tdiv', label:'Division time', unit:'s', def:1200}],
 run:(v,C)=>{const rows=[]; let nProt=v.nProt, lenUsed=v.lenProt;
  if(v.mode==1){const V = v.sphere==1 ? C.sphereVolume(v.dcell) : Math.pow(v.dcell,3);
   const mass=V*1000; // kg (density of water 1000 kg/m3)
   const mProt=mass*v.fracProt*1000; // g
   nProt=mProt/v.MWprot*6.02214e23; lenUsed=Math.round(v.MWprot/110);
   rows.push(['Cell volume', C.fmt(V,'m³')]); rows.push(['Cell mass', C.fmt(mass*1000,'g')]);
   rows.push(['Protein mass', C.fmt(mProt,'g')]); rows.push(['Protein molecules', C.fmt(nProt,'')]);
   rows.push(['Residues per protein (MW/110)', lenUsed]);}
  const aa=nProt*lenUsed; const perRib=v.rate*v.tdiv;
  rows.push(['Total amino acids to make', C.fmt(aa,'')]);
  rows.push(['Amino acids per ribosome in '+(v.tdiv/60)+' min', C.fmt(perRib,'')]);
  rows.push(['Ribosomes needed', C.fmt(aa/perRib,'')]);
  return {rows, note:'E. coli really has ~20 000–70 000 ribosomes. Several ribosomes read one mRNA at once (polysomes), which is why ~1800 transcripts suffice.'};}},
];
if (typeof module !== 'undefined') module.exports = CALCS;
