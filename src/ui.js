// ===== helpers exposed to calculators =====
const C = CALC_FNS;
C.fmt = (x, unit) => {
  if (x === null || x === undefined || !isFinite(x)) return '—';
  if (x === 0) return '0 ' + (unit || '');
  const a = Math.abs(x);
  let s = (a >= 1e5 || a < 1e-3) ? x.toExponential(4).replace('e', ' × 10^').replace('^+', '^') : x.toPrecision(5).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
  return s + (unit ? ' ' + unit : '');
};
C.time = s => {
  if (s === null || s === undefined || !isFinite(s) || s < 0) return '—';
  if (s < 1e-6) return (s * 1e9).toPrecision(3) + ' ns';
  if (s < 1e-3) return (s * 1e6).toPrecision(3) + ' µs';
  if (s < 1) return (s * 1e3).toPrecision(3) + ' ms';
  if (s < 90) return s.toPrecision(3) + ' s';
  if (s < 5400) return (s / 60).toPrecision(3) + ' min';
  if (s < 1.7e5) return (s / 3600).toPrecision(3) + ' h';
  if (s < 3e7) return (s / 86400).toPrecision(3) + ' days';
  return (s / 3.156e7).toPrecision(3) + ' years';
};
// a value that came out undefined for the given inputs is shown as a dash, never as NaN/Infinity
const BADNUM = /(^|[^A-Za-z])(NaN|-?Infinity|undefined)([^A-Za-z]|$)/;
const cell = v => { const t = String(v); return BADNUM.test(t) ? '—' : t; };
const hasBad = rows => (rows || []).some(r => BADNUM.test(String(r[1])));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const modClass = m => 'm' + (String(m).match(/\d/) ? String(m).match(/\d/)[0] : '1');
const fmtDef = d => (typeof d === 'number' && d !== 0 && (Math.abs(d) < 1e-3 || Math.abs(d) >= 1e5)) ? d.toExponential() : d;
const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };

// ===== page registry =====
const PAGES = [];
function page(id, label, render, after) { PAGES.push({ id, label, render, after }); }

// ---------- Home ----------
page('home', 'Start here', () => {
  const nq = EXAMS.reduce((a, e) => a + e.qs.length, 0);
  return `<h1>27020 Interdisciplinary Bioengineering — exam companion</h1>
  <p class="lead">Everything from the six modules in one searchable page: ${FORMULAS.length} formulas with every variable explained, ${CALCS.length} tested calculators, ${nq} past-exam questions with worked explanations, ${GLOSSARY.length} glossary terms and the key numbers. Works offline, no internet needed.</p>
  <div class="note"><b>In the exam:</b> press <kbd>/</kbd> (or click the search box) and type what you remember — several words at once. Results where your words sit <i>close together</i> rank first, and each hit shows the matching sentence with the words highlighted. Hit Enter to open the top one.</div>
  ${searchHelpHtml()}
  <h2>How to use it in the 4 hours</h2>
  <div class="grid g2">
  <div class="card"><div class="lbl">A numerical question</div><p><b>Calculators</b> tab → pick the one named after the quantity. Every input says what unit it wants. Each calculator was checked against the official solution of the exercise or past exam it came from.</p></div>
  <div class="card"><div class="lbl">A formula question</div><p><b>Formulas</b> tab → each card gives the formula, every variable with its unit and what it physically means, when to use it, the intuition, and a worked number.</p></div>
  <div class="card"><div class="lbl">A concept question</div><p><b>Theory</b> tab (per module) or the <b>Glossary</b>. The theory notes are the lecture slides plus the lecturer's own speaker notes, condensed.</p></div>
  <div class="card"><div class="lbl">Practice</div><p><b>Past exams</b> tab: all questions from E25, F26, Jan 2025, the practice set and the BIO6 example questions, with the correct answer and a full explanation of why.</p></div>
  </div>
  <h2>Exam format and tactics</h2>
  <table><tbody>${EXAMTIPS.map(([a, b]) => `<tr><td style="width:22%"><b>${a}</b></td><td>${b}</td></tr>`).join('')}</tbody></table>
  <h2>The six modules</h2>
  <div class="grid g2">${Object.entries(THEORY).map(([k, v]) => `<div class="card tight"><span class="pill ${modClass(k)}">${k}</span> <b>${v.title.split('— ')[1]}</b><div style="color:var(--fg2);font-size:13.5px;margin-top:5px">${v.lecturer}</div></div>`).join('')}</div>`;
});

// ---------- Formulas ----------
page('formulas', 'Formulas', () => {
  const mods = [...new Set(FORMULAS.map(f => f.mod))];
  let h = `<h1>Formula reference</h1><p class="lead">Every formula with the meaning, unit and intuition of each variable. Scroll, or search above.</p>
  <div class="toc">${FORMULAS.map(f => `<a href="#${f.id}">${f.name}</a>`).join('')}</div>`;
  for (const m of mods) {
    h += `<h2><span class="pill ${modClass(m)}">${m}</span></h2>`;
    for (const f of FORMULAS.filter(x => x.mod === m)) {
      h += `<div class="card" id="${f.id}">
      <h3>${esc(f.name)}</h3>
      <div class="tex">${esc(f.tex)}</div>
      <table><thead><tr><th>Symbol</th><th>Quantity</th><th>Unit</th><th>What it means</th></tr></thead><tbody>
      ${f.vars.map(v => `<tr><td class="sym">${esc(v[0])}</td><td>${esc(v[1])}</td><td class="unit">${esc(v[2])}</td><td>${esc(v[3])}</td></tr>`).join('')}
      </tbody></table>
      <div class="note"><b>When to use it:</b> ${esc(f.use)}</div>
      <div class="note int"><b>Intuition:</b> ${esc(f.intuition)}</div>
      <div><span class="lbl">Worked number</span><div style="font-size:14px;color:var(--fg2)">${esc(f.worked)}</div></div>
      </div>`;
    }
  }
  return h;
});

// ---------- Calculators ----------
page('calcs', 'Calculators', () => {
  let h = `<h1>Calculators</h1><p class="lead">All inputs are plain numbers — use <code>5e-6</code> notation for powers of ten. Each calculator states which exam or exercise question it solves.</p>
  <div class="toc">${CALCS.map(c => `<a href="#calc-${c.id}">${c.name}</a>`).join('')}</div>`;
  for (const c of CALCS) {
    h += `<div class="card" id="calc-${c.id}">
      <h3><span class="pill ${modClass(c.mod)}">${c.mod}</span> ${esc(c.name)}</h3>
      <div style="color:var(--fg2);font-size:13.5px">${esc(c.why)}</div>
      <div class="tex">${esc(c.formula)}</div>
      <div class="inputs">${c.inputs.map(i => `<div class="field"><label for="${c.id}-${i.k}">${esc(i.label)} ${i.unit && i.unit !== 'text' ? `<span class="unit">[${esc(i.unit)}]</span>` : ''}</label>
        <input id="${c.id}-${i.k}" data-calc="${c.id}" data-key="${i.k}" type="${i.type === 'text' ? 'text' : 'text'}" inputmode="${i.type === 'text' ? 'text' : 'decimal'}" value="${esc(fmtDef(i.def))}">
        ${i.hint ? `<div class="hint">${esc(i.hint)}</div>` : ''}</div>`).join('')}</div>
      <button class="go" data-run="${c.id}">Calculate</button>
      <div class="out hidden" id="out-${c.id}"></div>
    </div>`;
  }
  return h;
});

