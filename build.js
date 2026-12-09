const fs = require('fs');
const path = require('path');
const R = f => fs.readFileSync(path.join(__dirname, f), 'utf8');

const calcSrc = R('src/calc.js').replace(/\nif \(typeof module[\s\S]*$/, '\n');
const exams = R('src/exams.js').replace(/\nif \(typeof module[\s\S]*$/, '\n');
const formulas = R('src/formulas.js').replace(/\nif \(typeof module[\s\S]*$/, '\n');
const theory = R('src/theory.js').replace(/\nif \(typeof module[\s\S]*$/, '\n');
const calcdefs = R('src/calcdefs.js').replace(/\nif \(typeof module[\s\S]*$/, '\n');
const qaParts = ['bio1','bio2','bio3','bio4','bio5','bio6','compare']
  .map(n => R('src/qa/' + n + '.js').replace(/\nif \(typeof module[\s\S]*$/, '\n')).join('\n');
const qaIndex = R('src/qa/index.js').replace(/\nif \(typeof module[\s\S]*$/, '\n');
const slides = R('src/slides.js').replace(/\nif \(typeof module[\s\S]*$/, '\n');
const assist = R('src/assist.js');
const ref = R('src/ref.js').replace(/\nif \(typeof module[\s\S]*$/, '\n');
const claims = R('src/claims.js').replace(/\nif \(typeof module[\s\S]*$/, '\n');
const searchjs = R('src/search.js');
const ui = R('src/ui.js');
const css = R('src/style.css');

const html = `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>27020 Bioengineering — Exam Companion</title>
<style>${css}</style>
</head><body>
<header id="top">
  <div class="brand"><b>27020</b> Interdisciplinary Bioengineering <span class="sub">DTU · exam companion</span></div>
  <div class="searchwrap">
    <input id="q" type="search" placeholder="Search everything — formulas, terms, exam questions, numbers…  (press /)" autocomplete="off" spellcheck="false">
    <kbd id="qhint">/</kbd>
  </div>
  <nav id="nav"></nav>
</header>
<div id="results" class="results hidden"></div>
<main id="main"></main>
<footer>Built from the course slides (BIO1–BIO6), exercise sets with solutions, past exams E25 / F26 / Jan 2025, practice questions and the compendia. Every calculator is unit-tested against the official solutions.</footer>
<script>
const CALC_FNS = (function(){
${calcSrc}
return {C,AA_BY_CODON,CODONS_BY_AA,AA_MW,AA_CLASS,AA3,hpOf,translate,revComp,toRNA,toDNA,parsePeptide,countEncodings,encodes,classifyMutation,findORFs,orfProbability,expectedORFs,seqSpace,minCodonLength,canEncode,bitsFor,basesPerSymbol,textToBases,genomeBytes,mixtureBytes,sphereVolume,moleculesToConc,concToMolecules,diffusionTime,diffusionDistance,stokesEinsteinD,stokesEinsteinR,radiusFromTrajectory,swimVsWait,dragForce,vantHoffI,osmoticPressure,osmolarity,jurinHeight,jurinRadius,poiseuilleQ,poiseuilleD,meanVelocity,reynolds,capacitorSphere,capacitorFromSpecific,atpEnergyInSphere,atpPerDay,boltzmannRatio,energyForErrorRate,rateEnhancement,enzymeMass,pcr,landauer,peptideMass,peptideChargeAcidic,peptideChargeNeutral,mzAcidic,searchPeptidesByMZ,toHP,matchesHP,mutantLibrary,synthesisYield,maxLengthForYield,entropicForce,foldingEntropy,levinthal,weightedMW,antibodyNeeded,growthRate,growthN,timeToReach,inoculum,muFromCounts,doublings,genotypes,allometric,needlemanWunsch,extinctionsExpected,pHRatio};
})();
${exams}
${formulas}
${theory}
${calcdefs}
${ref}
${claims}
${qaParts}
${qaIndex}
const QA = buildQA([['BIO1',QA_BIO1],['BIO2',QA_BIO2],['BIO3',QA_BIO3],['BIO4',QA_BIO4],['BIO5',QA_BIO5],['BIO6',QA_BIO6],['',QA_COMPARE]], GLOSSARY, FACTS, FORMULAS, CONSTANTS, AATABLE, EXAMS, CALCS);
${slides}
${assist}
${searchjs}
${ui}
</script>
</body></html>`;
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
const out = path.join(__dirname, 'dist', 'bioengineering-exam-companion.html');
fs.writeFileSync(out, html);
console.log('wrote', out, (html.length / 1024).toFixed(0) + ' KB');
