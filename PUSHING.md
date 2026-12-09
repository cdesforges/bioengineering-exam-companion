# Pushing this to GitHub

Everything is committed and ready. From this folder, in your own terminal:

```sh
gh repo create bioengineering-exam-companion --private --source=. --push
```

That creates the repository under your account and pushes `main`.

If you would rather use an existing empty repository:

```sh
git remote add origin git@github.com:<you>/<repo>.git
git push -u origin main
```

## Keep it private

The repository contains text extracted from the DTU 27020 lecture slides, the exercise
sheets and six past exam papers. That is the course's material, not yours to republish, so
`--private` above is deliberate. The slide images are excluded by `.gitignore` for the same
reason, and because they are ~31 MB of JPEG.

## Rebuilding

```sh
node build.js                 # writes dist/bioengineering-exam-companion.html
node test/calc.test.js        # 86 assertions against the official solutions
node test/assist.test.js      # all 128 past-exam questions through the assistant
node test/reword.test.js      # paraphrased questions with different numbers
node test/fuzzy.test.js       # typo tolerance
node test/audit.test.js       # data integrity, property tests, robustness sweep
python3 test/e2e.py           # drives the built page in a real browser (needs playwright)
```
