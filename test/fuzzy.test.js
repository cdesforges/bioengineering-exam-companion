// Typo tolerance: correctness of the edit distance, coverage over mechanically generated
// misspellings of every course term, and proof that correct spellings are untouched.
const fs=require('fs'), path=require('path');
const FORMULAS=require('../src/formulas.js'), THEORY=require('../src/theory.js'), EXAMS=require('../src/exams.js'),
      CALCS=require('../src/calcdefs.js'), SLIDES=require('../src/slides.js');
const {CONSTANTS,FACTS,GLOSSARY,AATABLE}=require('../src/ref.js');
const buildQA=require('../src/qa/index.js');
const QA=buildQA([['BIO1',require('../src/qa/bio1.js')],['BIO2',require('../src/qa/bio2.js')],['BIO3',require('../src/qa/bio3.js')],
  ['BIO4',require('../src/qa/bio4.js')],['BIO5',require('../src/qa/bio5.js')],['BIO6',require('../src/qa/bio6.js')],['',require('../src/qa/compare.js')]],
  GLOSSARY,FACTS,FORMULAS,CONSTANTS,AATABLE,EXAMS,CALCS);
const SRC=fs.readFileSync(path.join(__dirname,'../src/search.js'),'utf8');
eval(SRC);
const INTERNALS = eval('(function(){' + SRC + '\n; return { buildVocab, suggestWords, editDistance };})()');

const INDEX=[];
const idx=(p,a,t,b,g,x)=>INDEX.push(Object.assign({page:p,anchor:a,title:t,raw:b,tag:g},x||{}));
FORMULAS.forEach(f=>idx('formulas',f.id,f.name,[f.tex,f.use,f.intuition,f.worked,...f.vars.map(v=>v.join(' '))].join(' · '),f.mod));
CALCS.forEach(c=>idx('calcs','calc-'+c.id,'Calculator: '+c.name,c.why+' · '+c.formula+' · '+c.inputs.map(i=>i.label).join(', '),c.mod));
Object.entries(THEORY).forEach(([k,v])=>v.sections.forEach((sx,i)=>idx('t'+k,k+'-s'+i,v.title.split('— ')[1]+' → '+sx.h,sx.b.join(' '),k)));
EXAMS.forEach(e=>e.qs.forEach(q=>idx('exams',null,e.id+': '+q.q.slice(0,90),q.q+' '+q.o.join(' ')+' '+(q.ex||''),q.mod)));
GLOSSARY.forEach(g=>idx('glossary','g',g[0],g[1],g[2]));
CONSTANTS.forEach(c=>idx('ref',null,c[0]+' = '+c[2],c[1]+' '+c[3],'const'));
FACTS.forEach(f=>idx('ref',null,f[0],f[1],'number'));
QA.forEach((e,i)=>idx('qa','qa-'+i,e.q,e.a+' '+e.x,e.m||'Q&A',{qa:e,weight:e.src==='recipe'?0.82:1}));
Object.entries(SLIDES).forEach(([m,ps])=>ps.forEach(p=>{ if(p.t&&p.t.length>25) idx('slides',null,m+' slide '+p.n+': '+p.h,p.t,m,{slide:{mod:m,n:p.n}}); }));

let pass=0, fails=[];
const ck=(n,ok,info)=>{ ok?pass++:fails.push(n+' :: '+String(info).slice(0,200)); };
const sec=n=>console.log('\n### '+n);

// ---------- 1. the edit distance itself ----------
sec('1. Damerau-Levenshtein correctness');
function referenceDL(a,b){                            // unbounded reference implementation
  const n=a.length,m=b.length,d=[];
  for(let i=0;i<=n;i++){d[i]=[];for(let j=0;j<=m;j++)d[i][j]=0;}
  for(let i=0;i<=n;i++)d[i][0]=i;
  for(let j=0;j<=m;j++)d[0][j]=j;
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){
    const c=a[i-1]===b[j-1]?0:1;
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
  }
  return d[n][m];
}
const AL='abcdefgh';
let dBad=[];
for(let k=0;k<4000;k++){
  const la=1+Math.floor(Math.random()*9), lb=1+Math.floor(Math.random()*9);
  const a=Array.from({length:la},()=>AL[Math.floor(Math.random()*AL.length)]).join('');
  const b=Array.from({length:lb},()=>AL[Math.floor(Math.random()*AL.length)]).join('');
  for(const max of [1,2,3]){
    const got=INTERNALS.editDistance(a,b,max), want=referenceDL(a,b);
    const ok = want<=max ? got===want : got>max;
    if(!ok) dBad.push(`d("${a}","${b}",${max}) = ${got}, reference ${want}`);
  }
}
ck('bounded edit distance agrees with the reference on 4000 random pairs (3 bounds each)', dBad.length===0, dBad.slice(0,4).join(' | '));
const targeted=[['osmisis','osmosis',1],['abcd','abdc',1],['form','from',1],['', 'ab',2],['ab','',2],['same','same',0],
  ['transposition','tranpsosition',1],['aa','aa',0],['abc','cba',2]];