function runCalc(id) {
  const def = CALCS.find(c => c.id === id); if (!def) return;
  const v = {};
  for (const i of def.inputs) {
    const node = document.getElementById(id + '-' + i.k);
    const raw = node ? node.value.trim() : String(i.def);
    v[i.k] = (i.type === 'text') ? raw : (raw === '' ? 0 : Number(raw));
    if (i.type !== 'text' && Number.isNaN(v[i.k])) v[i.k] = 0;
  }
  let res;
  try { res = def.run(v, C); } catch (e) { res = { rows: [['Error', String(e.message || e)]], note: 'Check your inputs.' }; }
  const out = document.getElementById('out-' + id);
  out.classList.remove('hidden');
  out.innerHTML = `<table><tbody>${res.rows.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(cell(r[1]))}</td></tr>`).join('')}</tbody></table>`
    + (hasBad(res.rows) ? '<div class="note warn" style="margin:4px 0 10px">A dash means that value is undefined for these inputs — usually a zero or a negative where a positive number is required.</div>' : '')
    + (res.note ? `<div class="note int" style="margin:4px 0 10px">${esc(res.note)}</div>` : '');
}

// ---------- Theory ----------
for (const [k, v] of Object.entries(THEORY)) {
  page('t' + k, k, () => {
    let h = `<h1>${esc(v.title)}</h1><p class="lead">${esc(v.lecturer)}</p>
    <div class="card"><div class="lbl">Learning objectives</div><ul>${v.objectives.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>
    <div class="toc">${v.sections.map((s, i) => `<a href="#${k}-s${i}">${esc(s.h)}</a>`).join('')}</div>`;
    v.sections.forEach((s, i) => {
      const sl = slidesFor(k, s.h + ' ' + s.b.slice(0, 2).join(' '), 3);
      h += `<div class="card" id="${k}-s${i}"><h3>${esc(s.h)}</h3><ul>${s.b.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
      ${sl.length ? `<details class="slidedet"><summary>Slides covering this (${sl.length})</summary><div class="grid g3">${sl.map(x => `<div class="slidecard" data-slidego="${k}:${x.n}"><div><span class="pill slidepill">slide ${x.n}</span></div><img loading="lazy" src="${slideImg(k, x.n)}" onerror="this.classList.add('missing')"><div style="font-size:12px;color:var(--fg3)">${esc(x.h)}</div></div>`).join('')}</div></details>` : ''}
      </div>`;
    });
    const fs = FORMULAS.filter(f => f.mod === k);
    if (fs.length) h += `<div class="card"><div class="lbl">Formulas in this module</div><div class="toc">${fs.map(f => `<a href="#${f.id}" data-goto="formulas">${esc(f.name)}</a>`).join('')}</div></div>`;
    const cs = CALCS.filter(c => c.mod === k);
    if (cs.length) h += `<div class="card"><div class="lbl">Calculators for this module</div><div class="toc">${cs.map(c => `<a href="#calc-${c.id}" data-goto="calcs">${esc(c.name)}</a>`).join('')}</div></div>`;
    return h;
  });
}

// ---------- Exams ----------
page('exams', 'Past exams', () => {
  let h = `<h1>Past exam questions</h1><p class="lead">Click an option to check it. Every question has the correct answer marked in the official corrected paper, plus an explanation of the reasoning.</p>
  <div class="toc">${EXAMS.map(e => `<a href="#ex-${e.id}">${esc(e.title)}</a>`).join('')}
  <a href="#" data-mode="quiz">▶ Quiz mode (shuffled)</a></div>`;
  for (const e of EXAMS) {
    h += `<h2 id="ex-${e.id}">${esc(e.title)} <span class="pill">${e.qs.length} questions</span></h2>
    <div style="color:var(--fg3);font-size:12.5px;margin-bottom:8px">source: ${esc(e.src)}</div>`;
    e.qs.forEach((q, i) => { h += qCard(e.id, i, q); });
  }
  return h;
});

function qCard(eid, i, q) {
  return `<div class="card" id="exq-${eid}-${i}" data-q="${eid}-${i}">
    <div><span class="pill ${modClass(q.mod)}">${q.mod}</span>${q.calc ? `<span class="pill">calc: ${q.calc}</span>` : ''}</div>
    <div style="margin:8px 0;font-size:15px">${esc(q.q)}</div>
    <ul class="qopts">${q.o.map((o, j) => `<li data-opt="${j}" data-ans="${q.ans}">${esc(o)}</li>`).join('')}</ul>
    <div class="expl hidden"><b>Answer: ${esc(q.o[q.ans])}</b>${q.ex ? '<br>' + esc(q.ex) : ''}${q.calc ? `<br><a href="#calc-${q.calc}" data-goto="calcs">→ open the calculator</a>` : ''}</div>
  </div>`;
}



function slidesFor(mod, query, n) {
  const sub = INDEX.filter(e => e.slide && e.slide.mod === mod);
  if (!sub.length) return [];
  const terms = keyTerms(query, 6).join(' ');
  if (!terms) return [];
  return runSearch(sub, terms).hits.slice(0, n || 3).map(h => ({ n: h.e.slide.n, h: (SLIDES[mod].find(p => p.n === h.e.slide.n) || {}).h || '' }));
}

// ---------- Exam assistant ----------
page('assist', '★ Answer a question', () => `<h1>Paste an exam question</h1>
  <p class="lead">Everything here runs offline, inside this file. It reads the numbers and sequences out of your question, picks and runs the right calculators, pulls the matching slides and notes, finds near-identical past-exam questions, and checks which of your options the numbers land on.</p>
  <div class="card">
    <div class="lbl">Question — paste the text, and the four options on separate lines</div>
    <textarea id="qa" rows="8" placeholder="e.g.

A spherical cell with 20 µm diameter contains chemical energy in the form of 5 mM ATP. It also contains electrical energy in the form of charge separation. Biological membranes have a capacitance of roughly 1 µF/cm2. What is the approximate ratio of chemical to electrical energy? The energy of hydrolysis of ATP is approximately 50 kJ/mol. The voltage difference is 70 mV.
ca. 0.000034
ca. 0.034
ca. 340
ca. 34000"></textarea>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <button class="go" id="qarun">Analyse</button>
      <button class="ghost" id="qaclear">Clear</button>
      <span style="color:var(--fg3);font-size:12.5px">Ctrl/⌘ + Enter also runs it</span>
    </div>
  </div>
  <div id="qaout"></div>`, () => {
    // restore the previous run when you come back from a slide or an exam page
    const ta = document.getElementById('qa'), out = document.getElementById('qaout');
    if (ta && LAST_ASSIST.q) ta.value = LAST_ASSIST.q;
    if (out && LAST_ASSIST.html) { out.innerHTML = LAST_ASSIST.html; ASSIST_REFS = LAST_ASSIST.refs || []; }
  });

// ===== true/false claim tables =====
const STOPW = ['that','this','with','from','does','have','been','they','their','than','which','when','into','more','most','also','such','some','very','only','your','what','about','there','these','those','them','other','across','through'];
// numbers are kept whatever their length: "25 °C" versus "4 °C" is exactly the distinction that matters
const claimTokens = t => [...new Set(String(t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/)
  .filter(w => w && (/^\d/.test(w) || (w.length > 3 && !STOPW.includes(w)))))];
// ions ↔ ionic, scales ↔ scaling: a shared four-letter opening counts as the same word
const sameWord = (a, b) => { if (a === b) return true; let i = 0; const m = Math.min(a.length, b.length);
  while (i < m && a[i] === b[i]) i++; return i >= 4 && i / Math.max(a.length, b.length) >= 0.6; };
const NEG = /\b(not|no|never|cannot|non|without|un|in)?(polar|soluble|stable|valid|possible|required)\b/;
// Markers that flip the meaning of an otherwise identical sentence. If two statements disagree on
// any of these, they are opposites, not the same claim — and word overlap must not be trusted.
const POLARITY = [
  /\bnot\b|\bno\b|\bnever\b|\bcannot\b|\bcan't\b|\bwithout\b|\bnone\b/,
  /\bnon-?polar\b/, /\binverse(ly)?\b|\b1\/[a-z]\b/, /\bdecreas|\bfalls?\b|\blower|\bsmaller|\bless\b/,
  /\bincreas|\brises?\b|\bhigher|\blarger|\bgreater|\bmore\b/, /\bsquare|\bsquared|\bquadratic/,
  /\blinear(ly)?\b|\bproportional to the (?!square)/, /\bfourth power|\bd\^?4\b/, /\balways\b|\bevery\b|\ball\b/,
  /\b(low|slow|slowly|poor|poorly|weak|weakly|barrier|hardly|rarely|limited)\b/,
  /\b(high|highly|fast|rapid|rapidly|freely|easily|readily|strong|strongly|efficient)\b/,
];
function polaritySignature(t) {
  const s = String(t).toLowerCase();
  return POLARITY.map(rx => rx.test(s) ? 1 : 0).join('');
}
// Two numbers, because they answer different questions: containment ("is this option essentially
// that claim, possibly shortened?") and overlap ("are these the same sentence?"). Containment alone
// lets a four-word claim score 1.0 against a long option that happens to contain those four words,
// which once beat an exact match.
function claimMatch(a, b) {
  const A = claimTokens(a), B = claimTokens(b);
  if (!A.length || !B.length) return { cont: 0, jac: 0 };
  const inA = A.filter(x => B.some(y => sameWord(x, y))).length;
  const inB = B.filter(y => A.some(x => sameWord(x, y))).length;
  const inter = Math.min(inA, inB);
  return { cont: Math.min(1, inter / Math.min(A.length, B.length)), jac: inter / Math.max(A.length, B.length) };
}
function claimSimilarity(a, b) { return claimMatch(a, b).cont; }
function findClaimTopics(qText, options) {
  const q = ' ' + String(qText).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ') + ' ';
  const o = ' ' + options.join(' ').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ') + ' ';
  const scored = CLAIMS.map(c => {
    let s = 0;
    [c.topic.toLowerCase(), ...c.aliases].forEach(a => {
      const pat = ' ' + a.toLowerCase() + ' ';
      if (q.includes(pat)) s += 2 * a.length;
      else if (o.includes(pat)) s += a.length;
    });
    // an option that is almost word for word one of the stored claims is the strongest signal there is
    options.forEach(opt => {
      c.t.forEach(x => { if (claimSimilarity(opt, x[0]) > 0.7) s += 40; });
      c.f.forEach(x => { if (claimSimilarity(opt, x[0]) > 0.7) s += 40; });
    });
    return { c, s };
  }).filter(x => x.s >= 8).sort((a, b) => b.s - a.s);
  return scored.slice(0, 2).map(x => x.c);
}
function labelOption(opt, topics) {
  const cands = [];
  topics.forEach(c => {
    c.t.forEach(x => { const m = claimMatch(opt, x[0]); cands.push({ verdict: 'true', claim: x[0], why: '', src: x[1], topic: c.topic, s: m.cont, jac: m.jac }); });
    c.f.forEach(x => { const m = claimMatch(opt, x[0]); cands.push({ verdict: 'false', claim: x[0], why: x[1], src: x[2], topic: c.topic, s: m.cont, jac: m.jac }); });
  });
  // among near-equal containment, the sentence that matches most completely wins
  cands.sort((a, b) => (Math.abs(b.s - a.s) > 0.1 ? b.s - a.s : b.jac - a.jac));
  if (!cands.length || cands[0].s < 0.62) return null;
  // Same words, opposite meaning: "a good solvent" versus "a NON-POLAR solvent". Prefer the claim
  // whose polarity matches the option; only if none does do we refuse to call it.
  const sig = polaritySignature(opt);
  const aligned = cands.filter(c => c.s >= 0.62 && polaritySignature(c.claim) === sig)
    .sort((a, b) => (Math.abs(b.s - a.s) > 0.1 ? b.s - a.s : b.jac - a.jac));
  const nearT = cands.find(c => c.verdict === 'true'), nearF = cands.find(c => c.verdict === 'false');
  if (!aligned.length) return { unsure: true, claim: cands[0].claim, topic: cands[0].topic, nearT, nearF };
  const best = aligned[0];
  // A true and a false claim matching about equally means the wording cannot separate them.
  const rival = aligned.find(c => c.verdict !== best.verdict);
  if (rival && rival.s > best.s - 0.12 && rival.jac > best.jac - 0.12) return { unsure: true, claim: best.claim, topic: best.topic, nearT, nearF };
  return best;
}

function runAssistant() {
  const text = document.getElementById('qa').value.trim();
  const out = document.getElementById('qaout');
  if (text.length < 10) { out.innerHTML = '<div class="note warn">Paste a bit more of the question.</div>'; return; }
  const quantities = parseQuantities(text).filter(q => q.dim);
  const seq = detectSequences(text);
  const options = detectOptions(text);
  const runs = buildCalcRuns(text, quantities, CALCS, C);
  const om = options.length >= 2 ? matchOptions(options, runs, questionBody(text)) : null;
  const terms = keyTerms(text, 12);

  // the Q&A corpus is the main source for questions with no calculation
  const qaIdx = INDEX.filter(e => e.qa);
  const qaHits = runSearch(qaIdx, terms.slice(0, 9).join(' ')).hits.slice(0, 6);
  const qaHits2 = qaHits.length ? qaHits : runSearch(qaIdx, terms.slice(0, 5).join(' ')).hits.slice(0, 6);
  // evidence: search the whole companion with the question's key terms
  const ev = runSearch(INDEX, terms.slice(0, 7).join(' ')).hits.slice(0, 10);
  // near-identical past exam questions
  const exHits = runSearch(INDEX.filter(e => e.page === 'exams'), terms.slice(0, 9).join(' ')).hits.slice(0, 4);
  const slideHits = runSearch(INDEX.filter(e => e.slide), terms.slice(0, 7).join(' ')).hits.slice(0, 4);

  let h = '';
  ASSIST_REFS = [];

  // ---- is this (almost) a past-exam question we already hold the answer to? ----
  // Compare against the stored question TOGETHER WITH its options, since that is what gets pasted.
  const qNorm = t => t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const wordSet = t => new Set(qNorm(t).split(' ').filter(w => w.length > 3));
  const askedSet = wordSet(text);
  let verbatim = null;
  if (askedSet.size >= 5) {
    EXAMS.forEach(ex => ex.qs.forEach(q => {
      const cand = wordSet(q.q + ' ' + q.o.join(' '));
      if (!cand.size) return;
      const inter = [...cand].filter(w => askedSet.has(w)).length;
      const j = inter / new Set([...cand, ...askedSet]).size;
      if (j > 0.72 && (!verbatim || j > verbatim.j)) verbatim = { j, paper: ex.id, q };
    }));
  }
  if (verbatim) {
    const q = verbatim.q;
    const vIdx = EXAMS.find(x => x.id === verbatim.paper).qs.indexOf(q);
    h += `<div class="card verdict clickable" data-goto="exams" data-anchor="exq-${verbatim.paper}-${vIdx}" title="Open this question in Past exams"><div class="lbl">This is a question from ${esc(verbatim.paper)} — click to open it</div>
      <div style="color:var(--fg2);font-size:14px;margin:2px 0 6px">${Math.round(verbatim.j * 100)}% of the wording matches — <b>${esc(q.q.slice(0, 120))}</b></div>
      <div style="font-size:16px;margin:4px 0">Marked answer: <b>${esc(q.o[q.ans])}</b></div>
      ${q.ex ? `<div class="expl" style="margin-top:6px">${esc(q.ex)}</div>` : ''}
      <div class="note warn" style="margin-top:8px">This is the answer recorded on that paper. If your version has different numbers, trust the calculation below instead — and two recorded answers in these papers disagree with the course's own arithmetic (see Exam tips).</div></div>`;
  }

  // ---- true/false claim table for "which statement about X is true / incorrect" ----
  const tfAsk = /\b(true|correct|incorrect|false|wrong|not true|applies|holds)\b/i.test(questionBody(text))
    && /\b(which|what|statement|following)\b/i.test(questionBody(text));
  const topics = options.length >= 2 ? findClaimTopics(questionBody(text), options) : [];
  let labelled = [];
  if (topics.length) {
    // Verdicts are offered ONLY for genuine true/false questions. On "which is the key idea of X"
    // the unmarked options are often true statements too, so labelling them would mislead.
    labelled = tfAsk ? options.map((o, i) => ({ i, text: o, hit: labelOption(o, topics) })) : [];
    const known = labelled.filter(x => x.hit && !x.hit.unsure);
    if (known.length) {
      h += `<div class="card verdict"><div class="lbl">Your options against the course\u2019s own statements</div>
        <table style="margin-top:6px"><tbody>${labelled.map(r => `<tr>
          <td style="width:8%"><b>${'abcdefgh'[r.i]})</b></td>
          <td style="width:52%">${esc(r.text)}</td>
          <td>${r.hit && r.hit.unsure
            ? `<span style="color:#d7a93b">too close to call</span><div style="color:var(--fg2);font-size:13px;margin-top:2px">Your wording sits between two statements in the table — compare them yourself:${r.hit.nearT ? `<div><span class="ok">true:</span> ${esc(r.hit.nearT.claim)}</div>` : ''}${r.hit.nearF ? `<div><span class="no">false:</span> ${esc(r.hit.nearF.claim)}</div>` : ''}</div>`
            : r.hit
            ? (r.hit.verdict === 'true'
                ? `<span class="ok">TRUE</span>${r.hit.src ? ` <span class="pill">${esc(r.hit.src)}</span>` : ''}`
                : `<span class="no">FALSE</span>${r.hit.src ? ` <span class="pill">${esc(r.hit.src)}</span>` : ''}<div style="color:var(--fg2);font-size:13px;margin-top:2px">${esc(r.hit.why)}</div>`)
            : '<span style="color:var(--fg3)">not in the table — judge it yourself</span>'}</td></tr>`).join('')}</tbody></table>
        <div class="note warn" style="margin-top:8px">A verdict here means the statement matches one held in the claim table for <b>${topics.map(t => esc(t.topic)).join(' / ')}</b>. Statements marked with a paper id come from that paper\u2019s own options and are settled by its answer key. Everything else comes from the slides and exercises — read the table below and check the wording matches yours.</div></div>`;
    }
    h += `<h2>Everything the course says about ${topics.map(t => esc(t.topic)).join(' and ')}</h2>`;
    topics.forEach(c => {
      h += `<div class="card"><div class="t"><b>${esc(c.topic)}</b> <span class="pill ${modClass(c.mod)}">${c.mod}</span></div>
        <div class="grid g2" style="margin-top:8px">
          <div><div class="lbl ok">TRUE — these are safe to pick</div><ul class="claims">${c.t.map(x => `<li>${esc(x[0])}${x[1] ? ` <span class="pill">${esc(x[1])}</span>` : ''}</li>`).join('')}</ul></div>
          <div><div class="lbl no">FALSE — and why</div><ul class="claims">${c.f.map(x => `<li>${esc(x[0])}${x[2] ? ` <span class="pill">${esc(x[2])}</span>` : ''}<div style="color:var(--fg2);font-size:13px">${esc(x[1])}</div></li>`).join('')}</ul></div>
        </div></div>`;
    });
  }

  // ---- support each option with the Q&A corpus (for questions with no calculation) ----
  let support = null;
  if (options.length >= 2 && qaHits2.length) {
    const pool = qaHits2.slice(0, 5).map(x => ' ' + (x.e.qa.q + ' ' + x.e.qa.a).toLowerCase() + ' ');
    const qTerms = new Set(keyTerms(questionBody(text), 20));
    const scored = options.map((o, i) => {
      const ot = keyTerms(o, 14).filter(t => !qTerms.has(t));
      let sc = 0, hit = [];
      ot.forEach(t => {
        const stem4 = t.slice(0, Math.max(4, t.length - 2));
        let best = 0;
        pool.forEach((p, pi) => { if (p.includes(stem4)) best = Math.max(best, 1 / (1 + pi * 0.35)); });
        if (best) { sc += best; hit.push(t); }
      });
      return { i, text: o, score: ot.length ? sc / Math.sqrt(ot.length) : 0, hit, nTerms: ot.length };
    }).sort((a, b) => b.score - a.score);
    // options that are variants of one template ("X sequences of length N") carry no distinguishing
    // wording, so overlap scores would be noise — say nothing rather than hint wrongly
    const toks = options.map(o => new Set(keyTerms(o, 14)));
    let sim = 0, pairs = 0;
    for (let a = 0; a < toks.length; a++) for (let b = a + 1; b < toks.length; b++) {
      const inter = [...toks[a]].filter(t => toks[b].has(t)).length;
      const uni = new Set([...toks[a], ...toks[b]]).size;
      if (uni) { sim += inter / uni; pairs++; }
    }
    const tooAlike = pairs && (sim / pairs) > 0.45;
    // "Which is INCORRECT / NOT true / EXCEPT": the option the material BACKS UP is the one to avoid,
    // and word overlap cannot tell a claim from its opposite, so no verdict is offered at all.
    const negated = /\b(incorrect|not true|is not|are not|does not|do not|cannot|never|except|false|wrong|least likely)\b/i.test(questionBody(text));
    const clear = !tooAlike && !negated && scored[0].score > 0.35 && scored[0].score >= scored[1].score * 1.45;
    // each option gets its own best match from the whole bank, not just from the three notes
    // retrieved for the question as a whole — otherwise a real course point reads as "not found"
    const qaOnly = INDEX.filter(e => e.qa);
    scored.forEach(r => {
      const hs = runSearch(qaOnly, keyTerms(r.text, 10).join(' ')).hits;
      r.own = hs[0] || null;
      r.ownScore = hs[0] ? hs[0].score : 0;
    });
    support = { scored, top: clear ? scored[0] : null, evidence: qaHits2[0], tooAlike, negated };
  }

  if (support && support.negated && !verbatim && !(om && om.top) && !support.tooAlike) {
    h += `<div class="card verdict"><div class="lbl">No verdict on this one — and here is why</div>
      <div style="font-size:15px;margin:4px 0">This asks which option is <b>wrong</b>. Matching words against your notes finds the options the
      material <i>talks about</i>, which for this question is the opposite of what you want — and overlap cannot tell
      "D ∝ 1/R" from "D ∝ R²", because both are written with the same words.</div>
      <div class="note warn" style="margin-top:6px">Read each option against its own matched note below and decide yourself. Three of them will be true.</div></div>`;
  }

  if (support && support.top && !(om && om.top)) {
    h += `<div class="card verdict"><div class="lbl">Best supported by your material</div>
      <div style="font-size:16px;margin:4px 0"><b>${esc(support.top.text)}</b></div>
      <div style="color:var(--fg2);font-size:14px">matches the wording of: <b>${esc(support.evidence.e.qa.q)}</b></div>
      <div class="expl" style="margin-top:8px">${esc(support.evidence.e.qa.a)}</div>
      <div class="note warn" style="margin-top:8px">This is a text-overlap heuristic, not reasoning. Read the matched answer above and judge for yourself.</div></div>`;
  }

  if (om && om.top) {
    h += `<div class="card verdict"><div class="lbl">Numeric match</div>
      <div style="font-size:16px;margin:4px 0"><b>${esc(om.top.text)}</b></div>
      <div style="color:var(--fg2);font-size:14px">matches <b>${esc(om.top.best.c.label)}</b> = ${esc(String(om.top.best.c.q.raw))} from <i>${esc(om.top.best.c.calc)}</i>${om.top.best.ratio > 1.05 ? ' (within ' + om.top.best.ratio.toFixed(2) + '×)' : ' (exact)'}</div>
      <div class="note warn" style="margin-top:8px">This only says which option is closest to what the calculator produced. Check that the calculator used the right inputs below before you trust it.</div></div>`;
  }

  if (runs.length) {
    h += `<h2>Calculations</h2>`;
    runs.forEach((r, i) => {
      if (i > 0 && !r.filled.length) {
        h += `<div class="card"><h3><span class="pill ${modClass(r.def.mod)}">${r.def.mod}</span> ${esc(r.def.name)} <span class="pill">match ${r.score}</span></h3>
          <div class="tex">${esc(r.def.formula)}</div>
          <div class="note">Nothing in your question matched this calculator's inputs, so it was not run — no numbers here to mistake for an answer.
          <a href="#calc-${r.def.id}" data-goto="calcs">open it yourself</a> if you want it.</div></div>`;
        return;
      }
      h += `<div class="card"><h3><span class="pill ${modClass(r.def.mod)}">${r.def.mod}</span> ${esc(r.def.name)} <span class="pill">match ${r.score}</span></h3>
        <div class="tex">${esc(r.def.formula)}</div>
        ${r.filled.length ? `<div class="lbl">Taken from your question</div><table><tbody>${r.filled.map(f => `<tr><td>${esc(f.label)}</td><td class="sym">${esc(String(f.from))} → ${esc(String(typeof f.value === 'number' ? (+f.value.toPrecision(6)) : f.value))} ${esc(f.unit || '')}</td></tr>`).join('')}</tbody></table>` : '<div class="note warn">Nothing in your question could be read as an input, so the numbers below come from this calculator\'s <b>example values</b> — do not quote them. Open the calculator and type your own.</div>'}
        <div class="lbl" style="margin-top:8px">Result</div>
        <div class="out"><table><tbody>${(r.res.rows || []).map(row => `<tr><td>${esc(row[0])}</td><td>${esc(cell(row[1]))}</td></tr>`).join('')}</tbody></table>${hasBad(r.res.rows) ? '<div class="note warn" style="margin:4px 0 10px">A dash means that value is undefined for these inputs.</div>' : ''}${r.res.note ? `<div class="note int" style="margin:4px 0 10px">${esc(r.res.note)}</div>` : ''}</div>
        <a href="#calc-${r.def.id}" data-goto="calcs">→ open this calculator to change the inputs</a></div>`;
    });
  }

  // automatic sequence tools
  const seqRows = [];
  (seq.dna.concat(seq.rna)).slice(0, 3).forEach(sq => {
    seqRows.push(['Sequence', sq]);
    seqRows.push(['Translation (frame +1)', C.translate(sq)]);
    const orfs = C.findORFs(sq, false).filter(o => o.closed);
    if (orfs.length) seqRows.push(['Longest ORF', orfs[0].aa + ' aa — ' + orfs[0].protein]);
  });
  seq.peptide.slice(0, 4).forEach(p => {
    const r = C.mzAcidic(p);
    seqRows.push(['Peptide ' + C.parsePeptide(p), 'MW ' + r.M.toFixed(2) + ' · charge at acidic pH +' + r.z + ' · m/z ' + r.mz.toFixed(2) + ' · HP ' + C.toHP(p).replace(/ /g, '')]);
  });
  seq.hp.slice(0, 2).forEach(hp => seqRows.push(['HP string', hp + ' (' + hp.length + ' positions)']));
  if (seqRows.length) h += `<h2>Sequences found</h2><div class="card"><table><tbody>${seqRows.map(r => `<tr><td style="width:30%">${esc(r[0])}</td><td class="sym">${esc(r[1])}</td></tr>`).join('')}</tbody></table></div>`;

  if (options.length >= 2) {
    h += `<h2>Your options</h2><div class="card"><table><tbody>${om.results.map(r => {
      let note = '—';
      if (r.best) {
        const cls = r.close ? 'ok' : (r.near ? '' : 'no');
        note = `<span class="${cls}">${r.best.ratio <= 1.05 ? 'exact match' : 'off by ' + r.best.ratio.toFixed(2) + '×'}</span> vs ${esc(r.best.c.label)}`;
      }
      return `<tr><td style="width:55%">${esc(r.text)}</td><td>${note}</td></tr>`;
    }).join('')}</tbody></table>
    <div class="note">Options are compared against every number the calculators produced. A non-numeric question will show no matches — use the evidence below instead.</div></div>`;
  }

  if (qaHits2.length) {
    h += `<h2>Closest questions in the bank</h2>`;
    qaHits2.forEach(x => {
      h += `<div class="card clickable"${refAttr(x.e)} title="Open this in the Q&A bank"><div style="font-weight:600">${esc(x.e.qa.q)} ${x.e.qa.m ? `<span class="pill ${modClass(x.e.qa.m)}">${x.e.qa.m}</span>` : ''}<span class="pill src">${esc(x.e.qa.src)}</span></div>
        <div style="color:var(--fg2);font-size:14px;margin-top:6px">${makeSnippet(x, 700)}</div></div>`;
    });
  }

  if (support) {
    if (support.tooAlike) h += `<h2>What your material says about each option</h2><div class="card"><div class="note">Your options are variations of the same sentence, so word-overlap scoring would tell you nothing. Use the calculation and the matched questions instead.</div></div>`;
    else {
      const inOrder = support.scored.slice().sort((a, b) => a.i - b.i);          // the order you pasted them
      const letters = 'abcdefgh';
      h += `<h2>What your material says about each option</h2><div class="card">
        ${support.negated ? '<div class="note warn" style="margin:0 0 10px">This is a <b>which-is-wrong</b> question, so a strong match here counts <i>against</i> an option: it means the material discusses that claim, not that the claim is false. Expect three good matches and pick the odd one out.</div>' : ''}
        <table><tbody>${inOrder.map(r => `<tr>
          <td style="width:52%"><b>${letters[r.i]})</b> ${esc(r.text)}</td>
          <td>${r.own
            ? `<div style="font-size:13px">closest note: <a href="#" class="entlink"${refAttr(r.own.e)}><b>${esc(r.own.e.qa.q.slice(0, 72))}</b></a></div>
               <div style="color:var(--fg3);font-size:12px">${r.ownScore > 55 ? 'strong match' : r.ownScore > 25 ? 'partial match' : 'weak match'}${r.hit.length ? ' · shares: ' + r.hit.slice(0, 5).map(esc).join(', ') : ''}</div>`
            : '<span class="no">nothing close in the bank</span>'}</td></tr>`).join('')}</tbody></table>
        <div class="note">Options are listed in the order you pasted them. Each row is searched against the whole Q&A bank on its own, so a match means your material discusses that wording — never that the statement is true. Open the note and read it.</div></div>`;
    }
  }

  if (exHits.length) {
    h += `<h2>Similar past-exam questions</h2>`;
    exHits.forEach(x => { h += `<div class="card tight clickable"${refAttr(x.e)} title="Open this question in Past exams"><div class="t"><b>${esc(x.e.title)}</b> <span class="pill ${modClass(x.e.tag)}">${esc(x.e.tag)}</span></div><div class="s" style="font-size:13.5px;color:var(--fg2);margin-top:4px">${makeSnippet(x, 320)}</div></div>`; });
  }

  if (slideHits.length) {
    h += `<h2>Slides that cover this</h2><div class="grid g2">`;
    slideHits.forEach(x => { h += `<div class="card tight slidecard" data-slidego="${x.e.slide.mod}:${x.e.slide.n}"><div><span class="pill ${modClass(x.e.slide.mod)}">${x.e.slide.mod}</span><span class="pill slidepill">slide ${x.e.slide.n}</span></div><img loading="lazy" src="${slideImg(x.e.slide.mod, x.e.slide.n)}" onerror="this.classList.add('missing')"><div class="s" style="font-size:13px;color:var(--fg2)">${makeSnippet(x, 180)}</div></div>`; });
    h += `</div>`;
  }

  if (ev.length) {
    h += `<h2>From your notes and formulas</h2>`;
    ev.filter(x => !x.e.slide).slice(0, 6).forEach(x => {
      h += `<div class="card tight clickable"${refAttr(x.e)} title="Open this"><div class="t"><b>${esc(x.e.title)}</b> ${x.e.tag ? `<span class="pill ${modClass(x.e.tag)}">${esc(x.e.tag)}</span>` : ''}</div><div class="s" style="font-size:13.5px;color:var(--fg2);margin-top:4px">${makeSnippet(x, 300)}</div></div>`;
    });
  }

  h += `<div class="card tight"><div class="lbl">Key terms it searched on</div><div style="font-family:var(--mono);font-size:13px;color:var(--fg2)">${terms.map(esc).join(' · ')}</div></div>`;
  out.innerHTML = h || '<div class="note">Nothing matched. Try the search box with a couple of words from the question.</div>';
  LAST_ASSIST = { q: text, html: out.innerHTML, refs: ASSIST_REFS.slice() };
  out.scrollIntoView({ block: 'start' });
}

