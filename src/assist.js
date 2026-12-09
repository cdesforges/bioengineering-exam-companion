// ===== Offline exam assistant =====
// Paste a question → it parses the numbers and sequences, picks the right calculators,
// pre-fills and runs them, finds near-identical past-exam questions, pulls supporting
// passages from the slides/theory, and checks which of your options the numbers match.
// Everything is deterministic and local — no model, no network.

const SUP = { '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+' };
const NUMWORDS = { one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10,
  eleven:11, twelve:12, fifteen:15, twenty:20, thirty:30, forty:40, fifty:50, hundred:100 };
function normalizeNumbers(s) {
  s = s.replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/(\d),(?=\d{3}\D)/g, '$1');   // 68,970 → 68970
  s = s.replace(/\ba?\s*single\s+(?=[a-z])/gi, '1 ').replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty)\b(?=\s+[a-zµ])/gi,
    (m, w) => String(NUMWORDS[w.toLowerCase()]));                                     // "five different variants" → 5
  s = s.replace(/(\d+(?:\.\d+)?)\s*(thousand|million|billion|trillion)\b/gi,
    (m, n, w) => String(+n * ({ thousand:1e3, million:1e6, billion:1e9, trillion:1e12 })[w.toLowerCase()]));
  s = s.replace(/\bone in a million\b/gi, '1e-6').replace(/\bone in a thousand\b/gi, '1e-3')
       .replace(/\bone in ten thousand\b/gi, '1e-4').replace(/\bone in (\d+)\b/gi, (m, n) => String(1 / (+n)));
  s = s.replace(/(\d)([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/g, (m, d, sup) => d + '^' + [...sup].map(c => SUP[c]).join(''));
  s = s.replace(/(\d)\s*[·*x×]\s*10\s*\^?\s*([-+]?\d+)/gi, (m, a, b) => a + 'e' + b);
  s = s.replace(/\b10\s*\^\s*([-+]?\d+)/g, (m, b) => '1e' + b);
  s = s.replace(/\b10(-\d{1,2})\b/g, (m, b) => '1e' + b);   // OCR "10-3" meaning 10^-3
  s = s.replace(/(\d)\s*e\s*([-+]?\d+)/gi, '$1e$2');
  s = s.replace(/(\d)(-\d{1,2})\b(?=\s*(?:Pa|m|s|M|mol|J|V|F|L|g)\b)/g, '$1e$2'); // OCR "10-3 Pa s"
  return s;
}
// unit string → [dimension, factor to the canonical unit of that dimension]
const UNITS = {
  'm':['length',1],'metre':['length',1],'meter':['length',1],'cm':['length',1e-2],'mm':['length',1e-3],
  'µm':['length',1e-6],'um':['length',1e-6],'μm':['length',1e-6],'nm':['length',1e-9],'pm':['length',1e-12],'km':['length',1e3],'å':['length',1e-10],
  's':['time',1],'sec':['time',1],'second':['time',1],'seconds':['time',1],'ms':['time',1e-3],'µs':['time',1e-6],'us':['time',1e-6],'ns':['time',1e-9],
  'min':['time',60],'mins':['time',60],'minute':['time',60],'minutes':['time',60],'h':['time',3600],'hr':['time',3600],'hour':['time',3600],'hours':['time',3600],
  'day':['time',86400],'days':['time',86400],'year':['time',3.156e7],'years':['time',3.156e7],
  'm':['length',1],
  'mol/l':['conc',1],'mol/L':['conc',1],'M':['conc',1],'mM':['conc',1e-3],'µM':['conc',1e-6],'uM':['conc',1e-6],'nM':['conc',1e-9],'pM':['conc',1e-12],'fM':['conc',1e-15],
  'mol/m3':['conc',1e-3],'mol/m³':['conc',1e-3],'osm':['conc',1],'osmol/l':['conc',1],
  'mol':['amount',1],'mmol':['amount',1e-3],'µmol':['amount',1e-6],'umol':['amount',1e-6],'nmol':['amount',1e-9],'moles':['amount',1],
  'g':['mass',1],'kg':['mass',1e3],'mg':['mass',1e-3],'µg':['mass',1e-6],'ug':['mass',1e-6],'ng':['mass',1e-9],'ton':['mass',1e6],'tons':['mass',1e6],'tonne':['mass',1e6],
  'Da':['molar_mass',1],'kDa':['molar_mass',1e3],'da':['molar_mass',1],'kda':['molar_mass',1e3],'g/mol':['molar_mass',1],'kg/mol':['molar_mass',1e3],
  'Pa':['pressure',1],'kPa':['pressure',1e3],'MPa':['pressure',1e6],'bar':['pressure',1e5],'mbar':['pressure',1e2],'atm':['pressure',101325],'mmHg':['pressure',133.3],
  'L':['volume',1],'l':['volume',1],'ml':['volume',1e-3],'mL':['volume',1e-3],'µl':['volume',1e-6],'ul':['volume',1e-6],'nl':['volume',1e-9],'fl':['volume',1e-15],'m^3':['volume',1e3],'cm^3':['volume',1e-3],'µm^3':['volume',1e-15],'m3':['volume',1e3],'m³':['volume',1e3],'µm3':['volume',1e-15],'µm³':['volume',1e-15],'cm3':['volume',1e-3],'cm³':['volume',1e-3],
  'J':['energy',1],'MJ':['energy',1e6],'kJ':['energy',1e3],'mJ':['energy',1e-3],'nJ':['energy',1e-9],'GJ':['energy',1e9],'kcal':['energy',4184],'cal':['energy',4.184],'ev':['energy',1.602e-19],
  'kJ/mol':['energy_molar',1],'kj/mol':['energy_molar',1],'J/mol':['energy_molar',1e-3],'kcal/mol':['energy_molar',4.184],'kBT':['energy_molar',2.479],'kbT':['energy_molar',2.479],
  'V':['voltage',1],'mV':['voltage',1e-3],'kV':['voltage',1e3],
  'F':['capacitance',1],'µF':['capacitance',1e-6],'uF':['capacitance',1e-6],'nF':['capacitance',1e-9],'pF':['capacitance',1e-12],
  'µf/cm2':['cap_area',1],'µf/cm²':['cap_area',1],'uf/cm2':['cap_area',1],
  'Pa s':['viscosity',1],'Pa·s':['viscosity',1],'pa s':['viscosity',1],'mPa s':['viscosity',1e-3],'mPa·s':['viscosity',1e-3],'mPas':['viscosity',1e-3],'cP':['viscosity',1e-3],'cp':['viscosity',1e-3],
  'K':['temp',1],'°C':['temp_c',1],'°c':['temp_c',1],
  'm/s':['velocity',1],'µm/s':['velocity',1e-6],'um/s':['velocity',1e-6],'mm/s':['velocity',1e-3],'cm/s':['velocity',1e-2],'nm/s':['velocity',1e-9],'km/h':['velocity',1/3.6],
  's⁻¹':['rate',1],'s^-1':['rate',1],'h⁻¹':['rate',1/3600],'h^-1':['rate',1/3600],'aa/s':['rate',1],'nt/s':['rate',1],'1/s':['rate',1],'s-1':['rate',1],'s^-1':['rate',1],'hz':['rate',1],'1/h':['rate',1/3600],'h-1':['rate',1/3600],
  'kg/m^3':['density',1],'g/cm^3':['density',1000],'kg/m3':['density',1],'kg/m³':['density',1],'kg/l':['density',1000],'g/cm3':['density',1000],'g/cm³':['density',1000],'g/ml':['density',1000],
  'n/m':['surface_tension',1],'mn/m':['surface_tension',1e-3],
  'cells/ml':['cells',1],'cells/l':['cells',1e-3],'cfu/ml':['cells',1],
  'bp':['count',1],'base pairs':['count',1],'bases':['count',1],'nt':['count',1],'nucleotides':['count',1],'aa':['count',1],'amino acids':['count',1],'amino acid':['count',1],'amino-acid':['count',1],'amino-acids':['count',1],'position':['count',1],'base pair':['count',1],'nucleotide':['count',1],'residue':['count',1],'codons':['count',1],'residues':['count',1],'characters':['count',1],'character':['count',1],'letters':['count',1],'symbols':['count',1],'genes':['count',1],'proteins':['count',1],'molecules':['count',1],'copies':['count',1],'transcripts':['count',1],'ribosomes':['count',1],'cycles':['count',1],'alleles':['count',1],'positions':['count',1],'vials':['count',1],'residue':['count',1],'conformations':['count',1],'conformation':['count',1],'states':['count',1],'state':['count',1],'accessible':['count',1],'couplings':['count',1],'coupling':['count',1],'steps':['count',1],'step':['count',1],'variants':['count',1],'variant':['count',1],'templates':['count',1],'template':['count',1],'alleles':['count',1],'taxa':['count',1],'species':['count',1],'doublings':['count',1],'generations':['count',1],
  '%':['percent',0.01],
  'm^2/s':['diffusion',1],'µm^2/s':['diffusion',1e-12],'cm^2/s':['diffusion',1e-4],'m2/s':['diffusion',1],'m²/s':['diffusion',1],'µm2/s':['diffusion',1e-12],'µm²/s':['diffusion',1e-12],'cm2/s':['diffusion',1e-4],
  'm3/s':['flow',1],'m³/s':['flow',1],'µl/s':['flow',1e-9],'ml/s':['flow',1e-6],'l/s':['flow',1e-3],
  'N':['force',1],'pN':['force',1e-12],'fN':['force',1e-15],'nN':['force',1e-9],
  'W':['power',1],'mW':['power',1e-3],'kW':['power',1e3],
  'bytes':['data',1],'byte':['data',1],'kb':['data',1e3],'mb':['data',1e6],'gb':['data',1e9],'tb':['data',1e12],'bit':['data',0.125],'bits':['data',0.125]
};
const UNIT_KEYS = Object.keys(UNITS).sort((a, b) => b.length - a.length);
const PHRASES = [
  [/^(?:bacteria|bacterial cells|cells?|organisms?|CFU|colonies|copies|molecules|viruses|virions|particles|spores)\s*(?:per|\/)\s*(?:ml|mL|millilitre|milliliter)\b/i, 'cells', 1],
  [/^(?:bacteria|bacterial cells|cells?|organisms?|CFU|colonies|copies|molecules|viruses|virions|particles|spores)\s*(?:per|\/)\s*(?:L|l|litre|liter)\b/i, 'cells', 1e-3],
  [/^(?:bacteria|bacterial cells|cells?|organisms?|CFU|colonies|copies|molecules|viruses|virions|particles)\s*(?:per|\/)\s*(?:µl|ul|microlitre|microliter)\b/i, 'cells', 1e3],
  [/^(?:amino acids?|aa|residues?|nt|nucleotides?|bases?|bp|codons?|peptide bonds?)\s*(?:per|\/)\s*(?:s\b|sec\b|second)/i, 'rate', 1],
  [/^(?:amino acids?|aa|residues?|nt|nucleotides?|bases?|bp|codons?)\s*(?:per|\/)\s*(?:min\b|minute)/i, 'rate', 1 / 60],
  [/^(µm|um|nm|mm|cm|m)\s*(?:per|\/)\s*(?:s\b|sec\b|second)/i, 'velocity', m => ({ 'µm':1e-6, um:1e-6, nm:1e-9, mm:1e-3, cm:1e-2, m:1 })[m[1].toLowerCase() === 'um' ? 'um' : m[1]] || 1],
  [/^(mol|moles?|mmol|µmol|nmol)\s*(?:per|\/)\s*(?:L|l|litre|liter|dm3)\b/i, 'conc', m => ({ mol:1, mole:1, moles:1, mmol:1e-3, 'µmol':1e-6, nmol:1e-9 })[m[1].toLowerCase()] || 1],
];

const CANON = { length:'m', time:'s', conc:'mol/L', amount:'mol', mass:'g', molar_mass:'g/mol', pressure:'Pa', volume:'L',
  energy:'J', energy_molar:'kJ/mol', voltage:'V', capacitance:'F', cap_area:'µF/cm²', viscosity:'Pa·s', temp:'K', temp_c:'°C',
  velocity:'m/s', rate:'1/s', density:'kg/m³', surface_tension:'N/m', cells:'cells/ml', count:'', percent:'', diffusion:'m²/s', flow:'m³/s', force:'N', power:'W', data:'B' };

function parseQuantities(raw) {
  const text = normalizeNumbers(raw);
  const out = [];
  const re = /([-+]?\d+(?:[.,]\d+)?(?:e[-+]?\d+)?)\s*([^\s,.;:()?]*(?:\s?\/\s?[A-Za-zµ°^²³]+)?)/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    const val = parseFloat(m[1].replace(',', '.'));
    if (!isFinite(val)) continue;
    let tail = (m[2] || '').replace(/[.,;:)]+$/, '');
    let unit = null, dim = null, factor = 1;
    const resolve = (t) => {
      if (UNITS[t]) return [t, ...UNITS[t]];                                  // exact, case-sensitive
      const ci = UNIT_KEYS.find(k => k.toLowerCase() === t.toLowerCase());     // then case-insensitive
      if (ci) return [ci, ...UNITS[ci]];
      return null;
    };
    // two-word units first (Pa s, base pairs, cells/ml …)
    const ahead = text.slice(m.index + m[1].length, m.index + m[1].length + 42).replace(/^\s+/, '');
    let r = null;
    // compound phrases: "2e8 bacteria per ml", "18 amino acids per second", "45 µm per s"
    for (const [rx, pd, pf] of PHRASES) {
      const mm = rx.exec(ahead);
      if (mm) { r = [mm[0].trim(), pd, (typeof pf === 'function' ? pf(mm) : pf)]; tail = mm[0].trim(); break; }
    }
    if (!r) for (const k of ['mPa s','mPa·s','Pa s','Pa·s','pa s','base pairs','amino acids','amino acid','amino-acid','µm/s','mm/s','m/s','cm/s','cells/ml','cells/mL','mol/L','mol/l','kJ/mol','kj/mol','g/mol','µF/cm2','µF/cm²','m2/s','m²/s','µm2/s','µm²/s','µl/s','ml/s','aa/s','nt/s']) {
      if (UNITS[k] && ahead.toLowerCase().startsWith(k.toLowerCase())) { r = [k, ...UNITS[k]]; tail = k; break; }
    }
    if (!r && tail) r = resolve(tail);
    if (!r && tail.length > 1) r = resolve(tail.replace(/[^\w/^²³µ°·]/g, ''));
    if (!r) {   // unit a word or two later: "5e9 yeast cells/ml", "148 characters"
      const words = ahead.split(/\s+/).slice(0, 3);
      for (let w = 0; w < words.length && !r; w++) {
        const cand = words[w].replace(/[.,;:)?]+$/, '');
        if (!cand) continue;
        const two = words.slice(w, w + 2).join(' ').replace(/[.,;:)?]+$/, '');
        if (UNITS[two]) { r = [two, ...UNITS[two]]; tail = two; break; }
        const rr = resolve(cand);
        if (rr && !['length','mass','time','conc'].includes(rr[1])) { r = rr; tail = cand; }
        else if (rr && w === 0) { r = rr; tail = cand; }
      }
    }
    if (r) { unit = tail; dim = r[1]; factor = r[2]; }
    const before = text.slice(Math.max(0, m.index - 70), m.index).toLowerCase();
    const after = text.slice(m.index, Math.min(text.length, m.index + 46)).toLowerCase();
    let v = dim ? val * factor : val;
    if (dim === 'energy' && /\bper mole\b|\ba mole\b|\bmol(e|es)?\b|\/mol/.test(before + ' ' + after)) { dim = 'energy_molar'; v = val * factor / 1000; }
    out.push({ raw: m[0].trim(), value: val, unit: unit || '', dim, v, ctx: before, ctxAfter: after, idx: m.index, end: m.index + m[0].length });
  }
  // a bare number takes the unit of the number it is compared with: "from 2e5 to 4e8 cells/ml", "between 20 and 60 mV"
  for (let i = 0; i < out.length - 1; i++) {
    const a = out[i], b = out[i + 1];
    if (a.dim || !b.dim) continue;
    const between = text.slice(a.idx, b.idx).replace(/^[-+\d.,eE]+/, '');
    if (between.length <= 14 && /^\s*(?:to|and|–|-|up to|through|…)\s*$/i.test(between.replace(/\s+/g, ' '))) {
      a.dim = b.dim; a.unit = b.unit; a.v = a.value * (b.v / b.value); a.inherited = true;
    }
  }
  return out;
}