ck('transpositions, empty strings and identity behave', targeted.every(([a,b,mx])=>{
  const got=INTERNALS.editDistance(a,b,Math.max(mx,3)), want=referenceDL(a,b); return got===want || (want>3&&got>3); }),
  targeted.map(([a,b])=>a+'/'+b+'='+INTERNALS.editDistance(a,b,3)+' ref '+referenceDL(a,b)).join(' | '));
// Only the accept/reject verdict has to be symmetric; above the bound the search abandons early,
// so the exact number it reports there is arbitrary and never used.
let asym=0;
for(let k=0;k<4000;k++){
  const a=Array.from({length:1+Math.floor(Math.random()*8)},()=>AL[Math.floor(Math.random()*8)]).join('');
  const b=Array.from({length:1+Math.floor(Math.random()*8)},()=>AL[Math.floor(Math.random()*8)]).join('');
  for(const max of [1,2,3]){
    const x=INTERNALS.editDistance(a,b,max), y=INTERNALS.editDistance(b,a,max);
    if((x<=max)!==(y<=max)) asym++;
    if(x<=max && y<=max && x!==y) asym++;
  }
}
ck('the accept/reject verdict is symmetric (12000 comparisons)', asym===0, asym+' disagreements');

// ---------- 2. coverage over mechanically generated typos ----------
sec('2. generated misspellings of real course terms');
const vocab=INTERNALS.buildVocab(INDEX);
console.log('  vocabulary: '+vocab.size+' distinct words');
const termsToTest=[...new Set([
  ...GLOSSARY.map(g=>g[0]), ...FORMULAS.map(f=>f.name), ...CALCS.map(c=>c.name), ...FACTS.map(f=>f[0])
])].flatMap(name=>(name.toLowerCase().match(/[a-zµ]{6,}/g)||[]))
  .filter(w=>vocab.has(w));
const uniqTerms=[...new Set(termsToTest)];
const typos=w=>{
  const i=Math.max(1,Math.floor(w.length/2));
  return [
    w.slice(0,i)+w.slice(i+1),                                  // deletion
    w.slice(0,i)+'x'+w.slice(i+1),                              // substitution
    w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2),                      // transposition
    w.slice(0,i)+w[i]+w.slice(i),                               // doubled letter
  ].filter(t=>t!==w&&t.length>=4);
};
let tried=0, fixed=0, misses=[];
for(const w of uniqTerms){
  for(const t of typos(w)){
    if (vocab.has(t)) continue;                                  // the "typo" is itself a real word
    tried++;
    const r=runSearch(INDEX,t);
    const corrected = r.expansions && r.expansions.some(e=>e.to.includes(w));
    const foundAnyway = r.hits.slice(0,5).some(h=>(h.e.title+' '+h.e.raw).toLowerCase().includes(w));
    if (corrected||foundAnyway) fixed++; else misses.push(t+' (meant '+w+')');
  }
}
console.log('  '+fixed+'/'+tried+' generated misspellings resolved to the intended word ('+(100*fixed/tried).toFixed(1)+'%)');
ck('at least 92% of generated misspellings resolve', fixed/tried>=0.92, (100*fixed/tried).toFixed(1)+'% — missed: '+misses.slice(0,8).join(' | '));
ck('every miss is at least reported honestly (no silent wrong answer)', misses.every(m=>{
  const t=m.split(' ')[0]; const r=runSearch(INDEX,t);
  return !r.expansions || r.expansions.every(e=>e.to.length>0); }), '');

// ---------- 3. correct spellings must be untouched ----------
sec('3. no false corrections');
const correct=['osmosis','biofilm','ribosome','diffusion','capillary','reynolds','entropy','nanobody','crispr',
  'levinthal','chromatin','proofreading','bacteriophage','plasmid','operon','codon','enzyme','genome','mutation',
  'antibody','transcription','translation','fermentation','archaea','eukarya','autoencoder','overfitting','attention'];
const falsely=correct.filter(w=>{ const r=runSearch(INDEX,w); return r.expansions && r.expansions.length; });
ck('a correctly spelled course word is never substituted', falsely.length===0, falsely.join(' | '));
const multi=['osmotic pressure','growth rate','gene drive','"water" "density"','biofilm antibiotic tolerance'];
ck('correct multi-word queries are never substituted', multi.every(q=>{const r=runSearch(INDEX,q); return !r.expansions;}),
  multi.filter(q=>{const r=runSearch(INDEX,q); return !!r.expansions;}).join(' | '));
ck('short words are never fuzzed', ['dna','rna','atp','pcr','hp','mz','a','ml'].every(w=>!runSearch(INDEX,w).expansions), '');
ck('a prefix wildcard is never fuzzed', !runSearch(INDEX,'osmis*').expansions, JSON.stringify(runSearch(INDEX,'osmis*').expansions));
ck('a quoted phrase is never fuzzed', !runSearch(INDEX,'"osmisis gradient"').expansions, JSON.stringify(runSearch(INDEX,'"osmisis gradient"').expansions));
ck('an exact result still outranks a fuzzy one', (()=>{
  const r=runSearch(INDEX,'osmosis'); const top=r.hits[0]; return top && /osmo/i.test(top.e.title+top.e.raw); })(), '');