// ---------- Slides ----------
const SLIDE_MODS = Object.keys(SLIDES);
let slideMod = 'BIO1';
function slideImg(mod, n) { return 'exam-companion-assets/slides/' + mod + '/' + String(n).padStart(3, '0') + '.jpg'; }
page('slides', 'Slides', () => {
  const tot = SLIDE_MODS.reduce((a, m) => a + SLIDES[m].length, 0);
  return `<h1>Lecture slides</h1>
  <p class="lead">All ${tot} slides from the six lectures, with the text and the lecturer's own speaker notes under each one — all of it searchable. Slide images load from the <code>exam-companion-assets</code> folder next to this file; the text works even without it.</p>
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px" id="slidemods">
    ${SLIDE_MODS.map(m => `<button class="ghost ${m === slideMod ? 'on' : ''}" data-slidemod="${m}">${m} <span style="color:var(--fg3)">${SLIDES[m].length}</span></button>`).join('')}
  </div>
  <div id="slidelist"></div>`;
});
function scrollToEl(el) {
  if (!el) return;
  const hdr = document.querySelector('header');
  const off = (hdr ? hdr.getBoundingClientRect().height : 0) + 10;
  window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - off));
}
function renderSlides(anchorN) {
  const box = document.getElementById('slidelist'); if (!box) return;
  box.innerHTML = SLIDES[slideMod].map(p => `<div class="card slide" id="slide-${slideMod}-${p.n}">
    <div><span class="pill ${modClass(slideMod)}">${slideMod}</span><span class="pill slidepill">slide ${p.n}</span> <b>${esc(p.h)}</b></div>
    <img loading="lazy" src="${slideImg(slideMod, p.n)}" alt="${slideMod} slide ${p.n}" onerror="this.classList.add('missing')">
    <details><summary>Text &amp; notes on this slide</summary><div class="slidetext">${esc(p.t) || '<i>no text recognised on this slide</i>'}</div></details>
  </div>`).join('');
  if (!anchorN) return false;
  const n = document.getElementById('slide-' + slideMod + '-' + anchorN);
  if (!n) return false;
  // images are lazy, so the page reflows as they arrive; reserve the space, load this one eagerly
  // and re-settle a couple of times so the slide stays under the cursor instead of drifting away
  const img = n.querySelector('img');
  if (img) {
    img.loading = 'eager';
    if (!img.complete) { img.addEventListener('load', () => scrollToEl(n), { once: true }); img.addEventListener('error', () => scrollToEl(n), { once: true }); }
  }
  // Keep re-aligning until the page stops moving under us: images above this one load (or fail)
  // asynchronously and reflow the list, which otherwise leaves you a slide or two off target.
  let stable = 0, tries = 0;
  const hdrH = () => { const hd = document.querySelector('header'); return (hd ? hd.getBoundingClientRect().height : 0) + 10; };
  const settle = () => {
    const off = Math.abs(n.getBoundingClientRect().top - hdrH());
    if (off < 4) stable++; else { stable = 0; scrollToEl(n); }
    if (++tries < 30 && stable < 3) setTimeout(settle, 70);
  };
  settle();
  requestAnimationFrame(settle);
  n.classList.add('flash');
  n.style.outline = '2px solid var(--acc)';
  setTimeout(() => { n.style.outline = ''; n.classList.remove('flash'); }, 2200);
  return true;
}

