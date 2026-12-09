// The claim table must never label a statement wrongly. Everything else is secondary.
const fs=require('fs'), path=require('path');
const CLAIMS=require('../src/claims.js');
const EXAMS=require('../src/exams.js');
const UI=fs.readFileSync(path.join(__dirname,'../src/ui.js'),'utf8');
const section=UI.slice(UI.indexOf('// ===== true/false claim tables ====='), UI.indexOf('\nfunction runAssistant() {'));
const F=eval('(function(CLAIMS){' + section + '\n; return { claimTokens, sameWord, claimSimilarity, polaritySignature, findClaimTopics, labelOption };})')(CLAIMS);

let pass=0, fails=[];
const ck=(n,ok,info)=>{ ok?pass++:fails.push(n+' :: '+String(info).slice(0,300)); };
const sec=n=>console.log('\n### '+n);

// ---------- 1. table integrity ----------
sec('1. table integrity');
ck('every topic has a module, aliases and both columns',
  CLAIMS.every(c=>/^BIO[1-6]$/.test(c.mod) && c.topic && c.aliases.length && c.t.length>=3 && c.f.length>=3),
  CLAIMS.filter(c=>!(/^BIO[1-6]$/.test(c.mod)&&c.topic&&c.aliases.length&&c.t.length>=3&&c.f.length>=3)).map(c=>c.topic).join(' | '));
ck('every false claim carries a reason', CLAIMS.every(c=>c.f.every(x=>x[1]&&x[1].length>20)),
  CLAIMS.flatMap(c=>c.f.filter(x=>!x[1]||x[1].length<=20).map(x=>c.topic+': '+x[0])).join(' | '));
const allClaims=CLAIMS.flatMap(c=>c.t.map(x=>[c.topic,x[0],'true']).concat(c.f.map(x=>[c.topic,x[0],'false'])));
const byText={};
allClaims.forEach(([tp,txt,v])=>{ const k=txt.toLowerCase().replace(/\W+/g,' ').trim(); (byText[k]=byText[k]||[]).push(tp+'/'+v); });
const contradictions=Object.entries(byText).filter(([,v])=>new Set(v.map(x=>x.split('/')[1])).size>1);
ck('no statement is listed as both true and false', contradictions.length===0,
  contradictions.slice(0,3).map(([k,v])=>k.slice(0,50)+' → '+v.join(', ')).join(' | '));
const dups=Object.entries(byText).filter(([,v])=>v.length>1);
ck('no duplicated statement within the table', dups.length===0, dups.slice(0,4).map(([k,v])=>v.length+'× '+k.slice(0,46)).join(' | '));
ck('topic names are unique', new Set(CLAIMS.map(c=>c.topic)).size===CLAIMS.length, '');
console.log('  '+CLAIMS.length+' topics · '+allClaims.filter(c=>c[2]==='true').length+' true · '+allClaims.filter(c=>c[2]==='false').length+' false');

// ---------- 2. self-consistency: a stored claim must get its own verdict ----------
sec('2. self-consistency');
let selfWrong=[], selfUnsure=0, selfRight=0;
for (const c of CLAIMS) {
  for (const [txt,,] of c.t) {
    const l=F.labelOption(txt,[c]);
    if (!l || l.unsure) selfUnsure++; else if (l.verdict==='true') selfRight++; else selfWrong.push('TRUE claim labelled false: '+c.topic+' — '+txt.slice(0,60));
  }
  for (const [txt] of c.f) {
    const l=F.labelOption(txt,[c]);
    if (!l || l.unsure) selfUnsure++; else if (l.verdict==='false') selfRight++; else selfWrong.push('FALSE claim labelled true: '+c.topic+' — '+txt.slice(0,60));
  }
}
console.log('  fed its own statements back: '+selfRight+' correct, '+selfUnsure+' declined, '+selfWrong.length+' wrong');
ck('a stored statement is never given the opposite verdict', selfWrong.length===0, selfWrong.slice(0,5).join(' | '));
ck('at least 90 % of stored statements are recognised', selfRight/(selfRight+selfUnsure)>=0.9, (100*selfRight/(selfRight+selfUnsure)).toFixed(1)+'%');

