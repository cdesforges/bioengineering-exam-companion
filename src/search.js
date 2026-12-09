// ===== smart search engine: phrases, proximity ranking, boolean operators =====
// Query syntax:
//   water density          → both terms, ranked by how close together they appear
//   "water" "density"      → same (quotes around single words are just terms)
//   "density anomaly"      → exact phrase (consecutive words)
//   near:8 water density   → only hits where the terms are within 8 words of each other
//   water OR ice           → either term
//   antibiotic -biofilm    → must contain antibiotic, must NOT contain biofilm
//   dens*                  → prefix wildcard (also applied automatically for 4+ letter terms)

const TOKEN_RE = /[\p{L}\p{N}][\p{L}\p{N}/^_+.-]*/gu;

function stem(w) {
  if (w.length > 4) {
    if (w.endsWith('ies')) return w.slice(0, -3) + 'y';
    if (w.endsWith('sses') || w.endsWith('shes') || w.endsWith('ches') || w.endsWith('xes')) return w.slice(0, -2);
    if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is')) return w.slice(0, -1);
  }
  return w;
}

function tokenize(text) {
  const out = []; let m;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(text)) !== null) {
    let t = m[0].toLowerCase().replace(/[.\-+]+$/, '');
    if (!t) continue;
    out.push({ t, s: stem(t), i: m.index, len: m[0].length });
  }
  return out;
}

// 2 = strong (exact / plural / prefix), 1 = weak (same word family), 0 = no match
function matchStrength(tok, term) {
  if (tok.t === term.w) return 2;
  if (term.pre) return (tok.t.startsWith(term.w) || tok.s.startsWith(term.w)) ? 2 : 0;
  if (tok.s === term.s) return 2;
  if (term.w.length >= 4 && (tok.t.startsWith(term.w) || tok.s.startsWith(term.s))) return 2;
  // word family: diffusion/diffusive, tolerant/tolerance, resistant/resistance
  const a = tok.t, b = term.w, min = Math.min(a.length, b.length);
  if (min >= 4) {
    let i = 0; while (i < min && a[i] === b[i]) i++;
    if (i >= 4 && i / min >= 0.7) return 1;
  }
  return 0;
}
function termMatches(tok, term) { return matchStrength(tok, term) > 0; }

function mkTerm(w) {
  w = w.toLowerCase();
  const pre = w.endsWith('*');
  if (pre) w = w.slice(0, -1);
  return { w, s: stem(w), pre };
}

// ---- query parser ----
function parseQuery(raw) {
  const q = { clauses: [], exclude: [], near: null, mode: 'and', ok: false };
  let s = raw.trim();
  const nearM = /(?:^|\s)(?:near|within|~):?(\d+)(?=\s|$)/i.exec(s);
  if (nearM) { q.near = Math.max(1, Math.min(200, parseInt(nearM[1], 10))); s = s.replace(nearM[0], ' '); }
  if (/\bOR\b/.test(s)) q.mode = 'or';
  s = s.replace(/\bOR\b/g, ' ');

  const parts = s.match(/-?"[^"]*"|-?\S+/g) || [];
  for (let p of parts) {
    let neg = false;
    if (p.startsWith('-')) { neg = true; p = p.slice(1); }
    let phrase = false;
    if (p.startsWith('"')) { phrase = true; p = p.replace(/^"|"$/g, ''); }
    const words = (p.match(TOKEN_RE) || []).map(w => w.toLowerCase());
    if (!words.length) continue;
    const terms = words.map(mkTerm);
    if (neg) q.exclude.push({ terms, phrase: words.length > 1 });
    else q.clauses.push({ terms, phrase: phrase && words.length > 1, quoted: phrase, text: words.join(' ') });
  }
  q.ok = q.clauses.length > 0;
  return q;
}