// ---------- Q&A corpus ----------
let qaFilter = 'all';
page('claims', 'True / false', () => {
  let h = `<h1>True / false tables</h1>
  <p class="lead">For every topic the course could ask "which statement is true (or incorrect) about X", the statements that are
  <span class="ok">true</span> and the plausible ones that are <span class="no">false</span>, each with the reason it fails.
  ${CLAIMS.length} topics, ${CLAIMS.reduce((a, c) => a + c.t.length, 0)} true and ${CLAIMS.reduce((a, c) => a + c.f.length, 0)} false statements.
  A tag such as <span class="pill">F26</span> means that statement is one of that paper's own options, so its truth is settled by the answer key.</p>
  <div class="toc">${['BIO1','BIO2','BIO3','BIO4','BIO5','BIO6'].map(m => `<a href="#cl-${m}">${m}</a>`).join('')}</div>`;
  ['BIO1','BIO2','BIO3','BIO4','BIO5','BIO6'].forEach(m => {
    h += `<h2 id="cl-${m}">${m}</h2>`;
    CLAIMS.filter(c => c.mod === m).forEach((c, i) => {
      h += `<div class="card" id="claim-${m}-${i}"><div class="t"><b>${esc(c.topic)}</b></div>
        <div class="grid g2" style="margin-top:8px">
          <div><div class="lbl ok">TRUE</div><ul class="claims">${c.t.map(x => `<li>${esc(x[0])}${x[1] ? ` <span class="pill">${esc(x[1])}</span>` : ''}</li>`).join('')}</ul></div>
          <div><div class="lbl no">FALSE — and why</div><ul class="claims">${c.f.map(x => `<li>${esc(x[0])}${x[2] ? ` <span class="pill">${esc(x[2])}</span>` : ''}<div style="color:var(--fg2);font-size:13px">${esc(x[1])}</div></li>`).join('')}</ul></div>
        </div></div>`;
    });
  });
  return h;
});

