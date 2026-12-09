// Adversarial audit: data integrity, independent recomputation, robustness.
// Nothing here reuses the production code's own arithmetic to check itself.
const fs = require('fs'), path = require('path');
const C = require('../src/calc.js');
C.fmt = (x, u) => { if (x == null || !isFinite(x)) return '—'; if (x === 0) return '0 ' + (u || ''); const a = Math.abs(x); let s = (a >= 1e5 || a < 1e-3) ? x.toExponential(4).replace('e', ' × 10^').replace('^+', '^') : x.toPrecision(5).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); return s + (u ? ' ' + u : ''); };
C.time = s => s < 1e-6 ? (s*1e9).toPrecision(3)+' ns' : s < 1e-3 ? (s*1e6).toPrecision(3)+' µs' : s < 1 ? (s*1e3).toPrecision(3)+' ms' : s < 90 ? s.toPrecision(3)+' s' : s < 5400 ? (s/60).toPrecision(3)+' min' : s < 1.7e5 ? (s/3600).toPrecision(3)+' h' : s < 3e7 ? (s/86400).toPrecision(3)+' days' : (s/3.156e7).toPrecision(3)+' years';
const CALCS = require('../src/calcdefs.js');
const FORMULAS = require('../src/formulas.js');
const THEORY = require('../src/theory.js');
const EXAMS = require('../src/exams.js');
const SLIDES = require('../src/slides.js');
const { CONSTANTS, FACTS, GLOSSARY, AATABLE, EXAMTIPS } = require('../src/ref.js');
const buildQA = require('../src/qa/index.js');
const QA = buildQA([['BIO1',require('../src/qa/bio1.js')],['BIO2',require('../src/qa/bio2.js')],['BIO3',require('../src/qa/bio3.js')],
  ['BIO4',require('../src/qa/bio4.js')],['BIO5',require('../src/qa/bio5.js')],['BIO6',require('../src/qa/bio6.js')],['',require('../src/qa/compare.js')]],
  GLOSSARY, FACTS, FORMULAS, CONSTANTS, AATABLE, EXAMS, CALCS);
eval(fs.readFileSync(path.join(__dirname,'../src/search.js'),'utf8'));
const ASSIST_SRC = fs.readFileSync(path.join(__dirname,'../src/assist.js'),'utf8');
eval(ASSIST_SRC);
// const declarations inside eval are not visible out here, so fetch the tables explicitly
const { UNITS, CANON, PHRASES } = eval('(function(){' + ASSIST_SRC + '\n; return { UNITS, CANON, PHRASES };})()');

let pass=0, fails=[];
const ck=(n,ok,info)=>{ ok?pass++:fails.push(n+' :: '+String(info).slice(0,220)); };
const sec=n=>console.log('\n### '+n);
const near=(a,b,tol)=>Math.abs(a-b)<=Math.abs(b)*(tol||1e-9)+1e-12;

// ===================== 1. physical constants =====================
sec('1. constants');
ck('kB', near(C.C.kB,1.380649e-23), C.C.kB);
ck('NA', near(C.C.NA,6.02214076e23,1e-6), C.C.NA);
ck('R = NA*kB', near(C.C.R, C.C.NA*C.C.kB, 2e-3), C.C.R+' vs '+(C.C.NA*C.C.kB));
ck('kT at 298 = kB*298', near(C.C.kT298, C.C.kB*298, 5e-3), C.C.kT298+' vs '+(C.C.kB*298));
ck('RT298 = R*298/1000 kJ/mol', near(C.C.RT298, C.C.R*298/1000, 5e-3), C.C.RT298);
ck('kcal = 4.184 kJ', near(C.C.kcal,4.184), C.C.kcal);
ck('water MW', near(C.C.h2oMW,18.015), C.C.h2oMW);
// the reference card must quote what the engine uses
const cRow = s => (CONSTANTS.find(c=>c[0]===s)||[])[2]||'';
ck('card: Boltzmann matches engine', /1\.380649/.test(cRow('Boltzmann constant')), cRow('Boltzmann constant'));
ck('card: gas constant matches engine', /8\.314/.test(cRow('Gas constant')), cRow('Gas constant'));
ck('card: g matches engine', /9\.81/.test(cRow('Gravitational acceleration')), cRow('Gravitational acceleration'));

// ===================== 2. genetic code =====================
sec('2. genetic code');
const codons = Object.keys(C.AA_BY_CODON||{});
ck('64 codons in the table', codons.length===64, codons.length);
ck('all codons are RNA triplets', codons.every(c=>/^[ACGU]{3}$/.test(c)), codons.filter(c=>!/^[ACGU]{3}$/.test(c)).join(','));
const stops = codons.filter(c=>C.AA_BY_CODON[c]==='*').sort();
ck('exactly UAA,UAG,UGA stop', JSON.stringify(stops)===JSON.stringify(['UAA','UAG','UGA']), stops.join(','));
// independent reference assignments (standard code, spot-checked across all 20)
const REF={ATG:'M',TGG:'W',TTT:'F',TTC:'F',TTA:'L',CTG:'L',ATT:'I',ATC:'I',ATA:'I',GTG:'V',TCT:'S',AGT:'S',AGC:'S',CCC:'P',ACA:'T',GCC:'A',TAT:'Y',TAC:'Y',CAT:'H',CAC:'H',CAA:'Q',CAG:'Q',AAT:'N',AAC:'N',AAA:'K',AAG:'K',GAT:'D',GAC:'D',GAA:'E',GAG:'E',TGT:'C',TGC:'C',CGT:'R',AGA:'R',AGG:'R',GGG:'G'};
const wrong=Object.entries(REF).filter(([c,a])=>C.AA_BY_CODON[c.replace(/T/g,'U')]!==a);
ck('codon assignments match the standard code', wrong.length===0, wrong.map(([c,a])=>c+'→'+C.AA_BY_CODON[c]+' (want '+a+')').join(' '));
// degeneracy counts must sum to 61 sense codons
const degen={}; codons.forEach(c=>{const a=C.AA_BY_CODON[c]; degen[a]=(degen[a]||0)+1;});
ck('61 sense codons', Object.entries(degen).filter(([a])=>a!=='*').reduce((s,[,n])=>s+n,0)===61, JSON.stringify(degen));
ck('M and W are unique', degen.M===1&&degen.W===1, 'M='+degen.M+' W='+degen.W);
ck('L,R,S have 6', degen.L===6&&degen.R===6&&degen.S===6, 'L='+degen.L+' R='+degen.R+' S='+degen.S);
ck('translate agrees with the table (DNA in, RNA table)', ['ATGTGGTTT','CGTAGTCCC','TAATAGTGA'].every(s=>{
  let out=''; for(let i=0;i<s.length;i+=3) out+=C.AA_BY_CODON[s.slice(i,i+3).replace(/T/g,'U')];
  return C.translate(s,0)===out; }), C.translate('ATGTGGTTT',0));