// positions (token indices) where a clause matches
function clauseHits(toks, clause) {
  const hits = [];
  const n = clause.terms.length;
  if (clause.phrase || n > 1 && clause.quoted) {
    for (let i = 0; i + n <= toks.length; i++) {
      let ok = true, w = 2;
      for (let k = 0; k < n; k++) { const m = matchStrength(toks[i + k], clause.terms[k]); if (!m) { ok = false; break; } w = Math.min(w, m); }
      if (ok) hits.push({ start: i, end: i + n - 1, w });
    }
  } else {
    // unquoted multi-word clause behaves as separate terms handled by caller; here single term
    for (let i = 0; i < toks.length; i++) {
      let m = matchStrength(toks[i], clause.terms[0]);
      if (!m && clause.alt) { for (const a of clause.alt) { const ma = matchStrength(toks[i], a); if (ma) { m = 1; break; } } }
      if (m) hits.push({ start: i, end: i, w: m });
    }
  }
  return hits;
}

// smallest window (in tokens) covering at least one hit of every clause
function bestWindow(lists) {
  const merged = [];
  lists.forEach((l, ci) => l.forEach(h => merged.push({ ci, start: h.start, end: h.end })));
  merged.sort((a, b) => a.start - b.start);
  const need = lists.length;
  const count = new Array(need).fill(0);
  let have = 0, lo = 0, best = null;
  for (let hi = 0; hi < merged.length; hi++) {
    if (count[merged[hi].ci]++ === 0) have++;
    while (have === need) {
      let s = merged[lo].start, e = merged[hi].end;
      for (let k = lo; k <= hi; k++) e = Math.max(e, merged[k].end);
      const span = e - s;
      if (!best || span < best.span) best = { span, s, e, items: merged.slice(lo, hi + 1) };
      if (--count[merged[lo].ci] === 0) have--;
      lo++;
    }
  }
  return best;
}

function buildSearchable(entry) {
  const text = entry.title + ' · ' + (entry.tag || '') + ' · ' + entry.raw;
  const toks = tokenize(text);
  const titleEnd = tokenize(entry.title).length;
  return { text, toks, titleEnd };
}