page('qa', 'Q&A bank', () => {
  const mods = ['all', 'BIO1', 'BIO2', 'BIO3', 'BIO4', 'BIO5', 'BIO6'];
  const list = QA.map((e, i) => ({ e, i })).filter(x => qaFilter === 'all' || x.e.m === qaFilter);
  return `<h1>Question &amp; answer bank</h1>
  <p class="lead">${QA.length} questions with answers, written from the lecture slides, the speaker notes, the exercise solutions and the lecturers' own published lists of possible exam problems — plus every past-exam question, every glossary term, every formula and every key number. This is what the assistant searches when a question has no calculation.</p>
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">${mods.map(m => `<button class="ghost ${m === qaFilter ? 'on' : ''}" data-qafilter="${m}">${m === 'all' ? 'All ' + QA.length : m + ' ' + QA.filter(e => e.m === m).length}</button>`).join('')}</div>
  ${list.slice(0, 400).map(x => `<div class="card tight" id="qa-${x.i}">
     <div style="font-weight:600;font-size:15px">${esc(x.e.q)} ${x.e.m ? `<span class="pill ${modClass(x.e.m)}">${x.e.m}</span>` : ''}<span class="pill src">${esc(x.e.src)}</span></div>
     <div style="color:var(--fg2);font-size:14px;margin-top:5px">${esc(x.e.a)}</div></div>`).join('')}
  ${list.length > 400 ? `<div class="note">Showing the first 400 of ${list.length}. Use the search box to find the rest.</div>` : ''}`;
});