function pickQ(qs, dim, near, mode, strict) {
  let cands = qs.filter(q => q.dim === dim);
  if (!cands.length) return null;
  if (near && near.length) {
    const scored = cands.map(q => {
      let s = 0;
      near.forEach((w, i) => {
        const rx = new RegExp('(^|[^a-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)', 'i');
        const rank = near.length - i;
        // nearest occurrence wins: a cue right beside the number beats the same word further back
        let d = Infinity;
        const mb = rx.exec(q.ctx);
        if (mb) { let last = mb, mm; const g = new RegExp(rx.source, 'gi'); while ((mm = g.exec(q.ctx))) last = mm; d = q.ctx.length - (last.index + last[0].length); }
        const ma = rx.exec(q.ctxAfter);
        if (ma) d = Math.min(d, ma.index);
        if (d === Infinity) return;
        s += rank * (d <= 14 ? 3 : d <= 32 ? 2 : 1);
      });
      return { q, s };
    }).sort((a, b) => b.s - a.s);
    if (scored[0].s > 0) return scored[0].q;
  }
  if (typeof mode === 'number') return cands[mode] || null;
  if (strict) return null;
  if (mode === 'max') return cands.reduce((a, b) => b.v > a.v ? b : a);
  if (mode === 'min') return cands.reduce((a, b) => b.v < a.v ? b : a);
  if (mode === 'last') return cands[cands.length - 1];
  return cands[0];
}

