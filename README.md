# 27020 Bioengineering — exam companion

`dist/bioengineering-exam-companion.html` is the deliverable: one self-contained file, works offline.

## Build
    node build.js          # concatenates src/* into dist/*.html

## Test
    node test/calc.test.js   # calculation engine vs the official exercise/exam solutions
    node test/assist.test.js # every past-exam question through the offline assistant
    node test/reword.test.js # paraphrased past-exam questions with DIFFERENT numbers
    python3 test/e2e.py      # drives the built page in a real browser (needs playwright)

Last measured (all green):

| suite | result |
|---|---|
| `calc.test.js` | 86/86 assertions against the official exercise and exam solutions |
| `assist.test.js` (128 real past-exam questions) | right calculator #1 in 33/35, in the top 4 in 35/35; 19 numeric options auto-picked, 19 correct, **0 wrong** |
| `reword.test.js` | 233/233 paraphrased and renumbered questions |
| `fuzzy.test.js` | 23/23 · 881/881 generated misspellings resolve to the intended word |
| `claims.test.js` | 13/13 · the true/false table never gives a statement the wrong verdict: 385 self-consistency checks, 1540 paraphrases and 19 real exam options, **0 wrong** |
| `audit.test.js` | 98/98 data integrity, property tests and robustness sweeps |
| `e2e.py` | 309/309 browser checks |

## Layout
    src/calc.js       pure calculation engine (no DOM) — the thing that must be correct
    src/calcdefs.js   calculator definitions (inputs, units, hints, what each one solves)
    src/formulas.js   formula cards: variables, units, meaning, intuition, worked number
    src/theory.js     condensed lecture notes per module
    src/exams.js      past-exam questions + correct answer + worked explanation
    src/ref.js        constants, key numbers, glossary, amino-acid table, exam tactics
    src/slides.js     per-slide text from the lecture PDFs/PPTX (generated)
    src/search.js     search engine: phrases, proximity ranking, boolean, stemming
    src/assist.js     offline exam assistant: parses a question, picks tools, finds evidence
    src/ui.js         rendering, navigation, search UI
    src/style.css     styling

Content is derived from the course material in this folder (slides, exercises with
solutions, past exams, compendia). Regenerate slide text with tools/slides.sh.
