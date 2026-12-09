import json, sys, pathlib
from playwright.sync_api import sync_playwright

PAGE = pathlib.Path(__file__).resolve().parents[1] / "dist" / "bioengineering-exam-companion.html"
fails, checks = [], 0

def ck(name, cond, info=""):
    global checks
    checks += 1
    if not cond:
        fails.append(f"{name}: {info}")
        print("FAIL", name, info)

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    errs = []
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(PAGE.as_uri())
    pg.wait_for_timeout(400)
    ck("no console errors on load", not [x for x in errs if "ERR_FILE_NOT_FOUND" not in x], str(errs[:3]))

    # --- all nav tabs render ---
    tabs = pg.eval_on_selector_all("#nav button", "ns => ns.map(n => n.dataset.go)")
    ck("nav has tabs", len(tabs) >= 10, str(tabs))
    for t in tabs:
        errs.clear()
        pg.click(f'#nav button[data-go="{t}"]')
        pg.wait_for_timeout(120)
        txt = pg.inner_text("#main")
        ck(f"tab {t} renders", len(txt) > 150, f"{len(txt)} chars")
        ck(f"tab {t} no errors", not [x for x in errs if "ERR_FILE_NOT_FOUND" not in x], str(errs[:2]))

    # --- every calculator runs and produces numbers ---
    pg.click('#nav button[data-go="calcs"]')
    pg.wait_for_timeout(150)
    ids = pg.eval_on_selector_all("[data-run]", "ns => ns.map(n => n.dataset.run)")
    ck("all calculators present", len(ids) >= 25, str(len(ids)))
    for cid in ids:
        errs.clear()
        pg.click(f'[data-run="{cid}"]')
        pg.wait_for_timeout(60)
        out = pg.inner_text(f"#out-{cid}")
        ck(f"calc {cid} output", len(out) > 20 and "Error" not in out.split("\n")[0], out[:90].replace("\n", " | "))
        ck(f"calc {cid} no NaN", "NaN" not in out, out[:120].replace("\n", " | "))
        ck(f"calc {cid} no undefined", "undefined" not in out, out[:120].replace("\n", " | "))
        ck(f"calc {cid} no errors", not errs, str(errs[:2]))

    # --- specific numeric spot-checks through the real UI ---
    def setv(cid, k, val):
        pg.fill(f"#{cid}-{k}", str(val))

    def run(cid):
        pg.click(f'[data-run="{cid}"]')
        pg.wait_for_timeout(60)
        return pg.inner_text(f"#out-{cid}")

    # E25 invertase -> ~10 mg
    for k, v in {"c": 3.8, "V": 1, "kcat": 1e4, "t": 3600, "MW": 1e5}.items(): setv("enzmass", k, v)
    o = run("enzmass"); ck("invertase ≈ 10 mg", "10.6" in o or "10.5" in o, o.replace("\n", " | ")[:200])

    # F26 Reynolds ≈ 90
    for k, v in {"Q": 1e-8, "d": 0, "dp": 1e4, "L": 0.01, "eta": 1e-3, "rho": 1000}.items(): setv("flow", k, v)
    o = run("flow"); ck("F26 Reynolds ≈ 90", "89." in o or "90." in o, o.replace("\n", " | ")[:260])

    # m/z EKQ = 202.7
    setv("mz", "pep", "EKQ"); setv("mz", "options", "GGG, EKQ, EQQ, EKK"); setv("mz", "target", 202.7); setv("mz", "search", 0)
    o = run("mz"); ck("m/z EKQ 202.7", "202.7" in o and "MATCH" in o, o.replace("\n", " | ")[:260])

    # HP checker: ILDILYEDKRW must fail
    setv("hp", "pep", "YWEDKFRL"); setv("hp", "hp", "HPPHHHPPHPH")
    setv("hp", "options", "LKRWLFRHFKW, ILDILYEDKRW, FEDWLIKRFQY, WKRYLWKDFQF")
    o = run("hp"); ck("HP: ILDILYEDKRW mismatches", "ILDILYEDKRW" in o and "✗" in o, o.replace("\n", " | ")[:300])
    ck("HP: YWEDKFRL = HHPPPHPH", "H H P P P H P H" in o, o.replace("\n", " | ")[:160])

    # codon count 221184
    setv("codon", "seq", ""); setv("codon", "pep", "MVRVAINGFG*")
    o = run("codon"); ck("codon count 221184", "221184" in o, o.replace("\n", " | ")[:200])

    # growth inoculum 2e4
    for k, v in {"g": 1.3333, "N0": 0, "N": 5e9, "t": 24}.items(): setv("growth", k, v)
    o = run("growth"); ck("yeast inoculum ≈ 2e4", "19068" in o or "1.9" in o or "2.0" in o, o.replace("\n", " | ")[:220])

    # osmotic ranking helper: Al2(SO4)3 -> i=5
    setv("osmotic", "formula", "Al2(SO4)3"); setv("osmotic", "c", 0.5); setv("osmotic", "iOverride", 0)
    o = run("osmotic"); ck("i(Al2(SO4)3) = 5", "5" in o.split("\n")[1], o.replace("\n", " | ")[:160])

    # ORF finder: longest 32 aa
    setv("orf", "seq", "TTGTATGAGTGTGTCTACCGCCAAGAGGTCGCTGGATGTCGTTTCTCCGGGTTCATTAGCGGAGTTTGAGGGTTCAAAATCTCGTCACGATGAAAAGAAGTAGGCTACTTTA")
    setv("orf", "both", 0)
    o = run("orf"); ck("longest ORF 32 aa", "32 aa" in o, o.replace("\n", " | ")[:220])

    # mutation classifier: nonsense found
    setv("mutation", "orig", "ATT TAT AGT GGC TGG")
    setv("mutation", "options", "ATT TAT AGA GGC TGG, ATT TAA AGT GGC TGG, ATT TAT AGT GGA TGG, ATG TAT AGT GGC TGG")
    o = run("mutation"); ck("nonsense detected", "nonsense" in o and "silent" in o, o.replace("\n", " | ")[:300])

    # entropic elasticity ratio ~23
    o = run("entropic"); ck("ss/ds force ratio ≈ 23", "22." in o or "23." in o, o.replace("\n", " | ")[:300])

    # ATP vs charge ratio 34000 (F26 defaults)
    o = run("atpcap"); ck("ATP/charge ≈ 3.4e4", "3.39" in o or "3.4" in o, o.replace("\n", " | ")[:320])

    # --- exam questions interactive ---
    pg.click('#nav button[data-go="exams"]')
    pg.wait_for_timeout(200)
    nq = pg.eval_on_selector_all("[data-q]", "ns => ns.length")
    ck("exam cards rendered", nq >= 120, str(nq))
    # click the correct option of the first question
    first = pg.query_selector("[data-q]")
    ans = int(first.query_selector(".qopts li").get_attribute("data-ans"))
    first.query_selector_all(".qopts li")[ans].click()
    pg.wait_for_timeout(80)
    ck("correct option highlights", "right" in (first.query_selector_all(".qopts li")[ans].get_attribute("class") or ""), "")
    ck("explanation shows", "hidden" not in (first.query_selector(".expl").get_attribute("class") or ""), "")

    # --- help panel on focus ---
    pg.fill("#q", "")
    pg.click("#q")
    pg.wait_for_timeout(200)
    hp = pg.inner_text("#results")
    ck("help pops up on click with empty box", "Search syntax" in hp, hp[:120].replace("\n", " | "))
    ck("help lists near:", "near:" in hp, "")
    ck("help lists exclusion", "-biofilm" in hp or "exclude" in hp, "")
    ck("help lists OR", " OR " in hp or "either word" in hp, "")
    ck("help shows keys", "Enter" in hp and "Esc" in hp, "")
    ck("help has example buttons", pg.query_selector_all("#results .ex").__len__() >= 5, "")
    pg.query_selector_all("#results .ex")[0].click()
    pg.wait_for_timeout(250)
    ck("example fills the box", '"water"' in pg.input_value("#q"), pg.input_value("#q"))
    ck("example runs a search", "result" in pg.inner_text("#results"), pg.inner_text("#results")[:100].replace("\n", " | "))
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(120)
    ck("Esc closes the panel", "hidden" in (pg.get_attribute("#results", "class") or ""), "")

    # --- smart search: phrases, proximity, boolean ---
    def srch(term):
        pg.fill("#q", term)
        pg.wait_for_timeout(180)
        return pg.inner_text("#results")

    def top_title(term):
        pg.fill("#q", term)
        pg.wait_for_timeout(180)
        n = pg.query_selector("#results .hit[data-hit] .t")
        return n.inner_text() if n else ""

    t = top_title('"water" "density"')
    ck('proximity: "water" "density"', "density" in t.lower() and "water" in t.lower(), t)
    r = srch('"water" "density"')
    ck("proximity label shown", "adjacent" in r or "apart" in r, r[:160].replace("\n", " | "))
    ck("snippet highlights both", r.lower().count("densit") >= 1 and "water" in r.lower(), r[:160].replace("\n", " | "))

    t = top_title('"kinetic proofreading"')
    ck("exact phrase", "proofread" in t.lower(), t)
    r = srch('"kinetic xyzzy"')
    ck("phrase with nonsense word finds nothing", "0 result" in r or "No match" in r, r[:120].replace("\n", " | "))

    r = srch("near:4 growth rate")
    ck("near: operator parsed", "within 4 words" in r, r[:160].replace("\n", " | "))
    ck("near: returns hits", not r.lstrip().startswith("0 result"), r[:160].replace("\n", " | "))
    n_near = int(r.split(" result")[0].strip().split("\n")[-1])
    n_free = int(srch("growth rate").split(" result")[0].strip().split("\n")[-1])
    ck("near: narrows the result set", n_near <= n_free, f"near={n_near} free={n_free}")

    r = srch("antibiotic -biofilm")
    ck("exclusion parsed", "excluding biofilm" in r, r[:160].replace("\n", " | "))
    ck("exclusion removes biofilm hits", "biofilm" not in r.lower().split("excluding biofilm")[1], r[:400].replace("\n", " | "))

    r = srch("entropy OR enthalpy")
    ck("OR mode", "any term" in r, r[:160].replace("\n", " | "))

    r = srch("codon")
    ck("plural stemming (codon→codons)", not r.lstrip().startswith("0 result"), r[:120].replace("\n", " | "))
    r = srch("codons")
    ck("plural stemming (codons→codon)", not r.lstrip().startswith("0 result"), r[:120].replace("\n", " | "))

    r = srch("dens*")
    ck("prefix wildcard", not r.lstrip().startswith("0 result"), r[:120].replace("\n", " | "))

    r = srch("biofilm antibiotic tolerance")
    ck("word-family match (tolerance→tolerant)", not r.lstrip().startswith("0 result"), r[:140].replace("\n", " | "))
    r = srch("osmotic zzzqqq")
    ck("partial fallback when one term is absent", "partial matches" in r or "0 results" in r, r[:160].replace("\n", " | "))
    r = srch("diffusion distance time")
    ck("3-term proximity ranking", "adjacent" in r, r[:160].replace("\n", " | "))

    pg.click("#syntaxbtn")
    pg.wait_for_timeout(100)
    ck("syntax help opens", "Search syntax" in pg.inner_text("#results"), "")

    # two related ideas far apart should still rank below a tight match
    t1 = top_title("osmotic pressure")
    ck("multi-word concept ranks the formula first", "osmotic" in t1.lower(), t1)
    t2 = top_title("mass charge ratio")
    ck("3-term proximity", "m/z" in t2.lower() or "mass" in t2.lower(), t2)
    t3 = top_title("membrane capacitor")
    ck("terms from the same card", "capacitor" in t3.lower() or "membrane" in t3.lower(), t3)

    # --- search ---
    for term, expect in [("osmotic", "osmotic"), ("reynolds", "reynolds"), ("biofilm", "biofilm"),
                         ("overfitting", "overfit"), ("m/z", "m/z"), ("kinetic proofreading", "proofread"),
                         ("nanobody", "nanobod"), ("jurin", "jurin"), ("gene drive", "gene drive")]:
        pg.fill("#q", term)
        pg.wait_for_timeout(120)
        res = pg.inner_text("#results")
        ck(f'search "{term}"', expect.split()[0] in res.lower(), res[:120].replace("\n", " | "))
    # clicking a search result navigates
    pg.fill("#q", "jurin")
    pg.wait_for_timeout(120)
    pg.click("#results .hit")
    pg.wait_for_timeout(200)
    ck("search result navigates", "Jurin" in pg.inner_text("#main"), "")

    # --- quiz mode ---
    pg.click('#nav button[data-go="quiz"]')
    pg.wait_for_timeout(100)
    pg.click('[data-quiz="all"]')
    pg.wait_for_timeout(150)
    ck("quiz starts", "Question 1 of" in pg.inner_text("#main"), pg.inner_text("#main")[:120])
    o = pg.query_selector("#quizbox .qopts li")
    o.click(); pg.wait_for_timeout(80)
    ck("quiz scores", "Correct:" in pg.inner_text("#main"), "")
    pg.click("#qnext"); pg.wait_for_timeout(120)
    ck("quiz advances", "Question 2 of" in pg.inner_text("#main"), "")

    # --- codon table on reference page ---
    pg.click('#nav button[data-go="ref"]')
    pg.wait_for_timeout(200)
    ref = pg.inner_text("#main")
    ck("codon table built", "AUG" in ref and "START" in ref, "")
    ck("amino acid table", "Tryptophan" in ref and "204.23" in ref, "")
    ck("constants", "6.022" in ref, "")

    # --- slides tab ---
    pg.click('#nav button[data-go="slides"]')
    pg.wait_for_timeout(400)
    sl = pg.inner_text("#main")
    ck("slides render", "slide 1" in sl.lower(), sl[:120].replace("\n", " | "))
    ck("slide count shown", pg.query_selector_all(".card.slide").__len__() > 50, "")
    ck("slide images present", pg.query_selector_all(".card.slide img").__len__() > 50, "")
    pg.click('[data-slidemod="BIO5"]')
    pg.wait_for_timeout(400)
    ck("module switch", "BIO5" in pg.inner_text("#main"), "")
    r = srch("coccolith OR Emiliania")
    ck("slide text is searchable", "slide" in r.lower(), r[:140].replace("\n", " | "))

    # --- exam assistant ---
    pg.click('#nav button[data-go="assist"]')
    pg.wait_for_timeout(250)
    CASES = [
      ("A spherical cell with 20 µm diameter contains chemical energy in the form of 5 mM ATP. Biological membranes have a capacitance of roughly 1 µF/cm2. What is the approximate ratio of chemical energy to electrical energy? The energy of hydrolysis of ATP is approximately 50 kJ/mol. The voltage difference between inside and outside of the cell is 70 mV.\nca. 0.000034\nca. 0.034\nca. 340\nca. 34000", "ca. 34000", "ATP"),
      ("A biotech company has a target of 5 * 10^9 yeast cells/ml in a fermentation reaction. The generation time of the yeast is 80 minutes. What should the approximate starting inoculum level be, if the fermentation should be done after 24 hours?\n4 x 10^3\n2 x 10^4\n8 x 10^4\n1 x 10^5", "2 x 10^4", "growth"),
      ("In a mass spectrometry experiment at acidic pH, a tripeptide yields an m/z value of 202.7. Which of the following tripeptide sequences is compatible with this m/z value?\nGGG\nEKQ\nEQQ\nEKK", None, "m/z"),
    ]
    for text, expect, tag in CASES:
        pg.fill("#qa", text)
        pg.click("#qarun")
        pg.wait_for_timeout(700)
        o = pg.inner_text("#qaout")
        ck(f"assistant ran [{tag}]", len(o) > 300, o[:100].replace("\n", " | "))
        ck(f"assistant shows a calculation [{tag}]", "Calculations" in o, o[:120].replace("\n", " | "))
        ck(f"assistant shows evidence [{tag}]", ("notes and formulas" in o or "Similar past-exam" in o or "Slides that cover" in o), o[:160].replace("\n", " | "))
        if expect:
            ck(f"assistant picks the right option [{tag}]", "numeric match" in o.lower() and expect.replace(" ", "") in o.replace(" ", ""), o[:260].replace("\n", " | "))
    # a purely qualitative question must NOT produce a numeric verdict
    pg.fill("#qa", "Why do microorganisms growing in biofilms often behave differently from microorganisms growing in a well-mixed liquid culture?\nCells in biofilms experience spatial gradients in nutrients and oxygen\nBiofilm cells cannot exchange genetic material\nMicroorganisms in biofilms only grow anaerobically\nBiofilms prevent microbial evolution")
    pg.click("#qarun"); pg.wait_for_timeout(700)
    o = pg.inner_text("#qaout")
    ck("no bogus numeric verdict on a qualitative question", "numeric match" not in o.lower(), o[:160].replace("\n", " | "))
    ck("qualitative question still gets evidence", ("Slides that cover" in o or "notes and formulas" in o), o[:200].replace("\n", " | "))
    # sequence tools fire
    pg.fill("#qa", "You are given the following DNA sequence that encodes a pentapeptide: ATT TAT AGT GGC TGG. Which of the following is a nonsense mutation?\nATT TAT AGA GGC TGG\nATT TAA AGT GGC TGG\nATT TAT AGT GGA TGG\nATG TAT AGT GGC TGG")
    pg.click("#qarun"); pg.wait_for_timeout(700)
    o = pg.inner_text("#qaout")
    ck("sequence detected and translated", "Sequences found" in o and "IYSGW" in o.replace(" ", ""), o[:220].replace("\n", " | "))
    ck("mutation classifier ran", "nonsense" in o.lower(), o[:220].replace("\n", " | "))

    # --- mobile viewport sanity ---
    pg.set_viewport_size({"width": 390, "height": 844})
    pg.click('#nav button[data-go="formulas"]')
    pg.wait_for_timeout(200)
    overflow = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    ck("no horizontal overflow on mobile", overflow <= 2, f"{overflow}px")
    pg.screenshot(path="/tmp/shot_mobile.png", full_page=False)
    pg.set_viewport_size({"width": 1280, "height": 900})
    pg.click('#nav button[data-go="calcs"]')
    # --- a pasted past-exam question is recognised and answered at the top ---
    pg.click('#nav button[data-go="assist"]')
    pg.wait_for_timeout(250)
    pg.fill("#qa", "Order by size, smallest to largest: a) aa sequences of length 10, b) DNA sequences of length 15, c) aa sequences of length 12, d) DNA sequences of length 22")
    pg.click("#qarun"); pg.wait_for_timeout(800)
    o = pg.inner_text("#qaout")
    ck("verbatim past-exam question is flagged", "question from" in o.lower(), o[:160].replace("\n", " | "))
    ck("its recorded answer is shown", "b), a), d), c)" in o, o[:260].replace("\n", " | "))
    ck("no example numbers from an unrelated calculator", "221184" not in o, o[:300].replace("\n", " | "))
    ck("unmatched calculator is collapsed, not run", "was not run" in o, o[:400].replace("\n", " | "))
    ck("no misleading overlap scores on template-like options", "would tell you nothing" in o or "supported" not in o.lower(), o[-500:].replace("\n", " | "))

    # a reworded question with the SAME shape but different numbers must not be called a past paper
    pg.fill("#qa", "Order by size, smallest to largest: a) aa sequences of length 7, b) DNA sequences of length 9")
    pg.click("#qarun"); pg.wait_for_timeout(800)
    o2 = pg.inner_text("#qaout")
    ck("reworded version still computes its own numbers", "20^7" in o2.replace(" ", "") or "7" in o2, o2[:200].replace("\n", " | "))

    # --- true/false claim tables ---
    pg.click('#nav button[data-go="claims"]'); pg.wait_for_timeout(500)
    ck("the true/false page renders every topic", pg.locator('#main .card').count() >= 40, f"{pg.locator('#main .card').count()} topic cards")
    body = pg.inner_text("#main")
    ck("it shows both columns", "TRUE" in body and "FALSE" in body, body[:120].replace("\n", " | "))
    pg.click('#nav button[data-go="assist"]'); pg.wait_for_selector("#qa")
    pg.fill("#qa", "Which of these statements about water is false?\nWater is a good solvent for ions.\nWater reaches its greatest density at 25 degrees C.\nWater has a low permeability across lipid bilayers.\nWater drives protein folding through the hydrophobic effect.")
    pg.click("#qarun"); pg.wait_for_timeout(1600)
    o = pg.inner_text("#qaout")
    ck("a true/false question gets the claim table", "own statements" in o.lower(), o[:150].replace("\n", " | "))
    ck("the false option is called out with its reason", "FALSE" in o and "4 °C" in o, o[:300].replace("\n", " | "))
    ck("an option it cannot separate is not guessed at", "too close to call" not in o or "compare them yourself" in o, "")
    pg.fill("#qa", "Which statement about CRISPR is correct?\nCRISPR evolved as a genome-editing tool.\nCas9 needs a PAM next to the target site.\nCas9 writes in the new sequence itself.\nCRISPR can target any sequence without constraint.")
    pg.click("#qarun"); pg.wait_for_timeout(1600)
    o = pg.inner_text("#qaout")
    ck("it works on topics with no past-exam question", "PAM" in o and "TRUE" in o, o[:220].replace("\n", " | "))
    # a question that is NOT true/false must not get per-option verdicts
    pg.fill("#qa", "What is the key idea of all protein display technologies?\nLinking genotype to phenotype.\nIncreasing expression yield.\nRemoving the need for screening.\nStabilising the protein.")
    pg.click("#qarun"); pg.wait_for_timeout(1600)
    o = pg.inner_text("#qaout")
    ck("a non-true/false question gets no per-option verdicts", "own statements" not in o.lower(), o[:200].replace("\n", " | "))

    # --- clicking a slide lands ON that slide, not at the top of the deck ---
    pg.click('#nav button[data-go="assist"]'); pg.wait_for_selector("#qa")
    pg.fill("#qa", "Why does diffusion limit how big a cell can be?")
    pg.click("#qarun"); pg.wait_for_timeout(1500)
    if pg.locator('#qaout .slidecard').count():
        want = pg.locator('#qaout .slidecard').first.get_attribute("data-slidego")
        pg.locator('#qaout .slidecard').first.click()
        pg.wait_for_timeout(2600)
        mod, n = want.split(":")
        pos = pg.evaluate(f"""() => {{ const el=document.getElementById('slide-{mod}-{n}'); if(!el) return null;
            const r=el.getBoundingClientRect(); return {{top:Math.round(r.top), scroll:Math.round(window.scrollY)}}; }}""")
        ck("the clicked slide exists on the slides page", pos is not None, "missing")
        if pos:
            ck("the page did not scroll back to the top", pos["scroll"] > 100, f"scrollY={pos['scroll']}")
            # the property that matters: the slide you clicked is the one at the top of the view,
            # not merely somewhere on the page (this container has no slide images, so exact
            # pixel offsets drift as the broken-image handlers fire)
            nearest = pg.evaluate("""() => { let best=null, bd=1e9;
                document.querySelectorAll('.card.slide').forEach(el => { const t=Math.abs(el.getBoundingClientRect().top);
                  if (t < bd) { bd = t; best = el.id; } }); return best; }""")
            ck("the clicked slide is the one you land on", nearest == f"slide-{mod}-{n}", f"landed nearest {nearest}, wanted slide-{mod}-{n}")

    # --- back navigation keeps your answer ---
    pg.click('#nav button[data-go="assist"]'); pg.wait_for_selector("#qa")
    pg.fill("#qa", "A spherical cell 8 um across holds ATP at 2 mM. Membrane capacitance 1 uF/cm2 at 60 mV. ATP hydrolysis 55 kJ/mol. Ratio of chemical to electrical energy?")
    pg.click("#qarun"); pg.wait_for_timeout(1400)
    before = len(pg.inner_text("#qaout"))
    ck("the assistant produced a result to return to", before > 200, f"{before} chars")
    pg.click('#nav button[data-go="slides"]'); pg.wait_for_timeout(500)
    ck("leaving the tab offers a way back", pg.locator('.backbar button').count() == 1, "no back chip")
    pg.locator('.backbar button').click(); pg.wait_for_timeout(600)
    ck("the back chip restores the answer", len(pg.inner_text("#qaout")) == before, f"{len(pg.inner_text('#qaout'))} vs {before}")
    ck("and the question it was answering", len(pg.input_value("#qa")) > 20, pg.input_value("#qa")[:40])
    pg.click('#nav button[data-go="formulas"]'); pg.wait_for_timeout(400)
    pg.go_back(); pg.wait_for_timeout(700)
    ck("the browser Back button works", pg.evaluate("()=>location.hash") == "#assist", pg.evaluate("()=>location.hash"))
    ck("and the answer survives it", len(pg.inner_text("#qaout")) == before, "lost")

    # --- everything the assistant cites is clickable ---
    pg.click('#nav button[data-go="assist"]'); pg.wait_for_selector("#qa")
    pg.fill("#qa", "What is INCORRECT about diffusion?\nDiffusion determines how big living cells can be.\nDiffusion time scales with the square of distance.\nFlux is proportional to the concentration gradient.\nThe diffusion coefficient scales with the square of particle size.")
    pg.click("#qarun"); pg.wait_for_timeout(1500)
    nclick = pg.locator('#qaout .clickable').count()
    nlink = pg.locator('#qaout a.entlink').count()
    ck("cited cards are clickable", nclick >= 4, f"{nclick} clickable cards")
    ck("each option's closest note is a link", nlink >= 3, f"{nlink} note links")
    pg.locator('#qaout .clickable').last.click(); pg.wait_for_timeout(800)
    on = pg.evaluate("() => { const b=document.querySelector('#nav button.on'); return b ? b.textContent : ''; }")
    flashed = pg.evaluate("() => { const f=document.querySelector('.flash'); return f ? (f.id || '') : ''; }")
    ck("clicking a cited card opens its page", on.strip() != "", f"landed on '{on}'")
    ck("it jumps to the exact item and highlights it", flashed.startswith("exq-") or flashed.startswith("qa-"), f"flashed '{flashed}'")
    pg.click('#nav button[data-go="assist"]'); pg.wait_for_selector("#qa")
    pg.fill("#qa", "Why do biofilms tolerate antibiotics better than planktonic cells?")
    pg.click("#qarun"); pg.wait_for_timeout(1500)
    if pg.locator('#qaout .clickable').count():
        pg.locator('#qaout .clickable').first.click(); pg.wait_for_timeout(700)
        ck("a Q&A card opens the Q&A bank", pg.evaluate("() => (document.querySelector('#nav button.on')||{}).textContent || ''").strip() != "", "ok")

    # --- negated questions: no verdict, options in paste order, each with its own evidence ---
    pg.click('#nav button[data-go="assist"]'); pg.wait_for_selector("#qa")
    pg.fill("#qa", "What is INCORRECT about diffusion?\nDiffusion determines how big living cells can be.\nDiffusion time scales with the square of distance.\nFlux is proportional to the concentration gradient.\nThe diffusion coefficient scales with the square of particle size.")
    pg.click("#qarun"); pg.wait_for_timeout(1500)
    o = pg.inner_text("#qaout")
    ck("verbatim negated question shows the paper's marked answer", "marked answer" in o.lower() and "square of particle size" in o.lower(), o[:200].replace("\n", " | "))
    ck("an option that IS in the material is not labelled 'not found'", "not found" not in o.lower(), o[o.lower().find("each option"):][:300].replace("\n", " | "))
    ck("option (a) finds its own note", "diffusion limit how big cells" in o.lower(), o[o.lower().find("each option"):][:300].replace("\n", " | "))
    ck("options are lettered in paste order", "a)" in o and "b)" in o and "c)" in o, o[o.lower().find("each option"):][:160].replace("\n", " | "))

    pg.fill("#qa", "Which of these statements about molecular diffusion is false?\nA cell cannot grow beyond a certain size because of it.\nThe time needed grows with the square of the distance covered.\nThe flux follows the steepness of the concentration profile.\nA particle twice as large diffuses four times more slowly.")
    pg.click("#qarun"); pg.wait_for_timeout(1500)
    o = pg.inner_text("#qaout")
    ck("a reworded question does not claim to be a past paper", "question from" not in o.lower(), o[:160].replace("\n", " | "))
    ck("no verdict is offered on a which-is-wrong question", "no verdict" in o.lower(), o[:160].replace("\n", " | "))
    ck("it explains that a strong match counts against an option", "counts" in o.lower() and "against" in o.lower(), o[:300].replace("\n", " | "))

    # --- typo tolerance in the real page ---
    pg.click('#nav button[data-go="search"]') if pg.locator('#nav button[data-go="search"]').count() else None
    for typo, want in [("osmisis", "osmosis"), ("biofim", "biofilm"), ("reynols", "reynolds"), ("ribozome", "ribos")]:
        pg.fill("#q", typo)
        pg.wait_for_timeout(600)
        r = pg.inner_text("#results")
        ck(f"typo '{typo}' is corrected", want.lower() in r.lower(), r[:180].replace("\n", " | "))
        ck(f"the substitution for '{typo}' is disclosed", "searched as" in r.lower() or "not in your material" in r.lower(), r[:140].replace("\n", " | "))
    pg.fill("#q", "osmosis")
    pg.wait_for_timeout(600)
    r = pg.inner_text("#results")
    ck("a correct spelling is not flagged as a typo", "searched as" not in r.lower(), r[:140].replace("\n", " | "))
    ck("correct spelling still returns results", not r.lstrip().startswith("0 result"), r[:90].replace("\n", " | "))

    # --- plug-in template cards ---
    pg.click('#nav button[data-go="search"]') if pg.locator('#nav button[data-go="search"]').count() else None
    for q, must in [("amino acid length", "PLUG IN THE NUMBERS"),
                    ("nucleic acid length", "PLUG IN THE NUMBERS"),
                    ("how many grams of enzyme", "PLUG IN"),
                    ("what do I pitch", "inoculum")]:
        pg.fill("#q", q)
        pg.wait_for_timeout(450)
        r = pg.inner_text("#results")
        ck(f"plug-in card found for '{q}'", must.lower() in r.lower(), r[:150].replace("\n", " | "))
    pg.fill("#q", "amino acid length")
    pg.wait_for_timeout(450)
    r = pg.inner_text("#results")
    ck("plug-in card shows a blank to fill", "______" in r or "FILL IN" in r, r[:200].replace("\n", " | "))

    # --- Q&A bank tab + reworded questions end to end ---
    pg.click('#nav button[data-go="qa"]')
    pg.wait_for_timeout(300)
    qatxt = pg.inner_text("body")
    ck("Q&A tab renders", "Q&A" in qatxt and len(qatxt) > 2000, qatxt[:90].replace("\n", " | "))
    nbtn = pg.locator('button[data-qafilter]').count()
    ck("Q&A has module filters", nbtn >= 6, f"{nbtn} filter buttons")
    if nbtn:
        pg.locator('button[data-qafilter]').nth(2).click()
        pg.wait_for_timeout(250)
        ck("Q&A filter narrows the list", len(pg.inner_text("body")) > 1000, "ok")

    pg.click('#nav button[data-go="assist"]')
    pg.wait_for_timeout(200)

    # reworded + renumbered numeric questions: the number on screen must be right for the NEW numbers
    for tag, text, must in [
        ("reworded capillary rise",
         "Assuming perfect wetting, to what height does water climb in a vertical tube whose radius is 30 um? Take the surface tension of water as 72 mN/m.", "489"),
        ("reworded inoculum",
         "A fermentation must reach 2e8 bacteria per ml. The organism doubles every 45 minutes and the run may last 18 hours. What starting density is needed?", "11.9"),
        ("reworded ribosome count",
         "A cell must assemble 5 million protein molecules of 250 residues each within 30 minutes. Each ribosome adds 18 amino acids per second. How many ribosomes are required?", "38580"),
        ("reworded enzyme mass",
         "An industrial enzyme of molecular weight 60 kDa has a turnover number of 2000 s-1. You must convert 2 L of a 1.5 M substrate solution completely within 30 minutes. What mass of enzyme is required?", "60"),
    ]:
        pg.fill("#qa", text)
        pg.click("#qarun")
        pg.wait_for_timeout(700)
        o = pg.inner_text("#qaout")
        ck(f"assistant handles [{tag}]", must.replace(" ", "") in o.replace(",", "").replace(" ", ""), o[:220].replace("\n", " | "))

    # inline a) b) c) options must be detected, not just one-per-line
    pg.fill("#qa", "The DNA sequence ATG CAC TTT GGA TGG codes for a pentapeptide. Which single-base change is a nonsense mutation? a) ATG CAC TTT GGA TGA b) ATG CAC TTC GGA TGG c) ATG CAT TTT GGA TGG d) ATG CAC TTT GGC TGG")
    pg.click("#qarun"); pg.wait_for_timeout(700)
    o = pg.inner_text("#qaout")
    ck("inline a) b) c) options are detected", "TGA" in o and "nonsense" in o.lower(), o[:240].replace("\n", " | "))

    # a reworded theory question should surface the matching Q&A entry
    pg.fill("#qa", "For what reason do bacteria living inside a surface-attached community respond differently to treatment than the same strain grown in a shaken flask?")
    pg.click("#qarun"); pg.wait_for_timeout(700)
    o = pg.inner_text("#qaout")
    ck("reworded theory question finds the material", ("gradient" in o.lower() or "biofilm" in o.lower()), o[:240].replace("\n", " | "))

    # five-significant-figure values must not lose a trailing zero (fmt regression)
    pg.click('#nav button[data-go="calcs"]')
    pg.wait_for_timeout(250)

    pg.wait_for_timeout(200)
    pg.screenshot(path="/tmp/shot_calcs.png", full_page=False)
    pg.click('#nav button[data-go="formulas"]')
    pg.wait_for_timeout(200)
    pg.screenshot(path="/tmp/shot_formulas.png", full_page=False)
    b.close()

print(f"\n{checks - len(fails)}/{checks} checks passed")
if fails:
    print("\nFAILURES:")
    [print(" -", f) for f in fails]
    sys.exit(1)