// --- sequence detection ---
function detectSequences(text) {
  const res = { dna: [], rna: [], peptide: [], hp: [] };
  const words = text.replace(/\s+/g, ' ').match(/[A-Z][A-Z \t]{3,}/g) || [];
  const compact = text.toUpperCase().match(/(?:[ACGTU]{3,}[\s]?){2,}|[ACGTU]{6,}/g) || [];
  for (let c of compact) {
    const s = c.replace(/\s+/g, '');
    if (s.length < 6) continue;
    if (/^[ACGU]+$/.test(s) && s.includes('U')) res.rna.push(s);
    else if (/^[ACGT]+$/.test(s)) res.dna.push(s);
  }
  const hp = text.toUpperCase().match(/\b[HP]{6,}\b/g) || [];
  hp.forEach(h => { if (/H/.test(h) && /P/.test(h)) res.hp.push(h); });
  const ABBR = new Set(['DNA','RNA','ATP','ADP','AMP','GTP','GDP','PCR','HP','MW','LD','SNP','EPS','CAS','NADH','IDP','IDR','PDB','CNN','RNN','MLP','PCA','AI','ML','DL','EC','KD','PH','NA','SI','CRISPR','MRNA','TRNA','RRNA','GFP','IGG','MHC','TCR','HIV','PET','ALE','GWAS','LLPS','PTM','FDA','WHO','NIH','DTU','CASP','ELISA','KCAT','CAT','ID','IT','AT','IN','AS','IS','AN','A','I','ALL','AND','CELL','CAN','MAC','PLAN','TRAIN','GAIN','NET','SIM','WILD','FAST','LAST','MAIN','SAME','SEE','SET','LIKE','MAKE','TIME','NAME','FILE','SITE','SIZE','STATE','LEVEL','HIGH','LARGE','SMALL','WATER','BAR','KIT','MIN','MAX','AVG','NM','PM','FM']);
  const pep = text.match(/\b[ACDEFGHIKLMNPQRSTVWY]{2,30}\b/g) || [];
  for (const p of pep) {
    if (res.dna.includes(p) || res.rna.includes(p) || res.hp.includes(p)) continue;
    if (/^[ACGT]+$/.test(p) && p.length > 5) continue;
    if (ABBR.has(p.toUpperCase())) continue;
    if (p.length >= 2 && /[DEFHIKLMNPQRSVWY]/.test(p)) res.peptide.push(p);
  }
  const three = text.match(/\b(?:Ala|Arg|Asn|Asp|Cys|Glu|Gln|Gly|His|Ile|Leu|Lys|Met|Phe|Pro|Ser|Thr|Trp|Tyr|Val)(?:\s*-\s*(?:Ala|Arg|Asn|Asp|Cys|Glu|Gln|Gly|His|Ile|Leu|Lys|Met|Phe|Pro|Ser|Thr|Trp|Tyr|Val|\*)){1,20}/gi);
  if (three) three.forEach(t => res.peptide.push(t));
  res.dna = [...new Set(res.dna)]; res.rna = [...new Set(res.rna)];
  res.peptide = [...new Set(res.peptide)].filter(p => p.length >= 2)
    .sort((a, b) => (b.includes('-') ? 1 : 0) - (a.includes('-') ? 1 : 0) || b.length - a.length).slice(0, 12);
  res.hp = [...new Set(res.hp)];
  return res;
}

