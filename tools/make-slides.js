// Build src/slides.js from the OCR'd lecture PDFs + the BIO5 pptx text.
const fs = require('fs');
const NOISE = /^(=I|=|e|uM|btu|DTU|Title|Date|TU|oTU|MWe|tT|WE|Ni|WW\)|S|3|4|5|p=3|c= 3|\|)$/;
function cleanPage(raw) {
  const lines = raw.split('\n').map(l => l.trim()).filter(Boolean)
    .filter(l => !NOISE.test(l))
    .filter(l => !/^\d{1,3}$/.test(l))
    .filter(l => !/^(Autumn|Spring)?\s*20\d\d\s*$/.test(l))
    .filter(l => !/^2?7?020\s*[-–]?\s*Bioengineer/i.test(l))
    .filter(l => !/vevox\.app|Join at:|ID: ?[X\d]{3}|Question slide|Results slide|Preparing Results/i.test(l))
    .filter(l => !/^[%H#|\s]+$/.test(l))
    .filter(l => l.replace(/[^A-Za-zÀ-ÿ]/g, '').length >= 2);
  let t = lines.join(' ').replace(/\s+/g, ' ').replace(/ ([,.;:])/g, '$1').trim();
  t = t.replace(/[\u2018\u2019']?(Autumn|Spring)\s*20\d\d/gi, ' ')
       .replace(/\b2?7?020\s*[-–]\s*Bioengineering\b/gi, ' ')
       .replace(/\bbtu\b|\bDTU\b(?=\s+Title)|\bTitle\b(?=\s*$)/g, ' ')
       .replace(/\s+/g, ' ').trim();
  if (t.length > 1500) t = t.slice(0, 1500) + '…';
  return t;
}
function cleanLines(raw) {
  return raw.split('\n').map(l => l.trim()).filter(Boolean)
    .filter(l => !NOISE.test(l))
    .filter(l => !/^\d{1,3}$/.test(l))
    .filter(l => !/vevox|^Join at|^ID:|^Date$|^Title$/i.test(l))
    .map(l => l.replace(/^(nt|p=3|c=\s?3|[=|*+•·—-]+)\s+/i, '').trim())
    .filter(l => l.replace(/[^A-Za-zÀ-ÿ]/g, '').length >= 3);
}
function title(raw, text, n) {
  const ls = cleanLines(raw);
  let t = '';
  for (const l of ls) {
    const c = l.replace(/[\u2018\u2019']?(Autumn|Spring)\s*20\d\d/gi, '').replace(/\b2?7?020\s*[-–]\s*Bioengineering\b/gi, '').trim();
    if (c.replace(/[^A-Za-z]/g, '').length >= 6) { t = c; break; }
  }
  t = t.replace(/^[^A-Za-z0-9(]+/, '').replace(/\s+/g, ' ').trim();
  if (t.length > 72) t = t.slice(0, 72).replace(/\s\S*$/, '') + '…';
  if (t.replace(/[^A-Za-z]/g, '').length < 5) t = (text || '').slice(0, 60).trim();
  return t || ('Slide ' + n);
}
const out = {};
const files = { BIO1: 'BIO1', BIO2: 'BIO2', BIO3: 'BIO3', BIO4: 'BIO4', BIO6: 'BIO6' };
for (const [mod, f] of Object.entries(files)) {
  const raw = fs.readFileSync(process.env.HOME + '/work/ocr/' + f + '.txt', 'utf8');
  const parts = raw.split(/=== PAGE (\d+) ===/).slice(1);
  const pages = [];
  for (let i = 0; i < parts.length; i += 2) {
    const n = +parts[i], text = cleanPage(parts[i + 1] || '');
    pages.push({ n, h: title(parts[i + 1] || '', text, n), t: text });
  }
  out[mod] = pages;
}
// BIO5 from the pptx text dump (slide text + speaker notes)
const b5 = fs.readFileSync(process.env.HOME + '/work/bio5.txt', 'utf8');
out.BIO5 = b5.split(/=== Slide (\d+) ===/).slice(1).reduce((acc, _, i, arr) => {
  if (i % 2) return acc;
  const n = +arr[i], text = cleanPage(arr[i + 1] || '');
  acc.push({ n, h: title(arr[i + 1] || '', text, n), t: text }); return acc;
}, []);
const ordered = {}; ['BIO1','BIO2','BIO3','BIO4','BIO5','BIO6'].forEach(k => ordered[k] = out[k]);
fs.writeFileSync('src/slides.js',
  'const SLIDES = ' + JSON.stringify(ordered) + ';\nif (typeof module !== "undefined") module.exports = SLIDES;\n');
let tot = 0, chars = 0;
for (const [k, v] of Object.entries(ordered)) { tot += v.length; chars += v.reduce((a, p) => a + p.t.length, 0); console.log(k, v.length, 'slides'); }
console.log('total', tot, 'slides,', (chars / 1024).toFixed(0), 'KB of text');