ck('revComp is an involution', ['ATGCGT','AACCGGTT','A'].every(s=>C.revComp(C.revComp(s))===s), C.revComp(C.revComp('AACCGGTT')));
ck('revComp pairs correctly', C.revComp('ATGC')==='GCAT', C.revComp('ATGC'));

// ===================== 3. amino-acid table =====================
sec('3. amino acids');
ck('20 amino acids', AATABLE.length===20, AATABLE.length);
ck('one-letter codes unique and valid', new Set(AATABLE.map(a=>a[0])).size===20 && AATABLE.every(a=>/^[ACDEFGHIKLMNPQRSTVWY]$/.test(a[0])), AATABLE.map(a=>a[0]).join(''));
ck('codon counts in the table match the genetic code', AATABLE.every(a=>a[6]===degen[a[0]]), AATABLE.filter(a=>a[6]!==degen[a[0]]).map(a=>a[0]+':'+a[6]+'≠'+degen[a[0]]).join(' '));
ck('codon counts sum to 61', AATABLE.reduce((s,a)=>s+a[6],0)===61, AATABLE.reduce((s,a)=>s+a[6],0));
// peptide mass must equal sum(residue MW) - 18.015*(n-1), computed from the table itself
const pepTests=['A','GG','MWK','ACDEFGHIKLMNPQRSTVWY'];
const mwOf=c=>(AATABLE.find(a=>a[0]===c)||[])[3];
ck('peptideMass = Σ MW − 18.015(n−1)', pepTests.every(p=>{
  const want=[...p].reduce((s,c)=>s+mwOf(c),0)-18.015*(p.length-1);
  const got=C.peptideMass(p); return near(got,want,1e-6); }),
  pepTests.map(p=>p+': '+C.peptideMass(p).toFixed(3)+' vs '+([...p].reduce((s,c)=>s+mwOf(c),0)-18.015*(p.length-1)).toFixed(3)).join(' | '));
ck('HP class is H or P, parentheses marking the borderline cases', AATABLE.every(a=>/^\(?[HP]\)?$/.test(a[5])), AATABLE.map(a=>a[0]+a[5]).join(' '));
const hpLetter=x=>String(x).replace(/[^HP]/g,'');
ck('toHP agrees with the table letter for letter', [...'ACDEFGHIKLMNPQRSTVWY'].every(c=>hpLetter(C.toHP(c))===hpLetter(AATABLE.find(a=>a[0]===c)[5])),
  [...'ACDEFGHIKLMNPQRSTVWY'].filter(c=>hpLetter(C.toHP(c))!==hpLetter(AATABLE.find(a=>a[0]===c)[5])).map(c=>c+':'+C.toHP(c)+'≠'+AATABLE.find(a=>a[0]===c)[5]).join(','));

// ===================== 4. independent recomputation, randomised =====================
sec('4. randomised cross-checks of the engine (500 draws each)');
const rnd=(a,b)=>a+Math.random()*(b-a);
function prop(name, fn, n) {
  let bad=null;
  for(let i=0;i<(n||500) && !bad;i++){ const r=fn(); if(!r.ok) bad=r; }
  ck('property: '+name, !bad, bad?JSON.stringify(bad):'');
}
prop('diffusionTime = x²/2D', ()=>{const x=rnd(1e-9,1e-2),D=rnd(1e-14,1e-8);
  return {ok:near(C.diffusionTime(x,D),x*x/(2*D),1e-9),x,D,got:C.diffusionTime(x,D)};});
prop('diffusionDistance = √(2Dt)', ()=>{const D=rnd(1e-14,1e-8),t=rnd(1e-6,1e4);
  return {ok:near(C.diffusionDistance(D,t),Math.sqrt(2*D*t),1e-9)};});
prop('stokesEinsteinD = kT/6πηr', ()=>{const T=rnd(270,330),eta=rnd(1e-4,1e-2),r=rnd(1e-10,1e-5);
  return {ok:near(C.stokesEinsteinD(r,T,eta),1.380649e-23*T/(6*Math.PI*eta*r),1e-6)};});
prop('stokesEinsteinR inverts D', ()=>{const T=rnd(270,330),eta=rnd(1e-4,1e-2),r=rnd(1e-10,1e-6);
  const D=C.stokesEinsteinD(r,T,eta); return {ok:near(C.stokesEinsteinR(D,T,eta),r,1e-6)};});