// ===== typo tolerance =======================================================
// A query word that appears NOWHERE in the material is almost certainly a misspelling, so it is
// replaced by the closest words that do appear ("osmisis" → osmosis, osmotic). A word that does
// occur is never fuzzed, so correct spellings behave exactly as before. Fuzzy matches score lower
// than exact ones, and the page always reports what it substituted.
let VOCAB = null;
function buildVocab(index) {
  const freq = new Map();
  const add = (txt, w) => {
    const ws = String(txt || '').toLowerCase().match(TOKEN_RE) || [];
    for (const t of ws) if (t.length >= 4 && t.length <= 24 && /^[a-zµ]+$/.test(t)) freq.set(t, (freq.get(t) || 0) + w);
  };
  for (const e of index) { add(e.title, 3); add(e.raw, 1); }
  const byLen = new Map();
  for (const w of freq.keys()) { const L = w.length; if (!byLen.has(L)) byLen.set(L, []); byLen.get(L).push(w); }
  // A word seen only once, and only in OCR'd slide text, may itself be a scanning error, so it does
  // not count as "known" — otherwise a typo that happens to appear in the OCR blocks its own correction.
  return { has: w => (freq.get(w) || 0) >= 2, freq, byLen, size: freq.size, _for: index };
}
// Damerau–Levenshtein with an early exit once the distance exceeds max
function editDistance(a, b, max) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const n = a.length, m = b.length;
  let prev2 = null, prev = new Array(m + 1), cur = new Array(m + 1);
  for (let j = 0; j <= m; j++) prev[j] = j;
  for (let i = 1; i <= n; i++) {
    cur[0] = i;
    let best = cur[0];
    const lo = Math.max(1, i - max - 1), hi = Math.min(m, i + max + 1);
    for (let j = 1; j <= m; j++) {
      if (j < lo || j > hi) { cur[j] = max + 1; continue; }
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < best) best = v;
    }
    if (best > max) return max + 1;
    prev2 = prev; prev = cur; cur = new Array(m + 1);
  }
  return prev[m];
}
function suggestWords(term, vocab, limit) {
  const L = term.length;
  if (L < 4 || !/^[a-zµ]+$/.test(term)) return [];
  const maxD = L <= 6 ? 1 : 2;
  const out = [];
  for (let l = Math.max(4, L - maxD); l <= L + maxD; l++) {
    const bucket = vocab.byLen.get(l);
    if (!bucket) continue;
    for (const w of bucket) {
      if (w === term) continue;
      // cheap pre-filter: the first letter must survive, or be part of a transposition
      if (w[0] !== term[0] && w[0] !== term[1] && w[1] !== term[0]) continue;
      // A real word that simply is not in the course ("stirring") must not be "corrected" into an
      // unrelated one ("starting"). Demanding a shared three-letter opening keeps genuine
      // misspellings (osmisis → osmosis) and rejects look-alikes that mean something else.
      let pre = 0; while (pre < 3 && pre < w.length && pre < term.length && w[pre] === term[pre]) pre++;
      if (pre < 3) continue;
      const d = editDistance(term, w, maxD);
      const f = vocab.freq.get(w) || 0;
      if (d <= maxD && f >= 2) out.push({ w, d, f });
    }
  }
  out.sort((x, y) => x.d - y.d || y.f - x.f || x.w.localeCompare(y.w));
  // keep only the best distance tier, so one clear correction is not diluted by worse guesses
  const best = out.length ? out[0].d : 0;
  return out.filter(x => x.d === best).slice(0, limit || 3);
}
function expandTypos(index, clauses) {
  const expansions = [];
  let any = false;
  for (const c of clauses) {
    if (c.phrase || c.terms.length !== 1) continue;
    const t = c.terms[0];
    if (t.pre || t.w.length < 4) continue;
    if (!VOCAB || VOCAB._for !== index) VOCAB = buildVocab(index);
    if (VOCAB.has(t.w) || VOCAB.has(t.s)) continue;        // a word that exists is never fuzzed
    const sug = suggestWords(t.w, VOCAB, 3);
    if (!sug.length) continue;
    c.alt = sug.map(x => mkTerm(x.w));
    expansions.push({ from: t.w, to: sug.map(x => x.w) });
    any = true;
  }
  return any ? expansions : null;
}

