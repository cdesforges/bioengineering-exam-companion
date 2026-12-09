// Merge the hand-written Q&A corpus and derive extra entries from the structured data.
function buildQA(parts, GLOSSARY, FACTS, FORMULAS, CONSTANTS, AATABLE, EXAMS, CALCS) {
  const out = [];
  const seen = new Map();
  const norm = t => String(t).toLowerCase().replace(/\W+/g, ' ').trim();
  const push = (m, q, a, x, src) => {
    if (!q || !a) return;
    const k = norm(q);
    const prev = seen.get(k);
    if (prev) {                                  // same question already filed: merge the search aliases, keep the fuller answer
      const add = [x, prev.src !== 'written' && src === 'written' ? '' : ''].filter(Boolean).join(' | ');
      if (x && !prev.x.includes(x)) prev.x = (prev.x ? prev.x + ' | ' : '') + x;
      if (a.length > prev.a.length * 1.6) prev.a = a;
      return;
    }
    const e = { m, q, a, x: x || '', src: src || 'written' };
    out.push(e); seen.set(k, e);
  };
  parts.forEach(([mod, arr]) => arr.forEach(e => push(e.m || mod, e.q, e.a + (e.w ? ' — Watch out: ' + e.w : ''), e.x, 'written')));
  // derived: glossary terms
  (GLOSSARY || []).forEach(g => {
    push(g[2], 'What is ' + g[0] + '?', g[1], g[0].toLowerCase() + ' | define ' + g[0].toLowerCase() + ' | ' + g[0].toLowerCase() + ' meaning', 'glossary');
  });
  // derived: key numbers
  (FACTS || []).forEach(f => {
    push('', 'What are the key numbers for ' + f[0] + '?', f[1], f[0].toLowerCase() + ' numbers | typical value ' + f[0].toLowerCase(), 'numbers');
  });
  // derived: formulas — when to use, intuition, variables
  (FORMULAS || []).forEach(f => {
    push(f.mod, 'Which formula do I use for ' + f.name.toLowerCase() + ', and what do the symbols mean?',
      f.tex + '. ' + f.use + ' ' + f.intuition + ' Variables: ' + f.vars.map(v => v[0] + ' = ' + v[1] + ' [' + v[2] + '] — ' + v[3]).join(' ') + ' Worked: ' + f.worked,
      f.name.toLowerCase() + ' | ' + f.tex, 'formula');
  });
  // ---- plug-in recipe cards: every formula and calculator as fill-in-the-blanks ----
  // Written so that searching for a bare quantity ("amino acid length", "viscosity", "how long")
  // lands on a card you can read values straight into.
  // Synonyms are derived from each VARIABLE's own name, so "amino acid length" lands on the
  // sequence-counting card rather than on everything that happens to contain a length.
  const SYN = [
    [/^sequence length$|^chain length$|^peptide length$|number of positions|number of residues/i,
      'amino acid length | nucleic acid length | nucleotide length | peptide length | protein length | dna length | rna length | sequence length | how many residues | how many bases'],
    [/^protein length|length in amino acids/i, 'protein length | amino acid length | how many residues'],
    [/genome length/i, 'genome length | genome size | how many base pairs | Mbp | bp'],
    [/codon length/i, 'codon length | bases per codon | how many bases in a codon'],
    [/alphabet size|number of distinct bases/i, 'alphabet size | how many letters | 20 amino acids | 4 bases'],
    [/radius/i, 'radius | diameter | particle size | how big'],
    [/viscosity/i, 'viscosity | eta | Pa s | mPa s'],
    [/temperature/i, 'temperature | kelvin | celsius'],
    [/concentration/i, 'concentration | molarity | mol/L | mM | how concentrated'],
    [/^time|duration|time available/i, 'time | duration | how long | seconds | minutes | hours'],
    [/molar mass|molecular weight/i, 'molar mass | molecular weight | kDa | g/mol | how heavy'],
    [/diffusion coefficient/i, 'diffusion coefficient | m2/s | µm2/s | how fast does it diffuse'],
    [/generation time|doubling time/i, 'generation time | doubling time | how often does it divide'],
    [/growth rate/i, 'growth rate | mu | per hour | how fast does it grow'],
    [/^volume/i, 'volume | litres | mL | µL | how much liquid'],
    [/pressure/i, 'pressure | Pa | bar | atm'],
    [/energy|enthalpy|free energy/i, 'energy | kJ/mol | how much energy'],
    [/error rate|fidelity/i, 'error rate | how accurate | 1 in 10^n'],
    [/surface tension/i, 'surface tension | N/m | mN/m'],
    [/velocity|speed/i, 'speed | velocity | µm/s | mm/s | how fast'],
    [/yield|efficiency/i, 'yield | efficiency | per cent per step'],
    [/turnover number|k_cat|kcat/i, 'turnover number | kcat | conversions per second'],
    [/inoculum/i, 'inoculum | starting density | what do I pitch'],
    [/^mass|mass of/i, 'mass | how many grams | mg | kg'],
  ];
  const synFor = names => {
    const hit = [];
    names.forEach(nm => SYN.forEach(([rx, add]) => { if (rx.test(nm) && !hit.includes(add)) hit.push(add); }));
    return hit.join(' | ');
  };
  (FORMULAS || []).forEach(f => {
    const slots = f.vars.map(v => '    ' + v[1] + (v[2] && v[2] !== '–' ? ' [' + v[2] + ']' : '') + ':  ______    (' + v[0] + ')' + (v[3] ? '   ' + v[3] : '')).join('\n');
    const names = f.vars.map(v => v[1]).join(' | ');
    push(f.mod, 'PLUG IN THE NUMBERS — ' + f.name,
      'FORMULA   ' + f.tex +
      '\n\nFILL IN\n' + slots +
      '\n\nUSE IT WHEN   ' + f.use +
      '\nHOW TO THINK   ' + f.intuition +
      '\nWORKED EXAMPLE   ' + f.worked,
      ['plug in', 'fill in the numbers', f.name.toLowerCase(), names.toLowerCase(), f.tex, synFor(f.vars.map(v => v[1]).concat([f.name]))].join(' | '),
      'recipe');
  });

  (CONSTANTS || []).forEach(c => push('', 'What is the value of ' + c[0] + '?', c[1] + ' = ' + c[2] + (c[3] ? '. ' + c[3] : ''), c[0].toLowerCase() + ' value | ' + c[1], 'constant'));
  (AATABLE || []).forEach(a => push('BIO3', 'What are the properties of ' + a[2] + ' (' + a[0] + ', ' + a[1] + ')?',
    'Molecular weight ' + a[3] + ' g/mol (free amino acid; subtract 18.015 per peptide bond). Class: ' + a[4] + '. In the HP model it is ' + a[5] + '. It has ' + a[6] + ' codon' + (a[6] > 1 ? 's' : '') + ' in the genetic code.',
    a[0] + ' | ' + a[1] + ' | ' + a[2].toLowerCase(), 'amino acid'));
  (CALCS || []).forEach(c => {
    const slots = c.inputs.filter(i => i.type !== 'text').map(i => '    ' + i.label + (i.unit && i.unit !== '–' ? ' [' + i.unit + ']' : '') + ':  ______' + (i.hint ? '   ' + i.hint : '')).join('\n');
    const txt = c.inputs.map(i => i.label).join(' | ');
    push(c.mod, 'CALCULATOR INPUTS — ' + c.name,
      'FORMULA   ' + c.formula + '\n\nBOXES TO FILL\n' + slots + '\n\nUSE IT WHEN   ' + c.why +
      '\n\nOpen the Calculators tab and search for "' + c.name + '" to compute it.',
      ['calculator', 'plug in', c.name.toLowerCase(), txt.toLowerCase(), c.formula, synFor(c.inputs.map(i => i.label).concat([c.name]))].join(' | '),
      'recipe');
  });

  // derived: every past-exam question becomes a Q&A entry keyed on its correct answer
  (EXAMS || []).forEach(e => e.qs.forEach(q => {
    push(q.mod, q.q, 'Correct answer: ' + q.o[q.ans] + (q.ex ? ' — ' + q.ex : '') + ' [' + e.id + ']', '', 'past exam');
  }));
  return out;
}
if (typeof module !== "undefined") module.exports = buildQA;