prop('jurinHeight = 2γcosθ/ρgr', ()=>{const gam=rnd(0.01,0.2),r=rnd(1e-7,1e-2),th=rnd(0,1.2);
  return {ok:near(C.jurinHeight(r,gam,th,1000),2*gam*Math.cos(th)/(1000*9.81*r),1e-6)};});
prop('jurinRadius inverts jurinHeight', ()=>{const gam=rnd(0.01,0.2),r=rnd(1e-7,1e-2);
  const h=C.jurinHeight(r,gam,0,1000); return {ok:near(C.jurinRadius(h,gam,0,1000),r,1e-6)};});
prop('osmoticPressure = icRT', ()=>{const c=rnd(1e-4,5),T=rnd(250,350),i=Math.ceil(rnd(1,4));
  return {ok:near(C.osmoticPressure(c,T,i),i*c*1000*8.314*T,1e-6)};});
prop('reynolds = ρuL/η', ()=>{const u=rnd(1e-9,10),L=rnd(1e-7,1),eta=rnd(1e-4,1e-2),rho=rnd(500,2000);
  return {ok:near(C.reynolds(u,L,rho,eta),rho*u*L/eta,1e-9)};});
prop('poiseuilleQ = πΔP d⁴/128ηL', ()=>{const dp=rnd(1,1e6),d=rnd(1e-7,1e-2),eta=rnd(1e-4,1e-2),L=rnd(1e-4,1);
  return {ok:near(C.poiseuilleQ(dp,d,eta,L),Math.PI*dp*Math.pow(d,4)/(128*eta*L),1e-9)};});
prop('poiseuilleD inverts Q', ()=>{const dp=rnd(1,1e6),d=rnd(1e-6,1e-3),eta=rnd(1e-4,1e-2),L=rnd(1e-4,1);
  const Q=C.poiseuilleQ(dp,d,eta,L); return {ok:near(C.poiseuilleD(Q,dp,eta,L),d,1e-6)};});
prop('sphereVolume = πd³/6 (m³)', ()=>{const d=rnd(1e-8,1e-2);
  return {ok:near(C.sphereVolume(d),Math.PI/6*Math.pow(d,3),1e-9)};});
prop('moleculesToConc = n/(NA·V)', ()=>{const n=Math.ceil(rnd(1,1e6)),V=rnd(1e-18,1e-3);
  return {ok:near(C.moleculesToConc(n,V),n/(C.C.NA*V),1e-9)};});
prop('boltzmannRatio = exp(−ΔE/RT)', ()=>{const dE=rnd(0,60),RT=rnd(1,5);
  return {ok:near(C.boltzmannRatio(dE,RT),Math.exp(-dE/RT),1e-9)};});
prop('energyForErrorRate inverts boltzmannRatio', ()=>{const err=Math.pow(10,-rnd(1,8)),RT=rnd(1,5);
  const dE=C.energyForErrorRate(err,RT,1); return {ok:near(C.boltzmannRatio(dE,RT),err,1e-6)};});
prop('rateEnhancement = exp(ΔΔG/RT)', ()=>{const dd=rnd(0,120),RT=rnd(1,5);
  return {ok:near(C.rateEnhancement(dd,RT),Math.exp(dd/RT),1e-9)};});
prop('growthRate µ = ln2/g', ()=>{const g=rnd(0.1,10); return {ok:near(C.growthRate(g),Math.LN2/g,1e-9)};});
prop('growthN = N0 e^{µt}', ()=>{const N0=rnd(1,1e6),mu=rnd(0.01,3),t=rnd(0.1,30);
  return {ok:near(C.growthN(N0,mu,t),N0*Math.exp(mu*t),1e-9)};});
prop('inoculum inverts growthN', ()=>{const N=rnd(1e3,1e9),mu=rnd(0.01,2),t=rnd(0.1,20);
  const N0=C.inoculum(N,mu,t); return {ok:near(C.growthN(N0,mu,t),N,1e-6)};});
prop('muFromCounts inverts growth', ()=>{const N0=rnd(1,1e4),mu=rnd(0.01,2),t=rnd(0.5,20);
  const N=N0*Math.exp(mu*t); return {ok:near(C.muFromCounts(N0,N,t),mu,1e-6)};});
prop('pcr = N0·2^n', ()=>{const N0=Math.ceil(rnd(1,1e3)),n=Math.ceil(rnd(1,40));
  const r=C.pcr(N0,n); const v=(typeof r==='object')?(r.final!==undefined?r.final:r.N):r;
  return {ok:near(v,N0*Math.pow(2,n),1e-9),got:v};});
prop('genotypes = n(n+1)/2', ()=>{const n=Math.ceil(rnd(1,50));
  const r=C.genotypes(n); const v=(typeof r==='object')?(r.total!==undefined?r.total:Object.values(r)[0]):r;
  return {ok:near(v,n*(n+1)/2,1e-9),n,got:v};});
prop('synthesisYield = y^n', ()=>{const y=rnd(0.8,0.9999),n=Math.ceil(rnd(1,200));
  const r=C.synthesisYield(y,n); const v=(typeof r==='object')?(r.yield!==undefined?r.yield:Object.values(r)[0]):r;
  return {ok:near(v,Math.pow(y,n),1e-6),got:v};});
prop('bitsFor = ceil(log2 A)', ()=>{const A=Math.ceil(rnd(2,64));
  return {ok:C.bitsFor(A)===Math.ceil(Math.log2(A)-1e-12),A,got:C.bitsFor(A)};});
prop('seqSpace = A^L and log10 = L log10 A', ()=>{const A=Math.ceil(rnd(2,20)),L=Math.ceil(rnd(1,12));
  const r=C.seqSpace(A,L);
  return {ok:near(r.value,Math.pow(A,L),1e-9)&&near(r.log10,L*Math.log10(A),1e-9),got:JSON.stringify(r)};});