// --- option detection ---
// options written on one line: "... a) first b) second c) third"
function inlineOptions(text) {
  const rx = /(?:^|[\s(;,])([a-hA-H])\s*[).:]\s+(?=\S)/g;
  const marks = []; let m;
  while ((m = rx.exec(text)) !== null) marks.push({ start: m.index + (m[0].length - m[0].trimStart().length), body: m.index + m[0].length, letter: m[1].toLowerCase() });
  let best = [];
  for (let i = 0; i < marks.length; i++) {
    const run = [marks[i]];
    for (let k = i + 1; k < marks.length; k++)
      if (marks[k].letter.charCodeAt(0) === run[run.length - 1].letter.charCodeAt(0) + 1) run.push(marks[k]);
    if (run.length > best.length) best = run;
  }
  if (best.length < 2) return [];
  return best.map((mk, j) => text.slice(mk.body, j + 1 < best.length ? best[j + 1].start : text.length).trim().replace(/^[-–—\s]+|[,;.]\s*$/g, ''))
             .filter(o => o.length > 0 && o.length < 400);
}

function detectOptions(text) {
  const lines = text.split(/\n+/).map(l => l.trim()).filter(Boolean);
  let opts = [];
  const marked = lines.filter(l => /^(\(?[a-dA-D][\).:]|[-–•*]|\d[\).])\s+\S/.test(l));
  if (marked.length >= 2) opts = marked.map(l => l.replace(/^(\(?[a-dA-D][\).:]|[-–•*]|\d[\).])\s+/, '').trim());
  else {
    const i = lines.findIndex(l => /choose one|vælg en|select one|which of the following/i.test(l));
    if (i >= 0 && lines.length - i - 1 >= 2) opts = lines.slice(i + 1);
    else if (lines.length >= 3) opts = lines.slice(1);
  }
  opts = opts.filter(o => o.length > 0 && o.length < 400);
  if (opts.length < 2) opts = inlineOptions(text);
  return opts.slice(0, 8);
}