// ---------- Reference ----------
page('ref', 'Numbers & tables', () => {
  return `<h1>Constants, numbers and tables</h1>
  <h2>Constants</h2><table><thead><tr><th>Quantity</th><th>Symbol</th><th>Value</th><th>Note</th></tr></thead><tbody>
  ${CONSTANTS.map(r => `<tr><td>${esc(r[0])}</td><td class="sym">${esc(r[1])}</td><td class="unit">${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table>
  <h2>Numbers worth knowing by heart</h2><table><tbody>
  ${FACTS.map(r => `<tr><td style="width:28%"><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>
  <h2>Amino acids</h2>
  <p style="color:var(--fg2);font-size:14px">Molecular weights are those of the FREE amino acid, as printed in the exam table — subtract 18.015 per peptide bond. "Codons" = degeneracy, used for counting coding sequences.</p>
  <table><thead><tr><th>1</th><th>3</th><th>Name</th><th>MW (g/mol)</th><th>Class</th><th>HP</th><th>Codons</th></tr></thead><tbody>
  ${AATABLE.map(r => `<tr><td class="sym">${r[0]}</td><td class="sym">${r[1]}</td><td>${r[2]}</td><td class="unit">${r[3]}</td><td>${esc(r[4])}</td><td class="sym">${r[5]}</td><td class="unit">${r[6]}</td></tr>`).join('')}</tbody></table>
  <h2>Genetic code (RNA)</h2><div id="codontable"></div>
  <h2>van 't Hoff factors</h2>
  <table><thead><tr><th>Solute</th><th>i</th><th>Particles</th></tr></thead><tbody>
  ${[['glucose / sucrose / fructose / urea / glycerol', 1, 'molecule stays whole'], ['NaCl, KCl', 2, 'Na⁺ + Cl⁻'], ['MgCl₂, CaCl₂', 3, 'Mg²⁺ + 2 Cl⁻'], ['Na₂SO₄, K₂SO₄', 3, '2 Na⁺ + SO₄²⁻'], ['MgSO₄', 2, 'Mg²⁺ + SO₄²⁻'], ['AlCl₃, K₃PO₄', 4, 'Al³⁺ + 3 Cl⁻'], ['Al₂(SO₄)₃', 5, '2 Al³⁺ + 3 SO₄²⁻']].map(r => `<tr><td>${r[0]}</td><td class="sym">${r[1]}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>
  <h2>Unit conversions and traps</h2>
  <table><tbody>
  <tr><td><b>Concentration in Π = cRT</b></td><td>1 mol/L = 1000 mol/m³. Forgetting this gives an answer 1000× too small.</td></tr>
  <tr><td><b>Pressure</b></td><td>1 bar = 10⁵ Pa; 1 atm = 101 325 Pa; 1 mmHg = 133 Pa</td></tr>
  <tr><td><b>Energy</b></td><td>1 kcal = 4.184 kJ; 1 kBT = 4.11e-21 J = 2.48 kJ/mol; 1 eV = 1.602e-19 J</td></tr>
  <tr><td><b>Volume</b></td><td>1 L = 10⁻³ m³; 1 µm³ = 10⁻¹⁸ m³ = 10⁻¹⁵ L = 1 fL; 1 µl = 10⁻⁹ m³</td></tr>
  <tr><td><b>Radius vs diameter</b></td><td>Jurin uses the RADIUS; Poiseuille d⁴ uses the DIAMETER (or r⁴ with 8 instead of 128)</td></tr>
  <tr><td><b>Mass</b></td><td>1 Da = 1 g/mol; 100 kDa = 10⁵ g/mol</td></tr>
  <tr><td><b>Time</b></td><td>Keep generation time and elapsed time in the SAME unit in growth problems</td></tr>
  </tbody></table>`;
});

// ---------- Glossary ----------
page('glossary', 'Glossary', () => {
  const sorted = [...GLOSSARY].sort((a, b) => a[0].localeCompare(b[0]));
  return `<h1>Glossary</h1><p class="lead">${sorted.length} terms. Search above to jump straight to one.</p>
  <table><tbody>${sorted.map(g => `<tr id="g-${g[0].toLowerCase().replace(/[^a-z0-9]+/g, '-')}"><td style="width:22%"><b>${esc(g[0])}</b><br><span class="pill ${modClass(g[2])}">${g[2]}</span></td><td>${esc(g[1])}</td></tr>`).join('')}</tbody></table>`;
});

// ---------- Quiz ----------
let quizState = null;
page('quiz', 'Quiz mode', () => {
  return `<h1>Quiz mode</h1><p class="lead">All ${EXAMS.reduce((a, e) => a + e.qs.length, 0)} questions, shuffled, one at a time, with scoring. Good for the night before.</p>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
   <button class="ghost" data-quiz="all">All modules</button>
   ${['BIO1', 'BIO2', 'BIO3', 'BIO4', 'BIO5', 'BIO6'].map(m => `<button class="ghost" data-quiz="${m}">${m} only</button>`).join('')}
   <button class="ghost" data-quiz="calc">Numerical only</button>
  </div>
  <div id="quizbox"></div>`;
});

function startQuiz(filter) {
  let qs = [];
  EXAMS.forEach(e => e.qs.forEach((q, i) => qs.push({ ...q, eid: e.id, idx: i })));
  if (filter && filter !== 'all') qs = (filter === 'calc') ? qs.filter(q => q.calc) : qs.filter(q => q.mod === filter);
  for (let i = qs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[qs[i], qs[j]] = [qs[j], qs[i]]; }
  quizState = { qs, i: 0, right: 0, wrong: 0 };
  renderQuiz();
}
function renderQuiz() {
  const b = document.getElementById('quizbox'); if (!b || !quizState) return;
  const s = quizState;
  if (s.i >= s.qs.length) {
    b.innerHTML = `<div class="card"><h3>Done</h3><p>Score: <span class="ok">${s.right}</span> / ${s.qs.length} (${Math.round(100 * s.right / s.qs.length)} %)</p><button class="go" data-quiz="all">Again</button></div>`;
    return;
  }
  const q = s.qs[s.i];
  b.innerHTML = `<div style="color:var(--fg3);font-size:13px">Question ${s.i + 1} of ${s.qs.length} · ${q.eid}</div>${qCard('quiz', s.i, q)}
  <div class="scorebar"><span>Correct: <span class="ok">${s.right}</span></span><span>Wrong: <span class="no">${s.wrong}</span></span><span style="margin-left:auto"><button class="ghost" id="qnext">Next →</button></span></div>`;
}

// ===== search index =====
const INDEX = [];
function idx(page, anchor, title, body, tag) { INDEX.push({ page, anchor, title, raw: body, tag }); }
FORMULAS.forEach(f => idx('formulas', f.id, f.name, [f.tex, f.use, f.intuition, f.worked, ...f.vars.map(v => v.join(' '))].join(' · '), f.mod));
CALCS.forEach(c => idx('calcs', 'calc-' + c.id, 'Calculator: ' + c.name, c.why + ' · ' + c.formula + ' · ' + c.inputs.map(i => i.label).join(', '), c.mod));
Object.entries(THEORY).forEach(([k, v]) => v.sections.forEach((s, i) => idx('t' + k, k + '-s' + i, v.title.split('— ')[1] + ' → ' + s.h, s.b.join(' '), k)));
EXAMS.forEach(e => e.qs.forEach((q, i) => idx('exams', 'exq-' + e.id + '-' + i, e.id + ': ' + q.q.slice(0, 90), q.q + ' ' + q.o.join(' ') + ' ' + (q.ex || ''), q.mod)));
GLOSSARY.forEach(g => idx('glossary', 'g-' + g[0].toLowerCase().replace(/[^a-z0-9]+/g, '-'), g[0], g[1], g[2]));
CONSTANTS.forEach(c => idx('ref', null, c[0] + ' = ' + c[2], c[1] + ' ' + c[3], 'const'));
FACTS.forEach(f => idx('ref', null, f[0], f[1], 'number'));
AATABLE.forEach(a => idx('ref', null, a[2] + ' (' + a[0] + '/' + a[1] + ')', 'MW ' + a[3] + ' g/mol · ' + a[4] + ' · HP ' + a[5] + ' · ' + a[6] + ' codons', 'amino acid'));
EXAMTIPS.forEach(t => idx('home', null, 'Exam tactics: ' + t[0], t[1], 'tips'));
['BIO1','BIO2','BIO3','BIO4','BIO5','BIO6'].forEach(m => CLAIMS.filter(c => c.mod === m).forEach((c, i) =>
  INDEX.push({ page: 'claims', anchor: 'claim-' + m + '-' + i, title: 'True / false: ' + c.topic,
    raw: c.t.map(x => x[0]).join(' · ') + ' · FALSE: ' + c.f.map(x => x[0] + ' — ' + x[1]).join(' · ') + ' · ' + c.aliases.join(' '),
    tag: c.mod })));
QA.forEach((e, i) => INDEX.push({ page: 'qa', anchor: 'qa-' + i, title: e.q, raw: e.a + (e.x ? ' · ' + e.x : ''), tag: e.m || 'Q&A', qa: e, qi: i, weight: e.src === 'recipe' ? 0.82 : 1 }));
Object.entries(SLIDES).forEach(([m, ps]) => ps.forEach(p => {
  if (!p.t || p.t.length < 25) return;
  INDEX.push({ page: 'slides', anchor: null, title: m + ' slide ' + p.n + ': ' + p.h, raw: p.t, tag: m, slide: { mod: m, n: p.n } });
}));

const SEARCH_EXAMPLES = [
  ['"water" "density"', 'two words that must sit close together'],
  ['"density anomaly"', 'an exact phrase'],
  ['near:6 growth rate', 'within 6 words of each other'],
  ['antibiotic -biofilm', 'exclude a word'],
  ['entropy OR enthalpy', 'either word'],
  ['m/z', 'symbols work too']
];
function helpPanelHtml() {
  return `<div class="inner">
    <div class="counts">Search help — start typing to search, or tap an example</div>
    ${searchHelpHtml(true)}
    <div class="shelp" style="border-top:1px solid var(--line)">
      <b>Try one</b>
      <div class="exrow">${SEARCH_EXAMPLES.map(e => `<button class="ex" data-ex="${e[0].replace(/"/g, '&quot;')}"><code>${escHtml(e[0])}</code><span>${escHtml(e[1])}</span></button>`).join('')}</div>
    </div>
    <div class="shelp" style="border-top:1px solid var(--line)">
      <b>Keys</b> — <kbd>/</kbd> focus the search box · <kbd>Enter</kbd> open the top result · <kbd>Esc</kbd> close
    </div>
  </div>`;
}
function searchHelpHtml(open) {
  return `<div class="shelp">
   <b>Search syntax</b> — type several words; hits where they sit closest together rank first, and each result shows the matching sentence with your words highlighted.
   <table class="syntax"><tbody>
    <tr><td><code>water density</code></td><td>both words; hits where they sit close together rank highest</td></tr>
    <tr><td><code>"density anomaly"</code></td><td>exact phrase, the words in that order</td></tr>
    <tr><td><code>near:6 growth rate</code></td><td>only where the words are within 6 words of each other</td></tr>
    <tr><td><code>antibiotic -biofilm</code></td><td>must contain the first, must <i>not</i> contain the second</td></tr>
    <tr><td><code>entropy OR enthalpy</code></td><td>either word</td></tr>
    <tr><td><code>dens*</code></td><td>prefix wildcard (4+ letter words already match prefixes)</td></tr>
   </tbody></table>
   Plurals are matched automatically (<code>codon</code> finds <code>codons</code>), and related forms too
   (<code>tolerance</code> finds <code>tolerant</code>).
   <br><b>Spelling</b> — if a word appears nowhere in the material it is treated as a typo and the closest real
   words are searched instead (<code>osmisis</code> → <i>osmosis</i>). The substitution is always shown above the
   results, and a word that does occur is never changed.
  </div>`;
}

// ===== app =====
let current = 'home';
let SUPPRESS_HASH = false;
function go(id, anchor, fromHash) {
  current = id;
  if (!fromHash) {
    const want = '#' + id + (anchor ? '/' + anchor : '');
    if (location.hash !== want) { SUPPRESS_HASH = true; location.hash = want; setTimeout(() => SUPPRESS_HASH = false, 0); }
  }
  const p = PAGES.find(x => x.id === id) || PAGES[0];
  document.getElementById('main').innerHTML = p.render();
  if (p.after) p.after();
  // a way back to the answer you were reading, for when the browser's Back button is not to hand
  if (id !== 'assist' && LAST_ASSIST.html) {
    const bar = document.createElement('div');
    bar.className = 'backbar';
    bar.innerHTML = '<button class="ghost" data-go="assist">← back to your answer</button>';
    document.getElementById('main').prepend(bar);
  }
  [...document.querySelectorAll('#nav button')].forEach(b => b.classList.toggle('on', b.dataset.go === id));
  if (id === 'ref') buildCodonTable();
  let jumped = false;
  if (id === 'slides') { jumped = renderSlides(window.__slideJump); window.__slideJump = null; }
  if (anchor) { const n = document.getElementById(anchor); if (n) { scrollToEl(n); n.style.outline = '2px solid var(--acc)'; setTimeout(() => n.style.outline = '', 1600); } }
  else if (!jumped) window.scrollTo(0, 0);
}
function buildCodonTable() {
  const box = document.getElementById('codontable'); if (!box) return;
  const B = 'UCAG'; let h = '<table><thead><tr><th>1st</th>' + [...B].map(b => `<th>${b}</th>`).join('') + '<th>3rd</th></tr></thead><tbody>';
  for (const a of B) for (const c of B) {
    h += `<tr>${c === 'U' ? `<td rowspan="4" class="sym"><b>${a}</b></td>` : ''}`;
    for (const b of B) { const codon = a + b + c; const aa = C.AA_BY_CODON[codon]; h += `<td class="unit">${codon} <b style="color:var(--acc2)">${aa === '*' ? 'STOP' : C.AA3[aa]}</b>${codon === 'AUG' ? ' <span style="color:var(--warn)">START</span>' : ''}</td>`; }
    h += `<td class="sym">${c}</td></tr>`;
  }
  box.innerHTML = h + '</tbody></table>';
}
document.getElementById('nav').innerHTML = PAGES.map(p => `<button data-go="${p.id}">${p.label}</button>`).join('');

document.addEventListener('click', e => {
  const t = e.target.closest('[data-ent],[data-anchor],[data-go],[data-run],[data-opt],[data-goto],[data-quiz],[data-mode],[data-slidemod],[data-slidego],[data-qafilter],#qnext,#qarun,#qaclear');
  if (!t) return;
  if (t.dataset.ent !== undefined) { e.preventDefault(); goEntry(ASSIST_REFS[+t.dataset.ent]); return; }
  if (t.dataset.anchor && t.dataset.goto) { e.preventDefault(); const a = t.dataset.anchor; go(t.dataset.goto, a); setTimeout(() => { const el = document.getElementById(a); if (el) { el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); } }, 60); return; }
  if (t.dataset.go) { go(t.dataset.go); return; }
  if (t.dataset.slidemod) { slideMod = t.dataset.slidemod; go('slides'); return; }
  if (t.dataset.qafilter) { qaFilter = t.dataset.qafilter; go('qa'); return; }
  if (t.id === 'qarun') { e.preventDefault(); runAssistant(); return; }
  if (t.id === 'qaclear') { e.preventDefault(); document.getElementById('qa').value = ''; document.getElementById('qaout').innerHTML = ''; LAST_ASSIST = { q: '', html: '', refs: [] }; return; }
  if (t.dataset.slidego) { e.preventDefault(); const [m, n] = t.dataset.slidego.split(':'); slideMod = m; window.__slideJump = +n; go('slides'); return; }
  if (t.dataset.run) { e.preventDefault(); runCalc(t.dataset.run); return; }
  if (t.dataset.mode === 'quiz') { e.preventDefault(); go('quiz'); return; }
  if (t.dataset.quiz) { e.preventDefault(); if (current !== 'quiz') go('quiz'); startQuiz(t.dataset.quiz); return; }
  if (t.id === 'qnext') { e.preventDefault(); quizState.i++; renderQuiz(); return; }
  if (t.dataset.goto) { e.preventDefault(); const a = t.getAttribute('href').replace('#', ''); go(t.dataset.goto, a); return; }
  if (t.dataset.opt !== undefined) {
    const card = t.closest('[data-q]'); const ans = +t.dataset.ans; const chosen = +t.dataset.opt;
    if (card.dataset.done) return; card.dataset.done = '1';
    [...card.querySelectorAll('.qopts li')].forEach((li, j) => { if (j === ans) li.classList.add('right'); else if (j === chosen) li.classList.add('wrong'); });
    card.querySelector('.expl').classList.remove('hidden');
    if (quizState && current === 'quiz') { if (chosen === ans) quizState.right++; else quizState.wrong++; const sb = document.querySelector('.scorebar'); if (sb) sb.innerHTML = `<span>Correct: <span class="ok">${quizState.right}</span></span><span>Wrong: <span class="no">${quizState.wrong}</span></span><span style="margin-left:auto"><button class="ghost" id="qnext">Next →</button></span>`; }
  }
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter') && (e.metaKey || e.ctrlKey) && document.activeElement.id === 'qa') { e.preventDefault(); runAssistant(); return; }
  if (e.key === '/' && document.activeElement.id !== 'q' && document.activeElement.id !== 'qa') { e.preventDefault(); document.getElementById('q').focus(); }
  if (e.key === 'Escape' && document.activeElement.id === 'qa') return;
  if (e.key === 'Escape') { document.getElementById('q').value = ''; document.getElementById('results').classList.add('hidden'); document.getElementById('q').blur(); }
  if (e.key === 'Enter' && document.activeElement.id === 'q') { e.preventDefault(); openHit(lastHits[0]); }
});
let lastHits = [];
function renderResults(v) {
  const box = document.getElementById('results');
  if (v.length < 2) { box.classList.remove('hidden'); box.innerHTML = helpPanelHtml(); bindExamples(); return; }
  const { hits, q, partial, expansions } = runSearch(INDEX, v);
  lastHits = hits;
  box.classList.remove('hidden');
  const bits = [];
  if (q.near !== null) bits.push('within ' + q.near + ' words');
  if (q.mode === 'or') bits.push('any term');
  if (q.exclude.length) bits.push('excluding ' + q.exclude.map(x => x.terms.map(t => t.w).join(' ')).join(', '));
  if (partial) bits.push('no hit has every term — showing the closest partial matches');
  const spell = (expansions || []).map(e => '<b>' + esc(e.from) + '</b> → ' + e.to.map(w => '<i>' + esc(w) + '</i>').join(', ')).join(' · ');
  box.innerHTML = `<div class="inner">
    <div class="counts">${hits.length} result${hits.length === 1 ? '' : 's'}${bits.length ? ' · ' + bits.join(' · ') : ''} · Enter opens the first, Esc clears <button class="ghost tiny" id="syntaxbtn">syntax</button></div>
    ${spell ? `<div class="note warn" style="margin:0 0 8px">Not in your material, so it was searched as: ${spell}</div>` : ''}
    <div id="syntaxbox" class="hidden">${searchHelpHtml()}${`<div class="shelp" style="border-top:1px solid var(--line)"><b>Try one</b><div class="exrow">${SEARCH_EXAMPLES.map(e => `<button class="ex" data-ex="${e[0].replace(/"/g, '&quot;')}"><code>${escHtml(e[0])}</code><span>${escHtml(e[1])}</span></button>`).join('')}</div></div>`}</div>
    ${hits.map((h, i) => {
      const prox = proximityLabel(h);
      return `<div class="hit${h.e.slide ? ' slidehit' : ''}" data-hit="${i}">
        <div class="t">${h.e.slide ? '<span class="srcdot slide" title="from the lecture slides"></span>' : '<span class="srcdot" title="written for this companion"></span>'}${escHtml(h.e.title)} ${h.e.tag ? `<span class="pill ${modClass(h.e.tag)}">${escHtml(h.e.tag)}</span>` : ''} ${prox ? `<span class="prox">${prox}</span>` : ''}${h.total > 1 && h.matched < h.total ? `<span class="prox part">${h.matched}/${h.total} terms</span>` : ''}</div>
        <div class="s">${makeSnippet(h)}</div></div>`;
    }).join('') || `<div class="hit">No match. Try fewer or shorter words, or <code>term1 OR term2</code>.</div>${searchHelpHtml()}`}
  </div>`;
  const sb = document.getElementById('syntaxbtn');
  if (sb) sb.onclick = ev => { ev.stopPropagation(); document.getElementById('syntaxbox').classList.toggle('hidden'); bindExamples(); };
  [...box.querySelectorAll('.hit[data-hit]')].forEach((n, i) => n.onclick = () => openHit(hits[i]));
}
// Everything the assistant cites is clickable: each rendered card registers the index entry it
// came from, and clicking the card opens that entry on its own page.
let ASSIST_REFS = [];
let LAST_ASSIST = { q: '', html: '', refs: [] };
function refAttr(e) { if (!e) return ''; ASSIST_REFS.push(e); return ' data-ent="' + (ASSIST_REFS.length - 1) + '"'; }
function goEntry(e) {
  if (!e) return;
  if (e.slide) { slideMod = e.slide.mod; window.__slideJump = e.slide.n; go('slides'); return; }
  go(e.page, e.anchor || null);
  if (e.anchor) setTimeout(() => {
    const el = document.getElementById(e.anchor);
    if (el) { el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); }
  }, 60);
}
function openHit(h) {
  if (!h) return;
  const box = document.getElementById('results');
  box.classList.add('hidden'); document.getElementById('q').blur();
  if (h.e.slide) { slideMod = h.e.slide.mod; window.__slideJump = h.e.slide.n; go('slides'); return; }
  go(h.e.page, h.e.anchor);
  if (!h.e.anchor) {
    const needle = firstMatchWord(h);
    const second = h.lists.filter(l => l.length).length > 1 ? (h.toks[h.win.e] ? h.text.substr(h.toks[h.win.e].i, h.toks[h.win.e].len) : '') : '';
    setTimeout(() => {
      const nodes = document.querySelectorAll('#main td, #main li, #main .card, #main p');
      let target = null;
      for (const node of nodes) {
        const txt = node.textContent;
        if (needle && txt.toLowerCase().includes(needle.toLowerCase()) && (!second || txt.toLowerCase().includes(second.toLowerCase()))) { target = node; break; }
      }
      if (!target && needle) for (const node of nodes) if (node.textContent.toLowerCase().includes(needle.toLowerCase())) { target = node; break; }
      if (target) { target.scrollIntoView({ block: 'center' }); target.style.outline = '2px solid var(--acc)'; setTimeout(() => target.style.outline = '', 1800); }
    }, 60);
  }
}
function bindExamples() {
  [...document.querySelectorAll('#results .ex')].forEach(b => b.onclick = ev => {
    ev.stopPropagation();
    const q = document.getElementById('q');
    q.value = b.dataset.ex; q.focus(); renderResults(b.dataset.ex);
  });
}
document.getElementById('q').addEventListener('input', e => renderResults(e.target.value.trim()));
document.getElementById('q').addEventListener('focus', e => renderResults(e.target.value.trim()));
document.getElementById('q').addEventListener('click', e => { e.stopPropagation(); renderResults(e.target.value.trim()); });
document.addEventListener('click', e => { if (!e.target.closest('#results') && !e.target.closest('.searchwrap')) document.getElementById('results').classList.add('hidden'); });

// Back/forward in the browser walk the pages you visited; a hash in the URL is a deep link.
function routeFromHash() {
  const raw = (location.hash || '').replace(/^#/, '');
  if (!raw) { go('home', null, true); return; }
  const [id, anchor] = raw.split('/');
  if (PAGES.some(p => p.id === id)) go(id, anchor || null, true);
}
window.addEventListener('hashchange', () => { if (!SUPPRESS_HASH) routeFromHash(); });
if (location.hash) routeFromHash(); else go('home');