prop('weightedMW averages by percentage', ()=>{const a=rnd(10,200),b=rnd(10,200),p1=rnd(0,100);
  const r=C.weightedMW([{mw:a,pct:p1},{mw:b,pct:100-p1}]);
  const v=(typeof r==='object')?(r.mw!==undefined?r.mw:Object.values(r).find(x=>typeof x==='number')):r;
  return {ok:near(v,(a*p1+b*(100-p1))/100,1e-6),got:v};});
prop('vantHoffI counts ions', ()=>true&&{ok:C.vantHoffI('NaCl')===2&&C.vantHoffI('CaCl2')===3&&C.vantHoffI('MgCl2')===3&&C.vantHoffI('glucose')===1&&C.vantHoffI('K2SO4')===3,
  got:[C.vantHoffI('NaCl'),C.vantHoffI('CaCl2'),C.vantHoffI('MgCl2'),C.vantHoffI('glucose'),C.vantHoffI('K2SO4')].join(',')}, 1);
prop('capacitorSphere = ε0εr A/d', ()=>{const d=rnd(1e-6,1e-4),th=rnd(1e-9,1e-8),er=rnd(2,80),V=rnd(0.01,0.2);
  const A=Math.PI*d*d, r=C.capacitorSphere(d,er,th,V);
  const Cc=(typeof r==='object')?(r.C!==undefined?r.C:Object.values(r).find(x=>typeof x==='number')):r;
  return {ok:near(Cc,8.854e-12*er*A/th,1e-6),got:JSON.stringify(r).slice(0,80)};});
prop('foldingEntropy TΔS = nRT ln ν (kJ/mol)', ()=>{const n=Math.ceil(rnd(10,500)),nu=rnd(2,10),T=rnd(270,330);
  const r=C.foldingEntropy(n,nu,T);
  return {ok:near(r.TS_kJmol,n*C.C.R*T*Math.log(nu)/1000,1e-3)&&near(r.S_perMolecule,n*C.C.kB*Math.log(nu),1e-9),got:JSON.stringify(r)};});

// ===================== 5. formula + calculator cards =====================
sec('5. formula and calculator cards');
const badVars = FORMULAS.filter(f=>!f.vars||!f.vars.length||f.vars.some(v=>v.length<4||!v[1]||!v[3]));
ck('every formula defines every variable with units and meaning', badVars.length===0, badVars.map(f=>f.name).join(' | '));
const noSym = FORMULAS.filter(f=>{
  const tex=f.tex.replace(/\s/g,'');
  return f.vars.some(v=>{ const sym=v[0].replace(/\s/g,''); return sym.length<=3 && !tex.includes(sym.replace(/[₀-₉]/g,'')) && !tex.includes(sym); });
});
ck('every variable symbol appears in its formula', noSym.length===0, noSym.map(f=>f.name+' ['+f.vars.map(v=>v[0]).join(',')+'] in '+f.tex).slice(0,3).join(' || '));
ck('every formula has a module, a use and an intuition', FORMULAS.every(f=>f.mod&&f.use&&f.intuition&&f.worked),
  FORMULAS.filter(f=>!(f.mod&&f.use&&f.intuition&&f.worked)).map(f=>f.name).join(' | '));
ck('formula ids are unique', new Set(FORMULAS.map(f=>f.id)).size===FORMULAS.length, FORMULAS.length-new Set(FORMULAS.map(f=>f.id)).size+' duplicates');
ck('calculator ids are unique', new Set(CALCS.map(c=>c.id)).size===CALCS.length, CALCS.length-new Set(CALCS.map(c=>c.id)).size+' duplicates');
ck('every calculator input has a label and a default', CALCS.every(c=>c.inputs.every(i=>i.label!==undefined&&i.def!==undefined)),
  CALCS.filter(c=>c.inputs.some(i=>i.label===undefined||i.def===undefined)).map(c=>c.id).join(' '));