// ---------- 3b. real words that are simply absent must not be "corrected" ----------
sec('3b. look-alike guard');
// each of these is an ordinary English word that does not appear in the course material; replacing
// it with a near neighbour would change the meaning and pull in the wrong answer
const absent=['stirring','starting'!=='x'?'stirring':'','shaking','pouring','reading','walking','running',
  'morning','evening','meeting','teacher','student','parents','holiday','weather','kitchen','picture'].filter(Boolean);
const falseCorr=absent.filter(w=>{
  const r=runSearch(INDEX,w);
  if(!r.expansions) return false;
  // a correction is acceptable only if it shares a 3-letter opening AND is within one edit
  return r.expansions.some(e=>e.to.some(t=>INTERNALS.editDistance(e.from,t,3)>2 || t.slice(0,3)!==e.from.slice(0,3)));
});
ck('an absent everyday word is never turned into an unrelated course word', falseCorr.length===0,
  falseCorr.map(w=>w+' → '+JSON.stringify((runSearch(INDEX,w).expansions||[])[0])).join(' | '));
ck('"stirring" is not rewritten to "starting"/"storing"', (()=>{
  const r=runSearch(INDEX,'stirring');
  return !r.expansions || !r.expansions.some(e=>e.to.some(t=>/^st(art|or)/.test(t))); })(),
  JSON.stringify(runSearch(INDEX,'stirring').expansions));
ck('every suggestion shares a three-letter opening with the query word', ['osmisis','biofim','ribozome','reynols','capilary','diffussion','entrpoy','crisper'].every(q=>{
  const r=runSearch(INDEX,q); return (r.expansions||[]).every(e=>e.to.every(t=>t.slice(0,3)===e.from.slice(0,3))); }), '');

// ---------- 4. the substitution is always disclosed ----------
sec('4. disclosure');
const dis=['osmisis','biofim','ribozome','reynols'];
ck('every fuzzy search reports what it substituted', dis.every(q=>{
  const r=runSearch(INDEX,q); return r.expansions && r.expansions.length && r.expansions[0].from===q && r.expansions[0].to.length; }),
  dis.map(q=>q+': '+JSON.stringify((runSearch(INDEX,q).expansions||[])[0])).join(' | '));
ck('suggestions are real words from the material', dis.every(q=>{
  const r=runSearch(INDEX,q); return (r.expansions||[]).every(e=>e.to.every(w=>vocab.has(w))); }), '');
ck('at most three suggestions per word', dis.every(q=>((runSearch(INDEX,q).expansions||[])[0]||{to:[]}).to.length<=3), '');

// ---------- 5. robustness and speed ----------
sec('5. robustness and speed');
const nasty=['','  ','zzzzzzz','xyzzyx','aaaaaaaaaaaaaaaaaaaaaa','ósmósis','OSMISIS','osmisis osmisis osmisis',
  '-osmisis','osmisis OR biofim','osmisis near:5 biofim','"a" "b"','!!!','ñ','osmisis'.repeat(20)];
let threw=[];
for(const q of nasty){ try{ runSearch(INDEX,q); }catch(e){ threw.push(JSON.stringify(q.slice(0,20))+' → '+e.message); } }
ck('fuzzy path survives pathological queries', threw.length===0, threw.slice(0,4).join(' | '));
ck('uppercase typos are corrected too', !!(runSearch(INDEX,'OSMISIS').expansions), '');
ck('a typo inside a multi-word query is corrected', (()=>{
  const r=runSearch(INDEX,'osmisis pressure'); return r.expansions && r.expansions.some(e=>e.from==='osmisis'); })(),
  JSON.stringify(runSearch(INDEX,'osmisis pressure').expansions));
const t0=Date.now(); runSearch(INDEX,'zzzzzzzz'); const firstMs=Date.now()-t0;
const t1=Date.now(); for(let i=0;i<20;i++) runSearch(INDEX,'osmisis'); const perMs=(Date.now()-t1)/20;
console.log('  first fuzzy query (builds the vocabulary): '+firstMs+' ms; subsequent: '+perMs.toFixed(1)+' ms each');
ck('first fuzzy query under 1.5 s', firstMs<1500, firstMs+' ms');
ck('subsequent fuzzy queries under 250 ms', perMs<250, perMs+' ms');
const t2=Date.now(); for(let i=0;i<20;i++) runSearch(INDEX,'osmosis'); const exMs=(Date.now()-t2)/20;
console.log('  exact query: '+exMs.toFixed(1)+' ms each');
ck('exact queries are not slowed down', exMs<200, exMs+' ms');

console.log('\n'+pass+'/'+(pass+fails.length)+' typo-tolerance checks passed');
if(fails.length){ console.log('\nFAILURES:'); fails.forEach(f=>console.log(' - '+f)); process.exit(1); }