// --- which calculators fit ---
const ASSIST = [
  { id:'diffusion', kw:['diffus','how long','random walk','synap','across the','msd','brownian motion'], fill:[['x','length',['distance','across','diameter','cleft','cell','gap']],['D','diffusion',['coefficient']],['t','time',['in','after','during'],true]] },
  { id:'stokes', kw:['stokes','einstein','diffusion coefficient','radius','hydrodynamic','viscosity'], fill:[['R','length',['radius','diameter','particle','protein']],['T','temp',['temperature']],['eta','viscosity',['viscosity']]] },
  { id:'brownian', kw:['brownian','trajectory','tracked','wanders','how big is this particle','diffusive trajectory','particle size','radius of the particle','moves randomly'], fill:[['span','length',['wanders','moves','span','µm','x'],true],['span','length',['µm','span','x']],['t','time',['in','over','during','period','s']],['eta','viscosity',[]],['T','temp',[]]],
    post:(v, body) => { if (/two[- ]dimensional|2[- ]?d\b|in a plane/i.test(body)) v.dim = 2; else if (/three[- ]dimensional|3[- ]?d\b/i.test(body)) v.dim = 3; } },
  { id:'osmotic', kw:['osmotic','osmosis','semipermeable','tonic','u-shaped','brine','turgor','van t hoff','sucrose','nacl','rank these'], fill:[['c','conc',['solution','concentration','of']],['T','temp',[]],['T','temp_c',[]]],
    post:(v, body, qs, C) => {
      const m = body.match(/\b((?:[A-Z][a-z]?\d*)+(?:\([A-Z][a-z]?\d*\)\d*)?)\b/g) || [];
      const known = m.filter(x => /^(?:[A-Z][a-z]?\d*){2,}$|\(/.test(x) && !/^(?:The|What|How|At|In|If|A|An|One|Two)$/i.test(x));
      const cleav = /(?:cleav|hydroly[sz]|split|digest|breaks?\s+down|is broken)[^.]{0,70}?\binto\b([^.;]{0,70})/i.exec(body);
      if (cleav) {
        const parts = cleav[1].split(/\s*(?:\+|&|\band\b|,)\s*/).map(x => x.trim()).filter(x => /^[A-Za-zµ][\w-]{2,}$/.test(x));
        if (parts.length >= 2) { v.iOverride = parts.length; return; }
      }
      const sol = body.match(/\b(glucose|sucrose|fructose|urea|glycerol|mannitol|trehalose|sorbitol|ethanol)\b/i);
      if (sol) { v.formula = sol[1].toLowerCase(); return; }
      for (const k of known) { const i = (C && C.vantHoffI ? C.vantHoffI(k) : NaN); if (!isNaN(i) && i > 1) { v.formula = k; return; } }
    } },
  { id:'jurin', kw:['capillar','jurin','rise','surface tension','xylem','tree','wetting','contact angle'], fill:[['r','length',['radius','channel','capillary','vessel'],true],['h','length',['height','rise','tall','raise'],true],['gamma','surface_tension',['tension']]] },
  { id:'flow', kw:['flow','poiseuille','reynolds','pressure difference','blood vessel','viscos','laminar','capillary'], fill:[['Q','flow',['flow rate','rate of']],['d','length',['diameter','wide'],true],['dp','pressure',['pressure']],['L','length',['length','long'],true],['eta','viscosity',['viscosity']],['rho','density',['density']]] },
  { id:'atpcap', kw:['atp','charge separation','capacit','membrane','mv','fat cell','energy density','adipose'], fill:[['dcell','length',['diameter','cell','spherical'],true],['cATP','conc',['atp']],['dG','energy_molar',['hydrolysis','atp','releases']],['V','voltage',['voltage','potential','difference','mv']],['cspec','cap_area',['capacitance']]] },
  { id:'atpday', kw:['atp per day','body weight','kcal','produce','daily','consumes','devotes','food energy','energy intake','takes in','channels','per day into atp'],
    fill:[['kcal','energy',['take up','intake','consumes','per day','kcal']],['dG','energy_molar',['costs','making','cost','mole']],['frac','percent',['fraction','half','devotes','going to','%']]] },
  { id:'swim', kw:['swim','bacterium','wait','food','crossover','motil','quicker to swim'], fill:[['v','velocity',['speed','moves','swims']],['v','length',['speed']],['D','diffusion',['food','diffuses','nutrient']]] },
  { id:'conc', kw:['concentration','how many molecules','transcript','copies','ions inside','typical concentration'], fill:[['N','count',['molecules','copies','transcripts']],['c','conc',['concentration']],['dcell','length',['diameter','dimensions','cell']]] },
  { id:'codon', kw:['codon','encod','translat','reading frame','rna sequence','dna sequence','amino acid sequence','how many dna'], fill:[] },
  { id:'orf', kw:['open reading frame','orf','start codon','stop codon','genome','by chance'], fill:[['n','count',['amino acids','protein of','length'],true],['G','count',['genome','base pairs','million'],true]] },
  { id:'seqspace', kw:['sequence space','distinct','how many different','how many possible','possible sequences','diversity','combinatorial','order the following','order these','smallest number','largest number','rank by size','order by size','smallest to largest','largest to smallest','sequences of length','how many sequences','fully randomised','fully randomized'],
    fill:[],
    post:(v, body, qs, C, full) => {
      body = full || body;
      const items = [];
      const A = w => /amino|residue|protein|peptide|\baa\b/i.test(w) ? 20 : 4;
      // "a peptide of 6 amino acids", "15 nucleotides"
      const rx = /(\d+)\s*(amino acids?|residues?|aa\b|nucleotides?|bases?|bp\b|nt\b)/gi;
      let m; while ((m = rx.exec(body)) !== null) items.push(A(m[2]) + ':' + m[1]);
      // "aa sequences of length 10", "DNA sequences of length 15", "protein of length 9"
      const rx2 = /\b(aa|amino ?acids?|protein|peptide|dna|rna|nucleotide|base)\w*\b[^,;.]{0,28}?\blength\s*(?:of\s*)?(\d+)/gi;
      while ((m = rx2.exec(body)) !== null) { const it = A(m[1]) + ':' + m[2]; if (!items.includes(it)) items.push(it); }
      if (items.length >= 2) v.list = items.join(', ');
    } },
  { id:'altcode', kw:['alternative genetic code','alternative code','different bases','codons of length','codon length','doublet','two bases','bases with codons'],
    fill:[['target','count',['amino acids','different amino','encode'],true]],
    post:(v, body, qs, C, full) => {
      body = full || body;
      const pairs = [];
      const rx = /(\d+)\s*(?:different\s*)?(?:bases|letters|nucleotides)[^.;]{0,40}?codons?\s*(?:of|with|having)?\s*(?:a\s*)?length\s*(?:of\s*)?(\d+)/gi;
      let m; while ((m = rx.exec(body)) !== null) pairs.push(m[1] + ':' + m[2]);
      const rx2 = /codons?\s*(?:of|with)?\s*length\s*(?:of\s*)?(\d+)[^.;]{0,40}?(\d+)\s*(?:different\s*)?(?:bases|letters|nucleotides)/gi;
      while ((m = rx2.exec(body)) !== null) pairs.push(m[2] + ':' + m[1]);
      if (pairs.length) v.list = [...new Set(pairs)].join(', ');
      const t = /(\d+)\s*(?:different\s*)?amino acids?/i.exec(body);
      if (t) v.target = +t[1] + (/plus a stop|and a stop|\+ *stop|including a stop/i.test(body) ? 1 : 0);
    } },
  { id:'info', kw:['information','bits','bytes','data storage','encode this','characters','alphabet','gigabyte'], fill:[['bp','count',['base pairs','genome','bp']],['nChars','count',['characters']],['nSymbols','count',['letters','alphabet','symbols']]] },
  { id:'pcr', kw:['pcr','amplif','cycles','polymerase chain'], fill:[['N0','count',['template','templates','beginning','start','starting','initial','inoculum','copies of'],true],['n','count',['cycles','cycle'],true]] },
  { id:'proofread', kw:['proof read','proofread','error rate','error frequency','fidelity','discrimination','kinetic proof','1 in 10','one in a','binding energy difference','equilibrium binding'], fill:[['dE','energy_molar',['energy difference']],['RT','energy_molar',['kbt','room temperature'],true]],
    post:(v, body) => {
      const b = normalizeNumbers(body);
      let m = /1\s*(?:in|out of|\/)\s*10\s*\^\s*([-+]?\d+)/i.exec(b)                      // 1 in 10^4
           || /1\s*(?:in|out of|\/)\s*1e([-+]?\d+)/i.exec(b)                                 // 1 in 1e4
           || /error\s*(?:rate|frequency)[^.]{0,24}?1e([-+]?\d+)/i.exec(b);                    // error rate of 1e-4
      if (m) v.err = Math.pow(10, -Math.abs(+m[1]));
      else if (/one in a million/i.test(body)) v.err = 1e-6;
      else if (/one in ten thousand/i.test(body)) v.err = 1e-4;
      else { const n = /1\s*(?:in|out of|\/)\s*(\d{3,})/i.exec(b.replace(/\s/g, ' ')); if (n) v.err = 1 / (+n[1]); }
      const rt = /([\d.]+)\s*kJ\/mol/i.exec(b); if (rt && /k\s*B?\s*T|RT/i.test(b)) v.RT = +rt[1];
    } },
  { id:'rate', kw:['activation','barrier','catalys','how much faster','uncatalysed','uncatalyzed','energy diagram','rate constant','pre-factor'],
    fill:[],
    post:(v, body) => {
      const kbt = /k[bB]\s?T/.test(body);
      const pairs = [...body.matchAll(/(\d+(?:\.\d+)?)\s*(k[bB]\s?T|kJ\/mol)/g)];
      const nums = pairs.filter(m => !(m[1] === '2.5' && /kJ/.test(m[2]))).map(m => +m[1]);
      if (nums.length >= 2) { v.dGcat = Math.min(nums[0], nums[1]); v.dGuncat = Math.max(nums[0], nums[1]); }
      v.inkBT = (kbt && !/kJ\/mol/.test(body.replace(/k[bB]\s?T\s*(?:at|is|=|corresponds)[^.]*\./g, ''))) ? 1 : 0;
      v.RT = 2.5;
    } },
  { id:'enzmass', kw:['turnover number','kcat','how much enzyme','convert one liter','saturated','invertase','grams of enzyme'], fill:[['c','conc',['saturated','solution','sucrose','substrate']],['V','volume',['liter','litre','volume','of a']],['kcat','rate',['turnover','kcat','per second']],['t','time',['h','hour','hours','min','minutes'],true],['MW','molar_mass',['molecular weight','kda','enzyme']]],
    post:(v, body, qs) => {
      // substrate stated as an absolute amount ("500 mmol") rather than concentration x volume
      const a = qs.find(q => q.dim === 'amount');
      if (a && !qs.some(q => q.dim === 'conc')) { v.c = a.v; v.V = 1; }
    } },
  { id:'mz', kw:['m/z','mass spectrometry','mass over charge','tripeptide','dipeptide','peptide','acidic ph','molecular weight'],
    fill:[['target','count',['m/z','value of'],true]],
    post:(v, body, qs, C, full) => {
      // when the question names a peptide, do not keep the comparison list from the defaults
      const seq = detectSequences(body);
      if (seq.peptide[0]) { v.pep = seq.peptide[0]; v.options = ''; v.target = 0; }
    } },
  { id:'hp', kw:['hp sequence','hp model','hydrophobic','polar','represented by'], fill:[] },
  { id:'library', kw:['library','single mutant','double mutant','randomis','randomiz','screen','phage display','binding region','mutants'],
    fill:[['L','count',['amino acid','amino acids','positions','position','region'],true]],
    post:(v, body) => {
      const m = /(\d+)\s*(?:disjoint\s*)?(?:sequence\s*)?regions?\s*of\s*(\d+)\s*(?:amino\s*acids?|aa)\b/i.exec(body);
      if (m) v.L = (+m[1]) * (+m[2]);
    } },
  { id:'synth', kw:['coupling','yield','chemical synthesis','solid phase','peptide maximally','efficiency per step'], fill:[['y','percent',['yield','efficiency','per coupling','per step']],['n','count',['couplings','coupling','steps','length'],true]] },
  { id:'entropic', kw:['persistence length','entropic','stretch','dsdna','ssdna','contour','kuhn','force'], fill:[['R','length',['end-to-end','stretch','apart'],true],['L','length',['contour','total length'],true]],
    post:(v, body, qs) => {
      const lp = qs.filter(q => q.dim === 'length' && /persistence/i.test(q.ctx + ' ' + q.ctxAfter));
      const all = /persistence length/i.test(body) ? (lp.length >= 2 ? lp : qs.filter(q => q.dim === 'length')) : [];
      if (all.length >= 2) { v.lp1 = all[0].v; v.lp2 = all[1].v; }
    } },
  { id:'folding', kw:['entropy of folding','entropic penalty','conformation','levinthal','marginally stable','residues','accessible conformations'],
    fill:[['n','count',['amino acids','residues','residue','aa','chain','long'],true],['T','temp',['temperature','k'],true],['T','temp_c',['°c'],true],['nu','count',['conformations','states','accessible','per residue'],true]] },
  { id:'antivenom', kw:['antivenom','venom','antibod','toxin','vial','ld50','snake','neutralis','neutraliz','igg'], fill:[['mass','mass',['venom','toxin','inject','delivers']],['MW','molar_mass',['toxin','venom'],true],['ratio','count',['antibodies','per toxin','stoichiometry','igg']]],
    post:(v, body) => {
      const ab = /(\d+(?:\.\d+)?)\s*kDa[^.]{0,40}?(?:each)?[^.]{0,20}?(?:IgG|antibod)|(?:IgG|antibod)[^.]{0,40}?(\d+(?:\.\d+)?)\s*kDa/i.exec(body);
      if (ab) v.MWab = (+(ab[1] || ab[2])) * 1000;
      const tox = /(?:toxin|venom)[^.]{0,60}?(\d+(?:\.\d+)?)\s*kDa|(\d+(?:\.\d+)?)\s*kDa[^.]{0,30}?(?:toxin|venom)/i.exec(body);
      if (tox) v.MW = (+(tox[1] || tox[2])) * 1000;
      const r = /(\w+|\d+)\s*(?:IgG|antibod\w*)\s*(?:molecules?\s*)?per\s*toxin/i.exec(body);
      if (r) { const n = { one:1, two:2, three:3, four:4, five:5 }[String(r[1]).toLowerCase()] || +r[1]; if (n) v.ratio = n; }
      if (/best possible stoichiometry|two (?:identical )?binding sites|theoretically/i.test(body)) v.ratio = 0.5;
    } },
  { id:'mutation', kw:['mutation','nonsense','missense','silent','point mutation','pentapeptide','converts'], fill:[] },
  { id:'genotypes', kw:['allele','diploid','gene pool','genotype','variants of a gene'], fill:[['n','count',['alleles','variants','distinct','different'],true]] },
  { id:'align', kw:['alignment','align','needleman','wunsch','phylogenetic','sequence alignment','gap penalty','match score','optimal score'],
    fill:[['match','count',['match score','match'],true],['gap','count',['gap'],true]],
    post:(v, body, qs) => {
      const seqs = (body.match(/\b[ACGTUacgtu]{5,}\b/g) || []).filter(x => x.length >= 5);
      const aa = (body.match(/\b[ACDEFGHIKLMNPQRSTVWY]{5,}\b/g) || []);
      const use = seqs.length >= 2 ? seqs : aa;
      if (use.length >= 2) { v.a = use[0].toUpperCase(); v.b = use[1].toUpperCase(); }
      const mm = /mismatch[^.\d-]{0,20}(-?\d+)/i.exec(body); if (mm) v.mismatch = +mm[1];
      const g = /gap[^.\d-]{0,24}(-?\d+)/i.exec(body); if (g) v.gap = +g[1];
      const ma = /match[^.\d-]{0,20}\+?(-?\d+)/i.exec(body); if (ma) v.match = +ma[1];
    } },
  { id:'growth', kw:['generation time','growth rate','inoculum','fermentation','cells/ml','doubling','exponential growth','yeast','bacteri'], fill:[['g','time',['generation time','doubling time','doubling','doubles','every'],true],['N','cells',['target','reach','density']],['t','time',['after','hours','within','done'],true]] },
  { id:'mu', kw:['growth rate','specific growth','µ','counts','from 1','to 10'], fill:[['N0','cells',['from','start','inocul']],['N','cells',['to','reach']],['dt','time',['over','after','during','within','in','hours']]] },
  { id:'shannon', kw:['diversity','shannon','evenness','abundance','taxa','proportions'], fill:[],
    post:(v, body) => {
      const nums = [...body.matchAll(/(\d+(?:\.\d+)?)\s*(?:%|per ?cent)/g)].map(m => +m[1]);
      let list = nums;
      if (list.length < 2) {
        const seq = /proportions?\s+((?:\d+(?:\.\d+)?[\s,]+(?:and\s+)?){1,19}\d+(?:\.\d+)?)/i.exec(body);
        if (seq) list = seq[1].split(/[^\d.]+/).map(Number).filter(x => x > 0);
      }
      if (list.length >= 2) v.ab = list.join(', ');
    } },
  { id:'ribosomes', kw:['ribosome','proteome','how many ribosomes','aa/s','copy its entire'], fill:[['lenProt','count',['residues','amino acids','length','long']],['rate','rate',['aa/s','per second','proceeds at','adds']],['tdiv','time',['min','minutes','division','within','between 2 cell']],['MWprot','molar_mass',['molecular weight','kda']],['fracProt','percent',['protein','mass']],['nProt','count',['protein molecules','proteins','assemble','make','copies'],true]],
    post:(v, body, qs) => {
      const np = qs.find(q => q.dim === 'count' && /protein/i.test(q.ctxAfter) && q.v > 1000);
      if (np) { v.nProt = np.v; v.mode = 2; }
    } },
];

function scoreCalcs(text) {
  const t = ' ' + text.toLowerCase().replace(/\s+/g, ' ') + ' ';
  return ASSIST.map(a => {
    let score = 0, hits = [];
    for (const k of a.kw) if (t.includes(k)) { score += k.length > 9 ? 3 : 2; hits.push(k); }
    return { ...a, score, hits };
  }).filter(a => a.score > 0).sort((x, y) => y.score - x.score);
}

// convert a canonical quantity into the unit a calculator input expects
function convertTo(q, inputUnit) {
  const u = (inputUnit || '').trim();
  if (!q) return null;
  const map = { 'm':1,'s':1,'mol/L':1,'mol':1,'g':1,'g/mol':1,'Pa':1,'L':1,'J':1,'kJ/mol':1,'V':1,'F':1,'µF/cm²':1,'Pa·s':1,'K':1,'1/s':1,'kg/m³':1,'N/m':1,'cells/ml':1,'m²/s':1,'m³/s':1,'–':1,'bp':1,'aa':1,'kcal':1,'h':1 };
  if (u === 'kcal' && q.dim === 'energy') return q.v / 4184;
  if (u === 'h' && q.dim === 'time') return q.v / 3600;
  if (u === 'K' && q.dim === 'temp_c') return q.v + 273.15;
  if (u === 'µF/cm²' && q.dim === 'cap_area') return q.v;
  if (u === '–' || u === 'aa' || u === 'bp' || u === '') return q.v;
  return q.v;
}

function questionBody(text) {
  const opts = detectOptions(text);
  let body = text;
  for (const o of opts) { const i = body.indexOf(o); if (i > 40) body = body.slice(0, i); }
  return body.length > 30 ? body : text;
}
function buildCalcRuns(text, quantities, CALCS, C) {
  const body = questionBody(text);
  quantities = parseQuantities(body).filter(q => q.dim);
  const picks = scoreCalcs(text).slice(0, 4);
  const runs = [];
  for (const p of picks) {
    const def = CALCS.find(c => c.id === p.id); if (!def) continue;
    const vals = {}; const filled = [];
    for (const i of def.inputs) vals[i.k] = (i.type === 'text') ? String(i.def) : Number(i.def);
    const used = new Set();
    const rules = (p.fill || []).slice().sort((a, b) => (b[3] ? 1 : 0) - (a[3] ? 1 : 0));
    for (const [k, dim, near, strict, mode] of rules) {
      const inp = def.inputs.find(i => i.k === k); if (!inp) continue;
      if (vals[k] !== undefined && filled.some(f => f.k === k)) continue;
      const q = pickQ(quantities.filter(x => !used.has(x)), dim, near, mode === undefined ? null : mode, strict);
      if (q) used.add(q);
      if (q) {
        let v = convertTo(q, inp.unit);
        let note = q.raw;
        if (v !== null && isFinite(v) && /\bradius\b/i.test(inp.label) && !/\bradius\b/i.test(q.ctx + q.ctxAfter)
            && /\b(diameter|across|wide|width|in diameter)\b/i.test(q.ctx + ' ' + q.ctxAfter)) { v = v / 2; note = q.raw + ' (diameter → radius)'; }
        if (v !== null && isFinite(v)) { vals[k] = v; filled.push({ k, label: inp.label, from: note, value: v, unit: inp.unit }); }
      }
    }
    // text inputs from detected sequences
    const seq = detectSequences(text);
    for (const i of def.inputs.filter(x => x.type === 'text')) {
      if (/dna|rna|sequence|orig/i.test(i.label) && (seq.dna[0] || seq.rna[0])) { vals[i.k] = seq.dna[0] || seq.rna[0]; filled.push({ k:i.k, label:i.label, from:'detected sequence', value: vals[i.k], unit:'' }); }
      else if (/peptide/i.test(i.label) && seq.peptide[0]) {
        let pep = seq.peptide[0];
        if (/\bstop\b|\*/i.test(body) && !/\*/.test(pep)) pep = pep + (pep.includes('-') ? '-*' : '*');
        vals[i.k] = pep; filled.push({ k:i.k, label:i.label, from:'detected peptide' + (pep !== seq.peptide[0] ? ' + stop' : ''), value: pep, unit:'' });
      }
      else if (/^target hp|hp sequence/i.test(i.label) && seq.hp[0]) { vals[i.k] = seq.hp[0]; filled.push({ k:i.k, label:i.label, from:'detected HP string', value: vals[i.k], unit:'' }); }
    }
    const opts = detectOptions(text);
    for (const i of def.inputs.filter(x => x.type === 'text')) {
      if (i.k === 'options' && opts.length >= 2) { vals[i.k] = opts.join(', '); filled.push({ k:i.k, label:i.label, from:'detected options', value: opts.join(', '), unit:'' }); }
    }
    if (p.post) {
      const touched = new Set();
      // a Proxy records every key the hook writes, even when it writes the same value a default already had
      const probe = (typeof Proxy === 'function')
        ? new Proxy(vals, { set(t, k, val) { touched.add(k); t[k] = val; return true; } })
        : vals;
      try { p.post(probe, body, quantities, C, text); } catch (e) {}
      for (const k of touched) {
        const inp = def.inputs.find(i => i.k === k);
        if (inp && !filled.some(f => f.k === k)) filled.push({ k, label: inp.label, from: 'read from your question', value: vals[k], unit: inp.unit || '' });
      }
    }
    let res = null;
    try { res = def.run(vals, C); } catch (e) { res = { rows: [['Could not run', String(e.message || e)]] }; }
    runs.push({ def, vals, filled, res, score: p.score, hits: p.hits });
  }
  return runs;
}

// compare the numbers a calculator produced with the numbers in the pasted options
const ECHO_LABELS = /^(cell volume|volume|substrate|radius used|generation time|specific growth rate|sequence|peptide \(1-letter\)|codons per position|molar mass|membrane area|proportions|taxa|original protein|hp of|composition-weighted|per 2\.5|reference:|check:|charge z|net charge|k[bB]·T|dimensions|flow regime|peptide$)/i;
function numbersFromRow(label, value) {
  return parseQuantities(String(value)).filter(q => isFinite(q.v)).map(q => ({ label, q }));
}
function rowRelevance(label, qTerms) {
  const l = ' ' + String(label).toLowerCase() + ' ';
  let n = 0;
  for (const t of qTerms) if (t.length > 3 && l.includes(t.slice(0, Math.max(4, t.length - 2)))) n++;
  if (/\btotal\b|\ball\b|\bratio\b|\brequired\b|\bneeded\b/.test(l)) n += 0.5;
  return n;
}
function matchOptions(options, runs, qText) {
  const results = options.map((text, i) => ({ i, text, best: null, close: false, near: false }));
  if (!runs.length) return { results, top: null, ranked: [], reason: 'no calculator ran' };

  // only the best-matching calculator is trusted, plus a tie on score
  const topScore = runs[0].score;
  const use = runs.filter(r => r.score >= topScore);
  const inputVals = [];
  use.forEach(r => r.filled.forEach(f => { if (typeof f.value === 'number') inputVals.push(f.value); }));

  const computed = [];
  use.forEach(r => (r.res.rows || []).forEach((row, ri) => {
    if (ECHO_LABELS.test(String(row[0]))) return;
    numbersFromRow(row[0], row[1]).forEach(c => {
      const echo = inputVals.some(v => v && Math.abs(Math.log(Math.abs(c.q.v / v))) < 0.02);
      if (echo) return;
      computed.push({ ...c, calc: r.def.name, rank: ri, rel: 0 });
    });
  }));
  if (!computed.length) return { results, top: null, ranked: [], reason: 'calculator produced no comparable number' };
  // rows whose label echoes the wording of the question are the ones being asked for
  const qTerms = keyTerms(qText || '', 16);
  computed.forEach(c => c.rel = rowRelevance(c.label, qTerms));
  const maxRel = Math.max(...computed.map(c => c.rel));

  // an option is a numeric answer only if it is basically "number + unit"
  const optQ = options.map(o => {
    const qs = parseQuantities(o).filter(q => isFinite(q.v));
    if (!qs.length || qs.length > 2) return [];
    const words = o.replace(/[-+]?\d[\d.,eE^+-]*/g, ' ').replace(/[^A-Za-zµ°]/g, ' ').split(/\s+/)
      .filter(w => w.length > 1 && !/^(ca|approx|approximately|about|times|higher|lower|than|the|of|per|x)$/i.test(w));
    return words.length <= 2 ? qs : [];
  });
  if (optQ.filter(q => q.length).length < 2) return { results, top: null, ranked: [], reason: 'options are not numeric' };

  results.forEach(r => {
    let best = null;
    for (const q of optQ[r.i]) {
      for (const c of computed) {
        if (q.dim && c.q.dim !== q.dim) continue;                 // the option has a unit: the result must match it
        if (!c.q.v || !q.v) continue;
        let ratio = Math.max(Math.abs(c.q.v / q.v), Math.abs(q.v / c.q.v));
        if (!isFinite(ratio)) continue;
        if (!q.dim && c.q.dim) ratio *= 1.02;                      // slight penalty for a unitless option
        const eff = ratio * (1 + 0.30 * (maxRel - c.rel));          // prefer the row the question actually asks for
        if (!best || eff < best.eff || (eff === best.eff && c.rank < best.c.rank)) best = { ratio, eff, c, q };
      }
    }
    r.best = best; r.close = best && best.ratio <= 1.3; r.near = best && best.ratio <= 3;
  });

  // how far apart are the numeric options? "ca." questions are usually decades apart,
  // so the tolerance can be looser when the options are well separated.
  const vals = optQ.flat().map(q => Math.abs(q.v)).filter(v => v > 0).sort((a, b) => a - b);
  let spacing = Infinity;
  for (let i = 1; i < vals.length; i++) spacing = Math.min(spacing, vals[i] / vals[i - 1]);
  const tol = !isFinite(spacing) ? 1.3 : Math.min(3.2, Math.max(1.3, Math.sqrt(spacing)));
  results.forEach(r => { r.close = r.best && r.best.ratio <= tol; });

  const ranked = results.filter(r => r.best).sort((a, b) => a.best.eff - b.best.eff);
  let top = null, reason = '';
  if (ranked.length && ranked[0].close) {
    const runnerUp = ranked[1];
    const exact = ranked[0].best.ratio <= 1.08;
    const clear = !runnerUp || runnerUp.best.ratio >= Math.max(exact ? 1.15 : 1.6, ranked[0].best.ratio * (exact ? 1.1 : 2));
    if (clear) top = ranked[0];
    else reason = 'two options are equally close — not calling it';
  } else reason = ranked.length ? 'closest option is off by ' + ranked[0].best.ratio.toFixed(1) + '× (tolerance ' + (isFinite(spacing) ? tol.toFixed(1) : '1.3') + '×)' : 'no option matched';
  return { results, top, ranked, reason, tol };
}

const QSTOP = new Set(['the','a','an','of','and','or','is','are','to','in','for','on','it','that','this','with','as','be','by','at','from','what','which','how','why','following','best','describes','not','you','your','one','answer','choose','can','does','do','will','would','into','its','their','there','these','those','about','above','below','given','use','used','using','each','per','than','then','they','we','us','if','when','where','has','have','had','was','were','been','may','might','should','could','also','only','most','more','less','much','many','some','such','very','between','within','during','over','under']);
function keyTerms(text, n) {
  const toks = (normalizeNumbers(text).toLowerCase().match(/[a-zµ°²³/]{3,}/g) || []).filter(w => !QSTOP.has(w));
  const freq = {};
  toks.forEach(w => freq[w] = (freq[w] || 0) + 1);
  return Object.entries(freq).sort((a, b) => (b[1] * b[0].length) - (a[1] * a[0].length)).slice(0, n || 14).map(e => e[0]);
}