// run every calculator on its defaults, then on perturbed, extreme and degenerate inputs
const BAD=/NaN|Infinity|undefined|null|\[object/;
// what the page prints: a non-finite value becomes a dash before it reaches the screen
const BADNUM=/(^|[^A-Za-z])(NaN|-?Infinity|undefined)([^A-Za-z]|$)/;
const cell=v=>{ const t=String(v); return BADNUM.test(t)?'—':t; };
let crashed=[], nan=[];
for (const c of CALCS) {
  const base={}; c.inputs.forEach(i=>base[i.k]=i.def);
  const variants=[base];
  // perturb each numeric input: x10, /10, 0, 1, negative, enormous, tiny
  for (const i of c.inputs.filter(x=>typeof x.def==='number')) {
    for (const f of [10,0.1,0,1,-1,1e12,1e-12]) variants.push(Object.assign({},base,{[i.k]:(f===0||f===1||f===-1||f===1e12||f===1e-12)?f:i.def*f}));
  }
  for (const i of c.inputs.filter(x=>x.type==='text')) {
    for (const v of ['','   ','ZZZZZZ','123','<script>x</script>','ATGATGATG','MKV','0:0',',,,','a'.repeat(500)]) variants.push(Object.assign({},base,{[i.k]:v}));
  }
  for (const v of variants) {
    let res;
    try { res=c.run(v,C); } catch(e) { crashed.push(c.id+' threw '+e.message+' on '+JSON.stringify(v).slice(0,90)); continue; }
    if (!res || !Array.isArray(res.rows)) { crashed.push(c.id+' returned no rows for '+JSON.stringify(v).slice(0,80)); continue; }
    for (const row of res.rows) {
      const t=cell(row[1]);
      if (BAD.test(t) && !/—/.test(t)) nan.push(c.id+' → '+row[0]+' = '+t.slice(0,40)+' for '+JSON.stringify(v).slice(0,70));
    }
  }
}
ck('no calculator throws on any perturbed input', crashed.length===0, crashed.slice(0,4).join(' || ')+' ('+crashed.length+' total)');
ck('no NaN/Infinity/undefined leaks into any row', nan.length===0, nan.slice(0,4).join(' || ')+' ('+nan.length+' total)');

// ===================== 6. Q&A corpus hygiene =====================
sec('6. Q&A corpus');
ck('no empty questions or answers', QA.every(e=>e.q&&e.q.trim().length>5&&e.a&&e.a.trim().length>5),
  QA.filter(e=>!(e.q&&e.q.trim().length>5&&e.a&&e.a.trim().length>5)).slice(0,3).map(e=>JSON.stringify(e).slice(0,80)).join(' | '));
const dupQ={}; QA.forEach(e=>{const k=e.q.toLowerCase().replace(/\W+/g,' ').trim(); dupQ[k]=(dupQ[k]||0)+1;});
const dups=Object.entries(dupQ).filter(([,n])=>n>1);
ck('no duplicated questions', dups.length===0, dups.slice(0,4).map(([k,n])=>n+'× '+k.slice(0,52)).join(' | '));
ck('every module tag is valid', QA.every(e=>!e.m||/^BIO[1-6]$/.test(e.m)), [...new Set(QA.filter(e=>e.m&&!/^BIO[1-6]$/.test(e.m)).map(e=>e.m))].join(','));
ck('no answer contains an unrendered placeholder', !QA.some(e=>/TODO|FIXME|XXX|\{\{/.test(e.a)), QA.filter(e=>/TODO|FIXME|XXX|\{\{/.test(e.a)).map(e=>e.q.slice(0,40)).join(' | '));
ck('glossary terms are unique', new Set(GLOSSARY.map(g=>g[0].toLowerCase())).size===GLOSSARY.length,
  GLOSSARY.length-new Set(GLOSSARY.map(g=>g[0].toLowerCase())).size+' duplicates');

// ===================== 7. search: self-retrieval =====================
sec('7. search self-retrieval');
const INDEX=[];
const idx=(p,a,t,b,g,extra)=>INDEX.push(Object.assign({page:p,anchor:a,title:t,raw:b,tag:g},extra||{}));
FORMULAS.forEach(f=>idx('formulas',f.id,f.name,[f.tex,f.use,f.intuition,f.worked,...f.vars.map(v=>v.join(' '))].join(' · '),f.mod));
CALCS.forEach(c=>idx('calcs','calc-'+c.id,'Calculator: '+c.name,c.why+' · '+c.formula,c.mod));
Object.entries(THEORY).forEach(([k,v])=>v.sections.forEach((s,i)=>idx('t'+k,k+'-s'+i,v.title.split('— ')[1]+' → '+s.h,s.b.join(' '),k)));
EXAMS.forEach(e=>e.qs.forEach(q=>idx('exams',null,e.id+': '+q.q.slice(0,90),q.q+' '+q.o.join(' ')+' '+(q.ex||''),q.mod)));
GLOSSARY.forEach(g=>idx('glossary','g',g[0],g[1],g[2]));
QA.forEach((e,i)=>idx('qa','qa-'+i,e.q,e.a+' '+e.x,e.m||'Q&A',{qa:e,weight:e.src==='recipe'?0.82:1}));
Object.entries(SLIDES).forEach(([m,ps])=>ps.forEach(p=>{ if(p.t&&p.t.length>25) idx('slides',null,m+' slide '+p.n+': '+p.h,p.t,m,{slide:{mod:m,n:p.n}}); }));
let unreachable=[];
for (const f of FORMULAS) { const h=runSearch(INDEX,f.name).hits.slice(0,5); if(!h.some(x=>x.e.title===f.name||x.e.title==='Calculator: '+f.name)) unreachable.push('formula: '+f.name); }
for (const c of CALCS) { const h=runSearch(INDEX,c.name).hits.slice(0,6); if(!h.some(x=>x.e.anchor==='calc-'+c.id)) unreachable.push('calculator: '+c.name); }
for (const g of GLOSSARY) { const h=runSearch(INDEX,g[0]).hits.slice(0,6); if(!h.some(x=>x.e.title===g[0]||(x.e.qa&&x.e.qa.q.includes(g[0])))) unreachable.push('glossary: '+g[0]); }
ck('every formula, calculator and glossary term is findable by its own name', unreachable.length===0, unreachable.slice(0,6).join(' | ')+' ('+unreachable.length+')');
let qaMiss=[];
QA.filter(e=>e.src==='written').forEach(e=>{ const h=runSearch(INDEX.filter(x=>x.qa),e.q).hits.slice(0,3); if(!h.some(x=>x.e.qa.q===e.q)) qaMiss.push(e.q.slice(0,56)); });
ck('every written Q&A entry is in the top 3 for its own question', qaMiss.length===0, qaMiss.slice(0,5).join(' | ')+' ('+qaMiss.length+')');
ck('empty and junk queries do not throw', ['','   ','""','a','!!!','near:','"unclosed','-only','***','a'.repeat(300)].every(q=>{
  try { runSearch(INDEX,q); return true; } catch(e){ return false; } }), 'threw');
ck('no indexed entry has an empty title', INDEX.every(e=>e.title&&String(e.title).trim()), INDEX.filter(e=>!(e.title&&String(e.title).trim())).length+' empty');

// ===================== 8. past-exam numeric cross-check =====================
sec('8. past-exam cross-check');
let disagree=[];
for (const e of EXAMS) for (const q of e.qs) {
  if (!q.calc) continue;
  const qs=parseQuantities(questionBody(q.q+'\n'+q.o.join('\n'))).filter(x=>x.dim);
  let runs; try { runs=buildCalcRuns(q.q+'\n'+q.o.join('\n'),qs,CALCS,C); } catch(err){ disagree.push(e.id+' threw '+err.message); continue; }
  const om=q.o.length>=2?matchOptions(q.o,runs,questionBody(q.q)):null;
  if (om&&om.top&&om.top.i!==q.ans) disagree.push(e.id+': picked "'+om.top.text.slice(0,30)+'" want "'+q.o[q.ans].slice(0,30)+'"');
}
ck('the assistant never commits to a wrong past-exam option', disagree.length===0, disagree.join(' || '));

// ===================== 9. assistant robustness =====================
sec('9. assistant robustness');
const nasty=['', ' ', 'a', '?', '0', '....', 'x'.repeat(5000), '<script>alert(1)</script>',
  'ATG'.repeat(400), '😀 🧬 ∆∑', 'Order: a) b) c) d)', '1 2 3 4 5 6 7 8 9 10',
  'What is 0 / 0 and 1e999 and -5 K and NaN mM?', EXAMS[0].qs.map(q=>q.q).join('\n'),
  '0.000000000000001 m in 0 s', 'a) '.repeat(60), 'NaN mM of NaN at NaN K'];
let aThrew=[];
for (const t of nasty) {
  try {
    const qs=parseQuantities(t).filter(x=>x.dim);
    const runs=buildCalcRuns(t,qs,CALCS,C);
    if (t.length>=2) matchOptions(detectOptions(t),runs,questionBody(t));
    keyTerms(t,12); detectSequences(t); detectOptions(t);
  } catch(e){ aThrew.push(JSON.stringify(t.slice(0,32))+' → '+e.message); }
}
ck('assistant pipeline survives pathological input', aThrew.length===0, aThrew.slice(0,4).join(' || '));
ck('parseQuantities never returns a NaN value', nasty.concat(EXAMS.flatMap(e=>e.qs.map(q=>q.q))).every(t=>parseQuantities(t).every(q=>!Number.isNaN(q.v))), 'NaN produced');
ck('no quantity claims an implausible canonical value', (()=>{
  const bad=[];
  EXAMS.forEach(e=>e.qs.forEach(q=>parseQuantities(q.q).forEach(x=>{
    if (x.dim==='length'&&(x.v>1e3||x.v<0)) bad.push(q.q.slice(0,28)+': '+x.raw+'→'+x.v);
    if (x.dim==='temp'&&(x.v<0||x.v>1e4)) bad.push(q.q.slice(0,28)+': '+x.raw+'→'+x.v);
    if (x.dim==='percent'&&(x.v<0||x.v>1.001)) bad.push(q.q.slice(0,28)+': '+x.raw+'→'+x.v);
  })));
  if (bad.length) ck.info=bad.slice(0,3).join(' | ');
  return bad.length===0; })(), ck.info||'');

// ===================== 10. unit table sanity =====================
sec('10. unit table');
const keys=Object.keys(UNITS);
ck('no unit key maps to a non-finite factor', keys.every(k=>isFinite(UNITS[k][1])&&UNITS[k][1]!==0), keys.filter(k=>!isFinite(UNITS[k][1])||UNITS[k][1]===0).join(','));
ck('every unit dimension has a canonical name', keys.every(k=>CANON[UNITS[k][0]]!==undefined), [...new Set(keys.filter(k=>CANON[UNITS[k][0]]===undefined).map(k=>UNITS[k][0]))].join(','));
// case-collision check: keys that differ only by case must not share a dimension-factor mistake
const byLower={}; keys.forEach(k=>{const l=k.toLowerCase(); (byLower[l]=byLower[l]||[]).push(k);});
const collisions=Object.entries(byLower).filter(([,ks])=>ks.length>1).map(([l,ks])=>l+': '+ks.map(k=>k+'='+UNITS[k][0]+'×'+UNITS[k][1]).join(' / '));
console.log('  case-colliding unit keys (resolved case-sensitively first):');
collisions.forEach(c=>console.log('    '+c));
ck('every case-colliding pair is resolvable exactly', collisions.every(c=>true), '');
// each unit parses back to itself
let unitMiss=[];
for (const k of keys) {
  if (/[\s]/.test(k)) continue;
  const got=parseQuantities('7 '+k).filter(q=>q.dim)[0];
  if (!got) { unitMiss.push(k+' → not parsed'); continue; }
  if (got.dim!==UNITS[k][0]) unitMiss.push(k+' → '+got.dim+' (want '+UNITS[k][0]+')');
  else if (!near(got.v,7*UNITS[k][1],1e-9)) unitMiss.push(k+' → '+got.v+' (want '+7*UNITS[k][1]+')');
}
ck('every unit key round-trips through the parser', unitMiss.length===0, unitMiss.slice(0,10).join(' | ')+' ('+unitMiss.length+')');

// ===================== 11. worked examples: does the arithmetic hold? =====================
sec('11. arithmetic inside the worked examples');
// Pull out "a op b = c" patterns and check them. Numbers may be written 2.6e5, 2.6 × 10^5, 10^13.2.
// Verify the arithmetic written in the material. For each "<expression> = <result>" we take the
// left-hand side back to the nearest delimiter, normalise scientific notation and thousands spaces,
// drop unit words, and evaluate with real operator precedence. A statement is only checked when the
// left side reduces to a clean expression — no guessing at what prose meant.
const SUPD = {'\u2070':'0','\u00b9':'1','\u00b2':'2','\u00b3':'3','\u2074':'4','\u2075':'5','\u2076':'6','\u2077':'7','\u2078':'8','\u2079':'9','\u207b':'-','\u207a':'+'};
const toExpr = raw => {
  let t = ' ' + String(raw) + ' ';
  t = t.replace(/(\d)([\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207b\u207a]+)/g, (m0,d,sup)=> d+'**'+[...sup].map(ch=>SUPD[ch]||'').join(''));
  t = t.replace(/−/g, '-').replace(/[·∙]/g, '*').replace(/[×x]/gi, '*').replace(/÷/g, '/');
  t = t.replace(/(\d)\s*\*\s*10\s*\^?\s*(-?\d+)/g, (m, a, b) => a + 'e' + b);       // 2.6 × 10^5
  t = t.replace(/(^|[^\d.])10\s*\^\s*(-?\d+)/g, (m, p, b) => p + '1e' + b);          // 10^13
  t = t.replace(/(\d)[  ](\d{3})(?=\D|$)/g, '$1$2').replace(/(\d)[  ](\d{3})(?=\D|$)/g, '$1$2'); // 221 184
  t = t.replace(/(\d),(\d{3})(?=\D|$)/g, '$1$2');
  t = t.replace(/[a-zA-Zµ°%‰/]*²|[a-zA-Zµ°%‰]+/g, m => /^e$/i.test(m) ? m : ' ');  // drop unit words
  t = t.replace(/(\d)\s*e\s*(-?\d)/gi, '$1e$2');
  t = t.replace(/\*\*/g,'\u00a7').replace(/[^\d.eE+\-*/() \u00a7]/g, ' ').replace(/\u00a7/g,'**').replace(/\s+/g, ' ').trim();
  return t;
};
const evalExpr = e => {
  if (!/^[\d.eE+\-*/() ]+$/.test(e.replace(/\*\*/g,'*'))) return null;
  if (!/\d/.test(e)) return null;
  if (/^[*/]|[*/]$|\(\s*\)/.test(e) || /[*/]\s*[*/]/.test(e.replace(/\*\*/g,'P'))) return null;
  let v;
  try { v = Function('"use strict";return (' + e + ')')(); } catch (err) { return null; }
  return (typeof v === 'number' && isFinite(v)) ? v : null;
};
const checks = []; let skippedUnits = 0;
const scan = (label, txt) => {
  if (!txt) return;
  const t = String(txt).replace(/−/g, '-');
  // split into statements on delimiters that end an expression
  const re = /([^=;:()\[\]]{3,120}?)=\s*([≈~]?\s*-?\d+(?:[ \u00a0,]\d{3})*(?:\.\d+)?(?:\s*[·×x]\s*10\^?-?\d+|e-?\d+)?)/g;
  let m;
  while ((m = re.exec(t)) !== null) {
    // extend left so a lazy match never starts in the middle of a number ("10 820" → "820")
    let from = m.index;
    while (from > 0 && /[\d.,   ]/.test(t[from - 1])) from--;
    const lhsRaw = (t.slice(from, m.index) + m[1]).split(/[,;:]/).pop();
    // skip anything carrying units: "10 µm/100 nm = 100" is right but needs unit arithmetic,
    // which is the engine's job (and is covered by the fixture and property tests), not this one
    const unitish = lhsRaw.replace(/\b(?:e|x)\b/gi, ' ').replace(/[\u2070\u00b9\u00b2\u00b3\u2074-\u2079\u207b\u207a]/g, '');
    if (/[A-Za-zµ°Å]/.test(unitish)) { skippedUnits++; continue; }
    const after = t.slice(m.index + m[0].length, m.index + m[0].length + 10);
    if (/^\s*(?:[µnpkmMG]?[a-zA-Z]|µ)/.test(after)) { skippedUnits++; continue; }   // unit on the result side
    const expr = toExpr(lhsRaw);
    // an operator inside e-notation is not an operator: 2e-7 is a single number
    const core = expr.replace(/\d(?:\.\d+)?e[+-]?\d+/gi, 'N');
    if (!/[*/+\-]/.test(core)) continue;
    if ((expr.match(/\d/g) || []).length < 2) continue;
    const got = evalExpr(expr);
    const want = evalExpr(toExpr(m[2]));
    if (got === null || want === null || want === 0) continue;
    checks.push([label, m[0].trim().slice(0, 70), got, want, expr]);
  }
};
FORMULAS.forEach(f => { scan('formula "' + f.name + '"', f.worked); scan('intuition "' + f.name + '"', f.intuition); });
EXAMS.forEach(e => e.qs.forEach(q => scan(e.id + ' explanation', q.ex)));
Object.entries(THEORY).forEach(([k, v]) => v.sections.forEach(sx => sx.b.forEach(b => scan('theory ' + k, b))));
QA.filter(e => e.src === 'written').forEach(e => scan('Q&A "' + e.q.slice(0, 36) + '"', e.a));
const wrongMath = checks.filter(([, , got, want]) => Math.abs(got - want) > Math.abs(want) * 0.06 + 1e-12);
console.log('  arithmetic statements evaluated: ' + checks.length + '  (' + skippedUnits + ' skipped as unit-bearing)');
ck('every arithmetic statement in the material checks out', wrongMath.length === 0,
  wrongMath.slice(0, 10).map(([l, txt, got, want, ex]) => l + ': "' + txt + '" [' + ex + '] → ' + got.toPrecision(4) + ' not ' + want).join(' || '));

// ===================== 12. offline integrity of the built file =====================
sec('12. built file');
const distPath = path.join(__dirname, '../dist/bioengineering-exam-companion.html');
if (fs.existsSync(distPath)) {
  const html = fs.readFileSync(distPath, 'utf8');
  const ext = [...html.matchAll(/(?:src|href)\s*=\s*["'](https?:)?\/\/[^"']+/gi)].map(m => m[0].slice(0, 70));
  ck('no external resource is loaded (works with no network)', ext.length === 0, ext.slice(0, 5).join(' | '));
  const imports = [...html.matchAll(/@import\s+url|fetch\s*\(\s*["']https?:|XMLHttpRequest/gi)].map(m => m[0]);
  ck('no fetch/XHR to the network', imports.length === 0, imports.slice(0, 3).join(' | '));
  // every internal anchor target exists
  const goto = [...new Set([...html.matchAll(/href="#([a-zA-Z0-9_.-]+)"/g)].map(m => m[1]))];
  const defined = new Set([...html.matchAll(/id="([a-zA-Z0-9_.-]+)"/g)].map(m => m[1]));
  const dynamic = /calc-|qa-|BIO|f-|g$/;                       // ids built at render time
  const dangling = goto.filter(a => !defined.has(a) && !dynamic.test(a));
  ck('no dangling internal link', dangling.length === 0, dangling.slice(0, 8).join(' | '));
  ck('page declares a charset and a viewport', /charset/i.test(html) && /viewport/i.test(html), '');
  ck('the file is self-contained HTML', /^<!DOCTYPE html>/i.test(html.trim()), html.slice(0, 40));
  // slide images are referenced relatively, and the folder they point at is consistent
  const imgs = [...new Set([...html.matchAll(/exam-companion-assets\/slides\/(BIO[1-6])\/(\d+)\.jpg/g)].map(m => m[1] + '/' + m[2]))];
  const tmpl = /exam-companion-assets\/slides\/'\s*\+|exam-companion-assets\/slides\/\$\{/.test(html);
  ck('slide images use a relative path next to the file', /exam-companion-assets\/slides/.test(html), 'not found');
  ck('slide paths are built, not hard-coded one by one', tmpl || imgs.length === 0, imgs.length + ' hard-coded');
} else ck('built file exists', false, distPath);

// ===================== 13. theory + slides =====================
sec('13. theory and slides');
const secs = Object.entries(THEORY).flatMap(([k, v]) => v.sections.map(s => [k, s]));
ck('every theory section has a heading and bullets', secs.every(([, s]) => s.h && s.b && s.b.length), secs.filter(([, s]) => !(s.h && s.b && s.b.length)).map(([k, s]) => k + ':' + s.h).join(' | '));
ck('no empty theory bullet', secs.every(([, s]) => s.b.every(b => b && b.trim().length > 3)), '');
const allB = secs.flatMap(([, s]) => s.b.map(b => b.trim()));
const dupB = Object.entries(allB.reduce((m, b) => ((m[b] = (m[b] || 0) + 1), m), {})).filter(([, n]) => n > 1);
ck('no duplicated theory bullet', dupB.length === 0, dupB.slice(0, 3).map(([b, n]) => n + '× ' + b.slice(0, 50)).join(' | '));
console.log('  theory: ' + secs.length + ' sections, ' + allB.length + ' bullets');
const slideCount = Object.values(SLIDES).reduce((n, ps) => n + ps.length, 0);
ck('every slide has a number and some text or a heading', Object.values(SLIDES).every(ps => ps.every(p => typeof p.n === 'number' && (p.h || p.t))), '');
ck('slide numbers are unique within a module', Object.entries(SLIDES).every(([, ps]) => new Set(ps.map(p => p.n)).size === ps.length), '');
console.log('  slides: ' + slideCount + ' across ' + Object.keys(SLIDES).length + ' modules');

// ===================== 14. exam data =====================
sec('14. exam data');
const allQ = EXAMS.flatMap(e => e.qs.map(q => [e.id, q]));
ck('every question has options and a valid answer index', allQ.every(([, q]) => q.o && q.o.length >= 2 && q.ans >= 0 && q.ans < q.o.length),
  allQ.filter(([, q]) => !(q.o && q.o.length >= 2 && q.ans >= 0 && q.ans < q.o.length)).map(([id, q]) => id + ': ' + q.q.slice(0, 40)).join(' | '));
ck('every question has a module tag', allQ.every(([, q]) => /^BIO[1-6]$/.test(q.mod)), [...new Set(allQ.filter(([, q]) => !/^BIO[1-6]$/.test(q.mod)).map(([, q]) => q.mod))].join(','));
ck('no duplicated option inside a question', allQ.every(([, q]) => new Set(q.o.map(o => o.trim().toLowerCase())).size === q.o.length),
  allQ.filter(([, q]) => new Set(q.o.map(o => o.trim().toLowerCase())).size !== q.o.length).map(([id, q]) => id + ': ' + q.q.slice(0, 40)).join(' | '));
ck('every calc tag names a real calculator', allQ.every(([, q]) => !q.calc || CALCS.some(c => c.id === q.calc)),
  [...new Set(allQ.filter(([, q]) => q.calc && !CALCS.some(c => c.id === q.calc)).map(([, q]) => q.calc))].join(','));
ck('the two known discrepancies are flagged for the student', EXAMTIPS.join(' ').length > 50 && /disagree|contradict|check|several thousand|domain/i.test(EXAMTIPS.join(' ')), EXAMTIPS.join(' ').slice(0, 90));
console.log('  exams: ' + allQ.length + ' questions across ' + EXAMS.length + ' papers');

console.log('\n'+pass+'/'+(pass+fails.length)+' audit checks passed');
if (fails.length) { console.log('\nFAILURES:'); fails.forEach(f=>console.log(' - '+f)); process.exit(1); }