// ---------- 3. ZERO WRONG LABELS on the real past-exam options ----------
sec('3. past-exam options (the test that matters)');
const negRx=/\b(INCORRECT|NOT|EXCEPT|FALSE|wrong|least)\b/;
let right=0, unsure=0, wrong=[], noTopic=0, qSeen=0;
for (const e of EXAMS) for (const q of e.qs) {
  if (q.o.length<2) continue;
  // only genuine true/false questions: on "which is the key idea of X" the unmarked options can
  // perfectly well be true statements as well, so the paper's key says nothing about them
  const negated=negRx.test(q.q);
  const isTF = /\b(true|correct|incorrect|false|wrong|not true)\b/i.test(q.q) && /\b(which|what|statement|following)\b/i.test(q.q);
  if (!isTF) continue;
  const topics=F.findClaimTopics(q.q, q.o);
  if (!topics.length) { noTopic++; continue; }
  qSeen++;
  q.o.forEach((o,i)=>{
    const truth = negated ? (i!==q.ans) : (i===q.ans);     // negated: the marked answer is the false one
    const l=F.labelOption(o, topics);
    if (!l || l.unsure) { unsure++; return; }
    const said = l.verdict==='true';
    if (said===truth) right++;
    else wrong.push(`${e.id} "${q.q.slice(0,42)}" option ${'abcd'[i]}: said ${l.verdict.toUpperCase()}, paper says ${truth?'TRUE':'FALSE'} — matched "${l.claim.slice(0,50)}"`);
  });
}
console.log('  questions with a matching topic: '+qSeen+' (no topic for '+noTopic+')');
console.log('  option verdicts: '+right+' correct, '+unsure+' declined, '+wrong.length+' WRONG');
ck('never labels a past-exam option wrongly', wrong.length===0, wrong.slice(0,6).join(' || '));
ck('calls at least half of the options it is shown', right/(right+unsure)>=0.5, (100*right/(right+unsure)).toFixed(0)+'% called, '+right+' of '+(right+unsure));

// ---------- 4. paraphrases must not produce wrong labels ----------
sec('4. paraphrased options');
const tweak=t=>[
  t.replace(/^The /,'A ').replace(/\.$/,''),
  t.toLowerCase(),
  t.replace(/\bis\b/,'remains').replace(/\.$/,''),
  'It is known that '+t.charAt(0).toLowerCase()+t.slice(1),
];
let pRight=0,pUnsure=0,pWrong=[];
for (const c of CLAIMS) {
  for (const [txt] of c.t) for (const v of tweak(txt)) {
    const l=F.labelOption(v,[c]); if(!l||l.unsure){pUnsure++;continue;}
    l.verdict==='true'?pRight++:pWrong.push('paraphrased TRUE → false: '+v.slice(0,54));
  }
  for (const [txt] of c.f) for (const v of tweak(txt)) {
    const l=F.labelOption(v,[c]); if(!l||l.unsure){pUnsure++;continue;}
    l.verdict==='false'?pRight++:pWrong.push('paraphrased FALSE → true: '+v.slice(0,54));
  }
}
console.log('  paraphrases: '+pRight+' correct, '+pUnsure+' declined, '+pWrong.length+' wrong');
ck('paraphrasing never flips a verdict', pWrong.length===0, pWrong.slice(0,5).join(' | '));

// ---------- 5. negating a statement must never keep its verdict ----------
sec('5. negation');
let negWrong=[];
for (const c of CLAIMS.slice(0,20)) {
  for (const [txt] of c.t.slice(0,4)) {
    if (/\b(not|no|never|cannot|non|without)\b/i.test(txt)) continue;      // already negative: negating again is nonsense
    const negated = txt.replace(/\bis\b/,'is not').replace(/\bcan\b/,'cannot').replace(/\bare\b/,'are not');
    if (negated===txt) continue;
    const l=F.labelOption(negated,[c]);
    if (l && !l.unsure && l.verdict==='true') negWrong.push('negated TRUE still labelled true: '+negated.slice(0,58));
  }
}
ck('a negated true statement is never still called true', negWrong.length===0, negWrong.slice(0,4).join(' | '));

// ---------- 6. topic detection ----------
sec('6. topic detection');
let found=0, missed=[];
for (const c of CLAIMS) {
  const q='Which of the following statements about '+c.topic.toLowerCase()+' is correct?';
  const opts=[c.t[0][0], c.f[0][0], c.t[1] ? c.t[1][0] : c.t[0][0]];
  const got=F.findClaimTopics(q,opts);
  if (got.some(x=>x.topic===c.topic)) found++; else missed.push(c.topic);
}
console.log('  '+found+'/'+CLAIMS.length+' topics found from a question naming them');
ck('every topic is reachable by name', missed.length===0, missed.join(' | '));
ck('an unrelated question matches no topic', F.findClaimTopics('What is the capital of Denmark?',['Copenhagen','Aarhus']).length===0,
  JSON.stringify(F.findClaimTopics('What is the capital of Denmark?',['Copenhagen','Aarhus']).map(c=>c.topic)));

console.log('\n'+pass+'/'+(pass+fails.length)+' claim-table checks passed');
if(fails.length){ console.log('\nFAILURES:'); fails.forEach(f=>console.log(' - '+f)); process.exit(1); }