function runSearch(index, raw) {
  const q = parseQuery(raw);
  if (!q.ok) return { hits: [], q };

  // split unquoted multi-word input into individual term clauses
  const clauses = [];
  for (const c of q.clauses) {
    if (c.phrase) clauses.push(c);
    else c.terms.forEach((t, i) => clauses.push({ terms: [t], phrase: false, quoted: c.quoted, text: c.terms[i].w }));
  }
  const expansions = expandTypos(index, clauses);

  const out = [];
  const scan = (mode) => {
  out.length = 0;
  for (const e of index) {
    if (!e._s) e._s = buildSearchable(e);
    const { toks, titleEnd, text } = e._s;

    // exclusions
    let skip = false;
    for (const x of q.exclude) {
      const hs = clauseHits(toks, { terms: x.terms, phrase: x.phrase, quoted: x.phrase });
      const any = x.phrase ? hs.length : x.terms.some(t => toks.some(tk => termMatches(tk, t)));
      if (any) { skip = true; break; }
    }
    if (skip) continue;

    const lists = clauses.map(c => clauseHits(toks, c));
    const matched = lists.filter(l => l.length).length;
    if (mode === 'and' && matched < clauses.length) continue;
    if (matched === 0) continue;

    const present = lists.filter(l => l.length);
    const win = present.length ? bestWindow(present) : null;
    if (q.near !== null && win && present.length > 1 && win.span > q.near) continue;

    // --- scoring ---
    let score = 0;
    lists.forEach((l, i) => {
      if (!l.length) return;
      const strong = l.some(h => h.w === 2);
      const inTitle = l.some(h => h.start < titleEnd && h.w === 2) || (!strong && l.some(h => h.start < titleEnd));
      score += (inTitle ? 16 : 7) * (strong ? 1 : 0.55);
      if (clauses[i].phrase) score += 10;
      score += Math.min(4, l.length - 1);
    });
    score += 9 * matched;
    if (present.length > 1 && win) {
      const span = Math.max(0, win.span - (present.length - 1));
      score += 30 * Math.exp(-span / 10);                       // proximity bonus
      if (win.e < titleEnd) score += 18;                        // all terms inside the title
    }
    // an exact or near-exact title match is what the person meant
    const qn = String(raw || '').toLowerCase().replace(/["\-]/g, ' ').replace(/\W+/g, ' ').trim();
    const tn = String(e.title || '').toLowerCase().replace(/\W+/g, ' ').trim();
    if (qn && tn) {
      if (tn === qn) score += 120;
      else if (tn.startsWith(qn) || tn === 'what is ' + qn || tn === 'what is a ' + qn || tn === 'what is an ' + qn) score += 60;
    }
    if (e.weight) score *= e.weight;
    out.push({ e, score, win, lists, clauses, titleEnd, text, toks, matched, total: clauses.length });
  }
  };
  scan(q.mode);
  let partial = false;
  if (!out.length && clauses.length > 1 && q.mode === 'and') { scan('or'); partial = out.length > 0; }
  out.sort((a, b) => (b.matched - a.matched) || (b.score - a.score));
  return { hits: out.slice(0, 50), q, clauses, partial, expansions };
}

// snippet centred on the best window, with every matched token highlighted
function makeSnippet(hit, width) {
  width = width || 260;
  const { text, toks, win, lists } = hit;
  const marks = [];
  lists.forEach(l => l.forEach(h => { for (let k = h.start; k <= h.end; k++) if (toks[k]) marks.push(k); }));
  const markSet = new Set(marks);
  let from = 0, to = text.length;
  if (win && toks[win.s]) {
    const cs = toks[win.s].i, ce = toks[win.e].i + toks[win.e].len;
    const pad = Math.max(40, (width - (ce - cs)) / 2);
    from = Math.max(0, cs - pad); to = Math.min(text.length, ce + pad);
  } else to = Math.min(text.length, width);
  if (from > 0) { const sp = text.indexOf(' ', from); if (sp > -1 && sp < from + 20) from = sp + 1; }
  if (to < text.length) { const sp = text.lastIndexOf(' ', to); if (sp > from + 20) to = sp; }

  let html = '', cur = from;
  const inRange = [...markSet].filter(i => toks[i] && toks[i].i >= from && toks[i].i < to).sort((a, b) => a - b);
  for (const i of inRange) {
    const t = toks[i];
    if (t.i < cur) continue;
    html += escHtml(text.slice(cur, t.i)) + '<mark>' + escHtml(text.substr(t.i, t.len)) + '</mark>';
    cur = t.i + t.len;
  }
  html += escHtml(text.slice(cur, to));
  return (from > 0 ? '… ' : '') + html + (to < text.length ? ' …' : '');
}

function escHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

// first matched word, used to scroll to the right spot on a page without an anchor
function firstMatchWord(hit) {
  if (!hit.win || !hit.toks[hit.win.s]) return '';
  return hit.text.substr(hit.toks[hit.win.s].i, hit.toks[hit.win.s].len);
}
function proximityLabel(hit) {
  const present = hit.lists.filter(l => l.length).length;
  if (present < 2 || !hit.win) return '';
  const gap = Math.max(0, hit.win.span - (present - 1));
  if (gap === 0) return 'adjacent';
  if (gap <= 3) return gap + ' word' + (gap === 1 ? '' : 's') + ' apart';
  if (gap <= 25) return gap + ' words apart';
  return 'same section';
}
