// Theory notes per module, condensed from lecture slides + speaker notes + exercises + compendia.
const THEORY = {
BIO1: { title:'BIO1 — The characteristics and physical requirements of life', lecturer:'Prof. Alexander K. Buell',
 objectives:['Understand the physical properties and requirements of living systems','Simple calculations on molecular diffusion','Simple calculations on pressure-driven flow','Simple energy conversions','Osmotic pressure of a solution','Simple calculations on capillary transport'],
 sections:[
 {h:'What is life?', b:[
  'NASA definition: "a self-sustaining chemical system capable of Darwinian evolution". There is NO universally accepted definition — borderline cases (viruses, viroids, prions, xenobots, plant/robot hybrids) show only some of the properties.',
  'Characteristics of systems we all agree are alive: (1) out of thermodynamic equilibrium, with a constant flux of matter and energy (metabolism) — a steady state, since thermodynamic equilibrium = death; (2) they appear to violate the second law but do not — the local decrease in entropy is paid for by a larger increase elsewhere; (3) evolution from simple to complex; (4) cellular organisation separating inside from outside.',
  'Equilibrium vs steady state (exam favourite): both have constant concentrations, but at equilibrium there is DETAILED BALANCE — every microscopic process is exactly balanced by its reverse and there is no net flux. At steady state there is a flux and no detailed balance. Only equilibrium is a free-energy minimum.',
  'Viruses are often not considered alive: no own metabolism, they hijack the host machinery. But they reproduce, mutate and adapt.']},
 {h:'Energy: harvesting, storing, using', b:[
  'Forms life can harvest: light (photosynthesis — NOT at the origin of life), energy-rich inorganic compounds (chemolithotrophy, e.g. pyrite FeS2), energy-rich organic compounds (chemoorganotrophy), and possibly environmental gradients in chemical species or temperature (postulated for early organisms).',
  'Life is an interplay of anabolism (building complex molecules, uses energy) and catabolism (breaking them down, releases energy).',
  'How energy is STORED: ion gradients (salt ions, protons); long-lived energy-rich molecules (fat, starch); short-lived energy-rich molecules (ATP, NADH); charge separation across the membrane.',
  'Key subtlety: ATP at its EQUILIBRIUM concentration stores nothing. Energy is available only from a system held away from equilibrium.',
  'What energy is used for: synthesis of chemicals; molecular movement — directed (work) and disordered (heat); information processing. Muscles are not very efficient, but the brain is orders of magnitude more energy-efficient than the best computers.']},
 {h:'Requirements for life and where it is found', b:[
  'Life as we know it requires: liquid water, an energy source, temperatures compatible with biomolecules.',
  'Helpful but probably not strictly necessary: a magnetic field and dense atmosphere (radiation shielding), large gas planets deflecting comets, a large moon.',
  'The "Goldilocks"/habitable zone is defined mostly by the possible presence of liquid water. The anthropic principle (observation selection effect): we can only observe a universe capable of producing observers.',
  'Why water: very polar, forms strong hydrogen bonds, excellent solvent for polar and ionic species; central to the energetics of protein folding (hydrophobic effect); low permeability of lipid bilayers to polar species. Density maximum at ~4 °C (density anomaly) — NOT 25 °C.',
  'Life is found in hot springs, salt lakes, black smokers, deep underground, under Antarctic ice, the deep sea, and up to 50 km in the atmosphere. Simple life resists freezing, drying, high salt, radiation (Deinococcus radiodurans survives 3000× the human lethal dose), outer space and asteroid impact. ~99 % of all species that ever existed are extinct, yet life itself is extremely resilient.']},
 {h:'Origin of life', b:[
  'Two scientific possibilities: abiogenesis here on Earth, or panspermia (seeding from space). Either way, life appeared almost as soon as it physically could — isotope evidence (high ¹²C/¹³C ratio) in 4.1-billion-year-old zircon inclusions. Going multicellular appears to have been harder than starting life.',
  'Miller (1953): amino acids form abiotically under simulated early-earth conditions (H2, CH4, NH3, water, electric discharge).',
  'RNA world hypothesis: RNA both stores information AND catalyses (ribozymes). The peptidyl transferase centre of the ribosome is made entirely of RNA. This solves the chicken-and-egg problem of information vs catalysis. RNA world may itself have been preceded by an energy metabolism.',
  'Self-replication: Addy Pross — dynamic kinetic stability. Error-prone self-replicators competing for the same resources drive complexification. Autocatalysis is the key chemical concept.',
  'Dissipative structures (Prigogine): self-organising structures maintained by the dissipation of energy. Life may be a dissipative structure whose complexification is driven by ever more efficient entropy production.',
  'Life has reshaped the planet: oxygen in the atmosphere, chalk cliffs and coral reefs, coal and petroleum deposits, albedo changes. (Basaltic rock is volcanic — NOT biological.)']},
 {h:'Physical constraints and transport', b:[
  'The main physical constraints: gravitational force (F ∝ L³ while strength ∝ L², so stress ∝ L), diffusion (t ∝ x²), limited energy supply/density, and fluid transport by capillarity or pressure.',
  'These constrain body size on land, in water (buoyancy relieves weight → whales) and in the air, the height of trees, and the size of cells.',
  'Because life is out of equilibrium, transport is essential: (1) matter — nutrients in, waste out, water, O2/CO2, by diffusion, molecular motors, capillary and pressure-driven flow; (2) energy — tied to matter transport (ATP, protons, Na⁺); (3) information — diffusion, molecular motors, action potentials.',
  'Speed ranking over mm–cm: diffusion (slowest) < molecular motors < pressure-driven flow.',
  'Diffusion: spontaneous, down a gradient, statistical. ⟨x⟩ = 0 (all directions equally likely) so we use ⟨x²⟩ = 2Dt. Fick: J = −D ∂c/∂x. D from Stokes–Einstein: D = kBT/(6πηR) — depends on SIZE, not mass or density.',
  'Turing patterns: diffusion normally smooths gradients, but coupled to reactions with an activator and an inhibitor of DIFFERENT diffusion coefficients, it amplifies fluctuations into stable patterns (animal coats, Min oscillations in cell division).',
  'Capillarity: Jurin’s law h = 2γcosθ/(ρgr). Low Reynolds number flow (Re = ρuL/η) is laminar — bacteria live at Re ≈ 1e-5, where mixing happens only by diffusion. Pressure-driven (Poiseuille) flow, Q ∝ d⁴, is how large organisms move nutrients fast.',
  'Scaling laws: Y = Y0 M^b (metabolic rate b ≈ 3/4) from space-filling fractal networks.',
  'Life senses essentially every physical signal: light, sound, electric and magnetic fields, chemical gradients, temperature (Nobel 2021, heat-sensitive channels). Birds may sense magnetic fields by a radical-pair mechanism.']},
 {h:'Bioengineering take-homes', b:[
  'Biology offers: billions of years of evolved solutions, biochemistry/catalysis, movement, stress resilience, aero-/hydrodynamics, materials, circular economy, self-assembly, self-healing, sensing, intelligence.',
  'Biology builds BOTTOM-UP by self-assembly (structure encoded in molecular properties, no external control); classical engineering is TOP-DOWN.',
  'Evolution is a "blind watchmaker": random tinkering on a fitness landscape, occasionally improving. Engineers usually aim to understand a system fully before modifying it.']}
 ]},

BIO2: { title:'BIO2 — The central dogma and information content in a cell', lecturer:'Prof. Alexander K. Buell',
 objectives:['Understand information flow from gene to protein (central dogma, gene regulation)','Work with the genetic code','Understand how information can be encoded in DNA in non-biological contexts','Understand PCR, gene sequencing, CRISPR/Cas','Understand the basic approaches of synthetic biology'],
 sections:[
 {h:'Genotype, phenotype, central dogma', b:[
  'Genotype = the digital information stored in the genes; phenotype = its physical manifestation.',
  'Central dogma: DNA → RNA → protein. Replication (DNA polymerase), transcription (RNA polymerase), translation (ribosome). Information never flows back from protein to nucleic acid.',
  'Viral extensions: RNA → DNA (reverse transcriptase, retroviruses) and RNA → RNA (RdRp). Protein → RNA and protein → DNA are NEVER valid.',
  'There is no natural process that copies a protein from a protein — prions propagate a conformation, not a sequence.']},
 {h:'DNA: structure, compaction, replication', b:[
  'Watson & Crick 1953: double helix; the base pairing immediately suggested the copying mechanism. A–T (2 H-bonds), G–C (3 H-bonds). Major and minor groove. Purines (A, G) vs pyrimidines (C, T, U).',
  'DNA is a polyelectrolyte (negatively charged) and would form an expanded random coil; 2 m of DNA per human cell must fit into a ~5 µm nucleus.',
  'Compaction: positively charged histone proteins (Lys/Arg rich) bind the negatively charged DNA → nucleosomes → chromatin. Euchromatin = loosely packed and transcriptionally accessible; heterochromatin = densely packed.',
  'Replication is fast AND accurate (≈1000 nt/s in E. coli; error rate ~1e-9 after proofreading and mismatch repair). Double-strandedness allows error correction after synthesis — impossible for proteins.',
  'DNA origami: base-pairing rules let you design nanoscale structures and machines with atomic precision; main limitation is scalability.']},
 {h:'PCR and sequencing', b:[
  'PCR (Mullis, Nobel 1993): repeated cycles of melting, primer annealing and extension → exponential amplification, N = N0·2ⁿ. Needs a thermostable polymerase (Taq from Thermus aquaticus) and primers that define what is amplified. Used in diagnostics, forensics, archaeology. PCR amplifies DNA — RNA needs reverse transcription first.',
  'Three generations of sequencing: (1) chain termination (Sanger) — strands of different length separated chromatographically; (2) sequencing by synthesis — fluorescent nucleotides read off as a complementary strand is made (short reads); (3) nanopore — a long strand is translocated through a pore and the ionic current change identifies each base (long reads).',
  'Human genome project 1990–2003, $2.7 billion; today thousands of genomes overnight.',
  'Genome size does not scale with complexity (C-value paradox): some ferns have far larger genomes than humans, mostly repeats. In bacteria most of the genome codes for protein; in eukaryotes only a small fraction does.',
  'Personal genetic data: by sharing yours you also share your relatives’. 23andMe went bankrupt after a data breach.']},
 {h:'RNA, translation and the genetic code', b:[
  'DNA vs RNA chemistry: RNA has an OH on the 2′ carbon of the ribose; DNA (deoxyribose) does not. RNA uses uracil instead of thymine. If you are shown a structure you must be able to tell which it is.',
  'Roles: DNA = long-term storage (half-life hundreds–thousands of years, error rate 1e-9); RNA = short-term messaging (half-life hours, error rate 1e-5), also because RNases are everywhere. Types: mRNA, tRNA, rRNA, snRNA.',
  'The genetic code: 4³ = 64 codons for 20 amino acids + stop (two bases would give only 16 — not enough). AUG = start (Met, but Met also occurs internally); UAA, UAG, UGA = stop. The code is degenerate (redundant), which buffers many point mutations.',
  'Kinetic proofreading: equilibrium codon–anticodon binding would give an error rate of only ~1 in 10, but the observed rate is ~1 in 10⁴. Extra high-energy intermediates (GTP hydrolysis) give a second chance to reject the wrong tRNA. Each additional intermediate multiplies the specificity — low error rates cost free energy.',
  'mRNA vaccines: deliver the recipe (mRNA) rather than the antigen; the cell makes the protein and the immune system responds. The transient nature of mRNA makes it challenging but, as far as we know, safe.']},
 {h:'Gene regulation', b:[
  'Why regulate: making unneeded proteins is wasteful; specialised cells need only a subset; bacteria must respond to changing nutrients.',
  'Positive regulation: an activator recruits RNA polymerase. Negative regulation: a repressor blocks the operator.',
  'Operons cluster genes with RELATED functions so their products are made together in matching amounts (lac operon: β-galactosidase, permease, transacetylase).',
  'lac operon logic = Lactose AND NOT Glucose. No lactose → repressor bound → off. Lactose (allolactose) → repressor released. Low glucose → cAMP high → cAMP·CRP activator bound → strong transcription. Both sugars present → cAMP low → no activator → only weak expression.',
  'Eukaryotic regulation occurs at every step: transcription, mRNA processing (splicing: introns out, exons kept), translation and post-translation. General and specific transcription factors plus enhancers decide whether RNA polymerase II transcribes. One TF can co-regulate many genes (regulons) — e.g. one drought signal triggers many genes.',
  'Epigenetics: heritable changes in gene expression without DNA sequence change — DNA methylation and histone modification (acetylation, methylation).']},
 {h:'Information content and DNA data storage', b:[
  'A nucleotide carries 2 bits; an amino acid needs 5 bits (2⁵ = 32 ≥ 20). Copy numbers need ⌈log₂N⌉ extra bits. 8 bits = 1 byte.',
  'E. coli: genome 4.6 Mbp ≈ 1.15 MB; transcriptome ≈ 0.45 MB; proteome ≈ 0.44 MB; metabolome ≈ 425 B. Genome and "everything else" are comparable — and the estimate for the rest of the cell is very conservative (no PTMs, assembly states, lipids, localisation).',
  'Consequence: DNA alone is NOT enough to re-create an organism. The DNA must be placed in a cell that already has the machinery — relevant for the de-extinction discussion in BIO4.',
  'Data density in E. coli ≈ 1e15 GB/m³, some 10⁷ times denser than an SSD. DNA is slow to read/write and not yet economically competitive, but it is stable for decades–millennia and energy efficient (close to the Landauer limit).']},
 {h:'Extra detail from the compendia (DNA structure)', b:[
  'The double helix is right-handed in its standard B form; the two strands are antiparallel (5′→3′ against 3′→5′). Some sequences allow a left-handed (Z) twist, some DNA is circular, and some small viruses carry single-stranded genomes.',
  'The backbone is sugar–phosphate (negatively charged, hence polyelectrolyte); the bases point inward and pair A–T (2 H-bonds) and G–C (3 H-bonds), so GC-rich DNA melts at a higher temperature.',
  'Major and minor grooves: proteins read the sequence mainly through the major groove without opening the helix.',
  'Because all genes have the same overall 3D form, the difference between two genes lies only in the ORDER and NUMBER of the four building blocks — the insight that made the genetic code conceivable.',
  'Supercoiling adds further structure and is managed by topoisomerases.'
 ]},
 {h:'Recombinant DNA, CRISPR and synthetic biology', b:[
  'Tools: restriction enzymes cut defined sequences; ligases join fragments; plasmids with multiple cloning sites act as vectors; selectable markers (e.g. ampicillin resistance, lacZ blue/white) identify successful recombinants; competent cells take up DNA via heat shock or electroporation. Circular plasmid DNA replicates independently; linear DNA can integrate into the chromosome.',
  'CRISPR-Cas: originally a bacterial adaptive immune system. Cas9 guided by a gRNA makes a site-directed double-strand break anywhere you know the sequence. Doudna & Charpentier, Nobel 2020. Applications: disease models, gene silencing, therapeutics (first FDA-approved CRISPR therapy Casgevy for sickle-cell disease, Dec 2023), GMOs.',
  'Ethics: editing human embryos or germline is considered unethical by regulatory bodies because the changes are heritable and our knowledge is incomplete (He Jiankui, 3 years in prison). Somatic editing is being actively pursued.',
  'Biotechnology: cell factories make insulin (formerly from pig pancreas), growth hormone (formerly from cadaver brains), interferons, factor VIII, erythropoietin, tPA. GMO crops: golden rice (β-carotene/vitamin A), salt-tolerant tomatoes. Other examples: yeast-produced heme for plant-based meat, recombinant dairy proteins, hop flavours, spider silk, vinblastine.',
  'Synthetic biology: standardised, modular genetic parts (BioBricks, iGEM) turn biology into an engineering discipline.']}
 ]},

BIO3: { title:'BIO3 — Proteins', lecturer:'Prof. Alexander K. Buell',
 objectives:['Understand technologically relevant roles of proteins (enzymes, antibodies, ion channels, materials)','Understand how proteins are made and engineered','Understand basic physical principles of protein folding and assembly'],
 sections:[
 {h:'Amino acids and structure levels', b:[
  'Primary = sequence; secondary = α-helix / β-sheet (backbone H-bonds); tertiary = 3D fold of one chain; quaternary = assembly of several chains (e.g. hemoglobin).',
  'The 20 amino acids cover a large part of chemical space: hydrophobic/aliphatic (A V I L M), aromatic (F Y W), polar uncharged (S T N Q), positively charged (K R H), negatively charged (D E), special (G smallest and non-chiral with maximum conformational freedom; P restricts the backbone; C forms disulfide bonds).',
  'You must be able to recognise an amino acid from its structure and name its class (acidic, basic, aromatic, aliphatic), and to convert a sequence into an HP sequence.',
  'Post-translational modifications extend the chemical diversity further.']},
 {h:'Folding: why and how', b:[
  'Anfinsen: the native structure is determined by the amino acid sequence alone. Levinthal paradox: an exhaustive search of 3¹⁰⁰ conformations would take longer than the age of the universe, so folding cannot be a random search. Resolution: the free-energy landscape is FUNNEL-shaped and guides the chain downhill.',
  'Driving forces: hydrophobic effect (mostly entropic — water near a hydrophobe is less mobile); hydrogen bonds (~20–25 kJ/mol each, but roughly equal in number folded and unfolded, so they largely cancel); ionic interactions (salt bridges); van der Waals; aromatic interactions. Against folding: chain entropy loss (≈ n·kB·ln3 ≈ 100 kBT for 100 aa ≈ 250 kJ/mol).',
  'Because several large terms nearly cancel, proteins are only MARGINALLY stable.',
  'HP model (Dill 1989): only two residue types, H and P, on a lattice. Simple but captures the physics; searching sequence and conformation space is NP-complete. About 2 % of 30-bead HP sequences have a unique ground state.',
  'Intrinsically disordered proteins (IDPs): up to 50 % of eukaryotic proteins contain regions with no defined structure. They do signalling and regulation, often fold upon binding, drive liquid–liquid phase separation and provide entropic elasticity — but they do NOT catalyse metabolic reactions (that needs a defined active site).']},
 {h:'Misfolding, aggregation and phase separation', b:[
  'Loss of solubility causes disease by loss of function and/or gain of toxic function ("life on the edge" hypothesis); it is also a major problem in biotech and pharma.',
  'Amyloid diseases are largely neurodegenerative (Alzheimer’s, Parkinson’s, Huntington’s, prion diseases) plus systemic amyloidoses and type-2 diabetes.',
  'Sickle-cell disease: the first molecular disease; a single point mutation E6V replaces a hydrophilic by a hydrophobic residue, making hemoglobin aggregate into fibrils that deform red blood cells.',
  'Liquid–liquid phase separation (LLPS): weak multivalent interactions (often with RNA) make a dense protein phase. Parameter χ measures protein–protein vs protein–solvent interaction; mixing entropy opposes separation. LLPS forms membrane-less organelles involved in stress response and gene regulation, and high local concentration can promote irreversible aggregation.']},
 {h:'Allostery and molecular machines', b:[
  'Allostery ("the second secret of life", Monod): regulation by an effector binding AWAY from the active site. Cooperativity is a special case — hemoglobin binds O2 cooperatively (sigmoidal curve), myoglobin does not (hyperbolic).',
  'Bohr effect: at low pH hemoglobin’s O2 affinity drops, so working (acidic) muscle gets more oxygen.',
  'Glucose-responsive insulin: a macrocycle and a glucose analogue attached to insulin bind each other at low glucose (hindering receptor binding); external glucose outcompetes them at high glucose → activity depends on glucose concentration.',
  'ATP synthase: a rotary motor. F0 converts the proton gradient into rotation; F1 uses the rotation to make ATP from ADP + Pi (and can run in reverse). Believed to pre-date LUCA.',
  'Voltage-gated ion channels: lipid bilayers are nearly impermeable to ions, so channels and pumps control transport. A voltage-gated channel is the biological equivalent of a TRANSISTOR (a voltage-controlled switch); together with the Na⁺/K⁺ distribution they generate the action potential, which consumes a large fraction of human energy.']},
 {h:'Enzymes', b:[
  'Essentially every biochemical reaction in a cell is enzyme-catalysed. Advantages over industrial catalysts: specificity, selectivity, kinetic control, regulation, ambient conditions. Costs: expensive to make, fragile.',
  'A catalyst lowers the activation barrier ΔG‡ without changing ΔG of the reaction. Rate ∝ exp(−ΔG‡/RT); at room temperature RT ≈ 2.5 kJ/mol, so every 2.5 kJ/mol costs a factor e.',
  'Active sites often contain metal ions (carbonic anhydrase: Zn, up to 6e5 reactions/s — attractive for carbon capture).',
  'Nitrogenase: the only enzyme that fixes N2 → NH3, at ambient conditions, using a MoFe cluster. Compare with Haber–Bosch: >30 GJ/ton NH3 ≈ 510 kJ/mol, run at 400–500 °C as a compromise between rate and (Le Chatelier-worsened) yield. Biology uses 16 ATP per N2 ≈ 240 kJ/mol NH3 — about twice as efficient, and not from fossil fuel.',
  'Industrial enzymes: cellulases (biomass → glucose), PETases (evolved in decades to degrade PET), lipases in detergents, carbonic anhydrase for carbon capture.',
  'Improving enzymes: rational design (needs mechanism + structure; computational design is the new frontier, e.g. designed serine hydrolases) or directed evolution (Frances Arnold, Nobel 2018) — random variation + high-throughput screening/selection, repeated. Most variants are neutral or harmful; destabilisation must be counteracted.']},
 {h:'Antibodies, nanobodies, display', b:[
  'Antibodies are large glycoproteins binding targets with high specificity and affinity, neutralising pathogens/toxins and marking them for degradation. Each IgG has TWO antigen-binding sites.',
  'Diversity: V(D)J recombination (>10⁷ combinations) + junctional errors + somatic hypermutation and affinity maturation.',
  'Applications: Western blot, tissue staining, diagnostics, therapeutics (e.g. Lecanemab for early Alzheimer’s — with risk of brain swelling/bleeding since antibodies trigger inflammation).',
  'Nanobodies: single-domain antibodies from camelids (discovered in a student lab practical). Advantages: small (better tissue penetration and renal clearance), stable against proteases and low pH (possible oral use), can reach epitopes full antibodies cannot (e.g. enzyme active sites).',
  'Display technologies: the key idea is LINKING GENOTYPE AND PHENOTYPE so the sequence can be retrieved after selecting on function. In phage display the gene sits inside the phage and the protein is on its surface; cycles of binding (panning), washing, elution and amplification enrich binders. Used to improve affinity, or to select binders under specific conditions (e.g. binding insulin at pH 4).',
  'Antivenom: recombinant/nanobody antivenoms for elapid bites; dosing is a stoichiometry calculation.']},
 {h:'Making, measuring and degrading proteins', b:[
  'Chemical (solid-phase) synthesis: easy incorporation of non-natural amino acids, but ~99 % yield per coupling limits length (>50 aa impractical) and purity. Recombinant expression: arbitrarily complex and large proteins, high purity (error rate ~1e-4), no organic solvents, but only a limited number of non-canonical amino acids.',
  'Genetic code expansion: re-assign a rare codon (usually the amber stop) using an ORTHOGONAL tRNA/synthetase pair from another organism, engineered by directed evolution.',
  'Mass spectrometry measures mass/charge (m/z). Proteomics: bottom-up (digest → LC → fragment → identify against databases) or top-down (intact proteins, better for isoforms). Mass spectrometry is THE method of proteomics.',
  'Degradation: ubiquitin tagging → proteasome → amino acids recycled (a near-circular economy). PROTACs are bifunctional drugs that force a target protein together with the ubiquitination machinery so it is destroyed — many in clinical trials, mostly in oncology.']},
 {h:'Proteins as food and materials', b:[
  'Biomass pyramid: a huge plant biomass supports a much smaller animal biomass, so animal protein is an inefficient route. Alternatives: plants directly, cultured meat, recombinant animal proteins from microorganisms, mycoprotein, insect protein.',
  'Self-assembly: molecules adopt defined arrangements without external control, via many weak reversible interactions — virus capsids, ribosomes, cytoskeletal filaments, lipid bilayers.',
  'Amyloid fibrils are extremely ordered and mechanically remarkable; amyloid films can be used to pull toxic metal ions (lead, mercury, uranium) out of wastewater.',
  'Protein films as plastic substitutes (e.g. pea protein, Xampla). Spider silk: mechanically superior to silkworm silk; spiders cannot be farmed, so recombinant production + biomimetic spinning (microfluidics) is the route.',
  'Big picture: digital DNA information becomes analog protein function. Information content and processing of a cell cannot be read from DNA alone — the cell is the hardware on which the DNA software runs.']}
 ]},

BIO4: { title:'BIO4 — An engineering perspective on evolution and ecology', lecturer:'Prof. Alexander K. Buell',
 objectives:['Understand how much genetic variation there is and how we know','Mechanisms generating genetic diversity','Understand how viruses work','Understand evolution principles used technologically','Understand the ecological impact of gene drive, de-extinction and genetic engineering'],
 sections:[
 {h:'Biodiversity and common descent', b:[
  '~8.7 million eukaryotic species estimated, only ~1.2 million described; plus millions of bacteria, archaea and viruses. ~99 % of all species that ever lived are extinct.',
  'All known life shares a common ancestor, LUCA (possibly ~4.2 billion years old). Evidence: the universal genetic code, shared core machinery, and rRNA sequence similarity across all life.',
  'Phylogenetic trees: built from sequence alignments — count differences, more differences = earlier divergence = longer branches. Before sequencing, trees were built from morphology and fossils, which exaggerates the eukaryotic share; in reality bacteria and archaea dominate biochemical diversity.',
  'Ribosomal RNA is the universal chronometer: present in all organisms, same function, conserved, long enough for statistics. Carl Woese (1977) used it to discover the Archaea.',
  'Sequence alignment (Needleman–Wunsch 1970) requires a scoring system — match +1, mismatch −1, gap −1 in the course version. Ancient proteins can be reconstructed (e.g. dinosaur rhodopsin) and made recombinantly.']},
 {h:'Mechanism of evolution', b:[
  'Three ingredients: (1) natural variation in heritable traits, (2) inheritance, (3) selection — differential reproductive success with limited resources. The ultimate measure of fitness is the number of viable offspring.',
  'Alleles = variants of a gene; diploids carry two, which may be the same or different. The gene pool is the total set of alleles in a population. Alleles can be dominant or recessive; two defective recessive alleles can cause genetic disease.',
  'Natural selection examples: Darwin’s finches (beak size controlled by BMP4 expression level), the peppered moth, predation, antibiotic resistance.',
  'Convergent evolution: similar solutions found independently — the basis of biomimetics.',
  'Artificial selection/breeding: maize from teosinte; for the last ~100 years mutagens and radiation have been used to increase the variation (IAEA lists 1703 gamma-ray mutant crop varieties 1960–2020). Breeding = random changes + selection; genetic engineering = targeted changes.',
  'Luria–Delbrück: mutations arise RANDOMLY during replication, not in response to the selective agent — shown by the high variance in the number of resistant bacteria.']},
 {h:'Sources of genetic variability', b:[
  'Mutations: point mutations (transitions purine↔purine / pyrimidine↔pyrimidine; transversions purine↔pyrimidine); insertions/deletions; larger duplications, inversions, translocations. Gene duplication is useful because one copy can keep the old function while the other explores a new one.',
  'Effects of a point mutation depend on position: silent (code redundancy), missense, nonsense (premature stop), frameshift, or a change in a REGULATORY region that alters gene expression without changing the protein.',
  'Mutagens: reactive oxygen species, deaminating agents (nitrous acid: C→T), polycyclic aromatic hydrocarbons, nitrosamines (smoked food, tobacco), alkylating agents (mustard gas, vinyl chloride), benzene; ionizing radiation (X-rays, gamma, alpha → strand breaks, chromosomal aberrations), UV < 280 nm (pyrimidine dimers), radioactive decay of ¹⁴C in your own DNA.',
  'Repair: polymerase proofreading, mismatch repair, excision repair. Double-strandedness allows error correction after synthesis — proteins have no such option.',
  'Recombination: crossing-over during meiosis mixes parental chromosomes → enormous combinatorial diversity.',
  'Horizontal gene transfer: transformation (free DNA uptake), transduction (phage), conjugation (plasmid via direct contact), gene transfer agents, transposons. Humans may express >100 horizontally acquired genes.',
  'GWAS: compare SNP frequencies between affected and unaffected individuals. Complex traits involve many loci each explaining a tiny fraction (missing heritability), with non-linear interactions and environment.',
  'Development: gradients of transcription factors plus activity thresholds give precise spatial control (French flag model); Turing instabilities generate patterns.']},
 {h:'Viruses', b:[
  'Molecular parasites: no own metabolism, highly species-specific, sometimes making zoonotic jumps. Classified by genetic material and replication mode (Baltimore groups I–VII): dsDNA (herpes, HPV), ssDNA, dsRNA, +ssRNA (corona, polio, hepatitis C), −ssRNA (influenza, measles, rabies, Ebola), ssRNA-RT (HIV), dsDNA-RT (hepatitis B).',
  'Phylogenetic trees of viruses are difficult because mutation rates are so high — hence functional classification.',
  'Few genes: "a piece of bad news wrapped up in protein" (Medawar). They outsource metabolism to the host.',
  'Lytic cycle: the phage genome runs a program — first viral DNA, then proteins and lysis enzymes, releasing self-assembled particles. Lysogenic cycle: the genome integrates and is replicated along with the host until conditions worsen, then switches to lytic.',
  'Retroviruses: reverse transcribe RNA → DNA and integrate into the host genome. ~8 % of the human genome is retroviral (vs ~1.2 % protein-coding).',
  'Phage therapy: pre-dates antibiotics, still used in Eastern Europe; renewed interest due to specificity, lower resistance risk and action against biofilms; commercialisation is the bottleneck.',
  'Arms race with immunity: fast-mutating viruses (corona) escape antibodies (Omicron). Gain-of-function research aims to make viruses more transmissible/pathogenic to prepare for pandemics — highly controversial.']},
 {h:'Extra detail from the compendia (viral reproductive cycles)', b:[
  'A virion consists of a genome (DNA or RNA), a protein coat (capsid) and sometimes a lipid envelope. Viruses cannot reproduce outside a host cell. One poliovirus in one mammalian cell can make >100 000 new particles.',
  'Lytic cycle, early stage (1–2 min after phage DNA entry): host RNA polymerase with its housekeeping sigma factor transcribes the viral genes next to the viral promoter. Early proteins shut down host transcription (e.g. by inactivating sigma-70), stimulate viral genome replication, and viral nucleases digest the host chromosome for nucleotides.',
  'Lytic cycle, late stage (~9 min): late genes encode capsid proteins and the lysis enzymes. The whole cycle takes about 30 minutes from infection to release.',
  'Lysogenic cycle: the viral genome integrates into the host genome and is replicated passively with it until conditions deteriorate, then switches to the lytic cycle.',
  'Understanding the cycle is what makes antiviral drug design possible — different anti-HIV drugs act at different steps (entry, reverse transcription, integration, protease).'
 ]},
 {h:'Evolution as technology', b:[
  'Laboratory evolution: Dallinger (1880–1886) adapted microbes from 23 °C to 70 °C over 7 years. Lenski long-term experiment: 12 E. coli populations, daily 1 % transfer since 1988; fitness and cell size rose; around generation 31 500 one population evolved citrate use.',
  'Directed evolution: mutate ONE gene/protein, screen or select for a DEFINED function, repeat. Improves thermal stability, binding affinity, catalytic activity on natural and non-natural substrates.',
  'Adaptive laboratory evolution (ALE): grow WHOLE organisms under a selective pressure (serial passage in flasks, or chemostats) and select overall fitness. Mutations found: SNPs, indels, larger deletions/insertions, gene dosage changes. ALE cannot expand the genetic code — that needs engineering.',
  'Extremophile enzymes: Taq polymerase made PCR possible; psychrophilic enzymes could save energy industrially. We cannot yet design thermal stability de novo.',
  'Genetic algorithms: evolution-inspired optimisation — genetic representation, fitness function, population, crossover (one-point, two-point, uniform), mutation, selection. Useful on rugged landscapes where gradient descent gets stuck; drawback: slow. NASA’s evolved antenna is a real example.']},
 {h:'Ecology and human impact', b:[
  'Biomass: plants dominate overall. Among mammals, humans + domesticated animals far outweigh wild ones (200 000 wolves vs 900 million dogs; 1.2 billion cows; 25 billion chickens). Human arrival on each continent coincides with rapid decline of large mammals and collapse of food webs.',
  'Background extinction rate ≈ 2 extinctions per million species-years; current rates are far higher → the sixth mass extinction. Biodiversity has recovered after each of the previous five, but only with a long delay.',
  'Value of biodiversity: ecosystem services (clean air, water, soil, food, materials), resilience and productivity, plus natural products as drugs (e.g. taxol from the Pacific yew). Intrinsic value is an ethical question. Biodiversity hotspots (~1.4 % of land holding ~35 % of endemics) are the cost-effective target.',
  'Biodiversity leakage: protecting land in one country displaces production and its damage elsewhere via trade (Danish fields to forest → Brazilian rainforest to soy).',
  'De-extinction (mammoth, thylacine, dodo): needs a reconstructed genome, an egg cell and a surrogate of a closely related species — NOT complete fossils. DNA alone is not enough (the cell machinery carries much of the information), and habitat, behaviour and microbiome may be unrecoverable. Ecological justification: restoring lost ecological roles (mammoth steppe, apex predator).',
  'Gene drives: genetic elements inherited at far above the Mendelian 50 %. CRISPR drive: the gRNA directs Cas9 to cut the wild-type allele and HDR copies the drive in. Used to spread female-sterility genes and collapse malaria mosquito populations; funded by the Gates Foundation and DARPA.',
  'Ocean fertilisation with iron to boost CO2 capture: largely debunked, and risks toxic diatom blooms (Pseudo-nitzschia → domoic acid).',
  'Nitrogen: Haber–Bosch has roughly doubled the reactive nitrogen in the biosphere, enabling today’s population, but excess nitrogen causes eutrophication and N2O emissions. Methane: after CO2 the most important greenhouse gas, ~23 % of warming, with a shorter atmospheric lifetime — a good mitigation target.',
  'Genetic engineering of crops will be part of feeding ~10 billion people under climate stress.']}
 ]},

BIO5: { title:'BIO5 — Microbiology: microorganisms in the environment, in organisms and in technology', lecturer:'Lars Behrendt',
 objectives:['Understand how microbes shape global material and energy flows','Describe and model core principles of microbial systems (growth, energy, evolution, diversity)','Explain how microbes create failures (disease) and solutions (biotech)','Evaluate microbes as (bio)technologies'],
 sections:[
 {h:'Why microbes matter to engineers', b:[
  'Microbes ARE engineers: biosynthetic and degradative pathways, building 3D structures. Microbes can BE engineered: cell factories, food, synthetic biology, biocontrol, bioremediation.',
  'All engineering is affected by microbes: they contaminate and degrade concrete and steel, cause disease, improve health, and clean up. Engineering in turn affects microbiomes: reducing diversity, altering nutrient cycles, selecting for colonisers.',
  'Every engineered system operates within a microbial world. There are ~5e30 bacteria on Earth.']},
 {h:'Who the microbes are', b:[
  'Microorganisms = viruses; prokaryotes (Bacteria, Archaea); eukaryotes (fungi — moulds and yeasts, algae, protozoa, slime moulds).',
  'Larger microbes (>1 µm): algae (autotrophic, CO2 as carbon source, produce O2 — ~50 % of the oxygen we breathe); protozoa (degrade organic matter, used in wastewater treatment, some infectious); slime moulds; dinoflagellates (toxins, red tides).',
  'Emiliania huxleyi: ubiquitous marine alga, photosynthetic autotroph, forms coccoliths and stores CO2 as carbonate that sinks to the ocean floor. It also makes dimethylsulfoniopropionate, degraded to dimethylsulfide — a cloud condensation nucleus, so it even affects climate via clouds.',
  'Ocean acidification: pH 8.179 (1751) → 8.104 (1994) → ~7.8 (2100). Carbonate is strongly pH dependent and dissolves at acidic pH, so the CO2 sink weakens.',
  'Iron fertilisation can boost algal growth (10–20 % up to 3×) but also toxic diatoms (Pseudo-nitzschia → domoic acid → amnesic shellfish poisoning). Glacial rock flour is an alternative being studied.',
  'Harmful microbes: pathogens (Koch’s postulates); FAO estimates >25 % of food production is lost post-harvest to microbial growth.',
  'Beneficial microbes: biogeochemical cycles (without them organic matter would not be recycled), drugs, food and drink, wastewater treatment and bioremediation, cell factories (insulin, GLP-1 derivatives, growth hormones, enzymes, antibiotics, colours), microbiomes of humans, animals, plants and fish.']},
 {h:'Studying microbial diversity', b:[
  'Microbial biodiversity = how many different microbes and in what proportions. Microbes are the largest and most adaptable gene pool on Earth; losing diversity destabilises nutrient cycling, soil fertility and health, and shrinks the pool we can harvest from.',
  'The great plate count anomaly: only a minor fraction of a community is culturable; total counts by microscopy or DNA are often 10–100× higher than colony counts.',
  'The omics era: genomics (one organism), metataxonomics (one marker gene across many organisms, e.g. 16S rRNA amplicons), metagenomics (all genes in a sample, MAGs), metatranscriptomics (all mRNA), proteomics (MS), metabolomics. All need heavy computation, statistics and ML.',
  'Example: faecal microbiome transplants for C. difficile, IBD, IBS, metabolic syndrome, gut–brain axis — metagenomics tracks which species establish and which drive success.']},
 {h:'Microbial success: growth, heterogeneity, evolution', b:[
  'Exponential growth: N(t) = N0·e^(µ(t−t0)); µ = (ln N − ln N0)/(t−t0) or (log N − log N0)·2.303/(t−t0); µ = ln2/g = 0.693/g. Generation times range from 10–20 min (vibrios) to 20–50 h (Pelagibacter). Growth depends on species, temperature, pH, salinity, pressure, physical structure, nutrients, host and neighbours.',
  'Growth curve phases: A lag, B exponential (this is where µ is defined), C stationary, D death. Antibiotics and other secondary metabolites are typically produced in the transition from exponential to stationary (between B and C).',
  'Heterogeneity: a pure culture from one cell diversifies — subpopulations express motility, matrix/biofilm, sporulation or competence genes. Bulk measurements report an average that may describe NO individual cell; this hides biphasic antibiotic killing (persisters), asynchronous stress recovery and bet-hedging. Microfluidics lets you watch single cells under controlled gradients.',
  'Microbes as adaptive systems: variation is generated every generation (mutation rates 1e-6 to 1e-9, hypermutators ~1e-5); genes flow between cells via plasmids, phages, transposons and environmental DNA; selection (e.g. antibiotics) rapidly enriches resistant variants (Mega-Plate experiment).',
  'Gene transfer mechanisms: conjugation (direct contact, plasmid), transduction (phage vector), transformation (uptake of free DNA), gene transfer agents (virus-like particles encoded in the genome).']},
 {h:'Taxonomy, energy and carbon', b:[
  'Phylogeny = evolutionary history; taxonomy = classification; nomenclature = naming. Trees from gene sequences; branch length = evolutionary distance.',
  'Molecular clock requirements: present in all organisms, same function, conserved, long enough; assumptions: roughly constant and random mutation. Ribosomal RNA genes satisfy these — Woese 1977 revealed Archaea as a separate domain. Three domains: Bacteria, Archaea, Eukarya.',
  'Energy sources: photosynthesis (oxygenic or anoxygenic), fermentation (substrate-level phosphorylation), aerobic respiration (O2), anaerobic respiration (>20 electron acceptors: Fe³⁺, SO4²⁻, NO3⁻, CO2 …). Carbon sources: CO2 (autotroph) or organic molecules (heterotroph). Humans are "primitive": O2 respiration and organic carbon only.',
  'H2 is an electron DONOR, never an acceptor — a recurring exam item.',
  'Methane: formed in anaerobic environments (wetlands, rice paddies, termites, ruminants) because the most reduced form of carbon can only accumulate without oxygen; H2 as donor, CO2 as acceptor. Methanotrophic bacteria consume it — used as landfill biocovers. As a molecule methane is a far more potent greenhouse gas than CO2 and absorbs where CO2 does not.',
  'Industrial redox chemistry: CH4 from CO2 and syngas using microbial biofilms; Power-to-X — surplus wind energy splits water, and microbes reduce waste CO2 with H2 to biogas.']},
 {h:'Biofilms', b:[
  'A biofilm is microorganisms attached to a surface (biotic or abiotic), or aggregated to one another (marine snow). Development: conditioning layer of organic molecules → single cells swim in and attach (first electrostatically, then via proteins, pili, flagella) → proliferation and production of extracellular polymeric substances (EPS). Composition: cells, extracellular polysaccharides, extracellular DNA and water.',
  'Problems: extra fuel for ships (up to 50 % more energy with a fouled hull), corrosion, implant and chronic infections, product contamination, hard to remove. The matrix protects against antibiotics, disinfectants, UV and grazing; biofilms are HGT hotspots; the slow-growing interior is tolerant to antibiotics that need active growth.',
  'Physics: transport limitation creates gradients → spatially distinct niches (aerobes near the surface, sulfate reducers deeper). Microbial corrosion: sulfate-reducing bacteria reroute electrons from iron oxidation to sulfate, producing H2S → iron sulfide → faster corrosion.',
  'Control: antimicrobial surfaces (silver, triclosan — resistance), heavy metals in paints (banned, environmental damage), fouling-release silicone coatings, ultra-smooth or topographically repelling surfaces, PEG coatings, and enzymatic dissolution if the matrix composition is known.',
  'Biofilms as solutions: activated sludge in water treatment, the gut microbiome, plant-protective bacteria colonising roots (more biofilm → better colonisation and protection against pathogens), biofilm-based industrial fermentations, and self-healing bio-concrete (bacterial urease → carbonate → CaCO3 fills cracks).']},
 {h:'Antibiotics and resistance', b:[
  'Antibiotics come from microbes: penicillin from a fungus killing bacteria (Fleming 1928); nystatin from a bacterium killing fungi (Hazen & Brown 1950). They are encoded by biosynthetic gene clusters (BGCs) with conserved domains that can be searched for in DNA.',
  'Resistance is ancient: resistance genes (e.g. VanA vancomycin resistance) are found in 30 000-year-old permafrost DNA; antibiotics and resistance both long pre-date human use.',
  'How resistance arises: mutation during replication (vertical transmission) — e.g. altering the target (ribosome) — or acquisition by horizontal gene transfer (transformation, transduction, conjugation). Molecular mechanisms: target modification, efflux pumps, enzymatic degradation or modification of the antibiotic.',
  'Why excessive use accelerates it: antibiotics are the SELECTION pressure that enriches pre-existing resistant variants. Premature interruption of treatment and agricultural use make it worse.',
  'Interventions: prudent use, stewardship and regulation; discovery of new antimicrobials with new modes of action (genome mining of BGCs with antiSMASH, ML-assisted prioritisation — 70–90 % of BGC chemistry is unknown; marine sediments have the highest biosynthetic potential); synthetic biology. Beyond classical antibiotics: vaccines, probiotics, targeting virulence instead of growth (e.g. blocking quorum sensing), nanobodies against toxins or attachment pili — all exert much weaker selection for resistance.',
  'Computational strategies: profile hidden Markov models (antiSMASH, PFAM, TIGRFAMs), MS/MS molecular networking (GNPS), ML for prioritisation and bioactivity prediction.']}
 ]},

BIO6: { title:'BIO6 (M06) — AI and big data in biology', lecturer:'Assoc. Prof. Timothy Jenkins',
 objectives:['Understand what types of data biology provides for computational approaches','Describe and analyse different ways computational approaches / machine learning are used in biology'],
 sections:[
 {h:'Big data in biology', b:[
  'Biology is an extreme-scale data engineering problem: the most complex information-processing system known; cells are self-replicating chemical factories; proteins are nanoscale machines; DNA is a 3-billion-character codebase.',
  'Data types: genomics, transcriptomics, proteomics, metabolomics, imaging, interaction networks — "multi-omics".',
  'Biology counts as big data not mainly because of size but because understanding requires INTEGRATING heterogeneous, multi-scale data types with different statistical properties. Combining modalities helps because each captures complementary processes at different scales.',
  'Biological systems are harder to model than engineered ones because they are governed by stochastic interactions across many coupled spatial and temporal scales.',
  'Why biology is hard for AI: noisy data, few labels, expensive experiments, high dimensionality, physics constraints.']},
 {h:'Machine learning basics', b:[
  'AI ⊃ ML ⊃ DL. AI: machines doing tasks traditionally done by humans. ML: learning from data without explicit programming. DL: neural networks with three or more layers.',
  'Supervised learning: labelled data (teacher gives questions AND answers). Unsupervised: no labels (sort a box of photos without knowing the categories). Reinforcement: an agent interacts with an environment and gets rewards or penalties (training a dog).',
  'From an optimisation viewpoint, supervised learning = searching parameter space to minimise an objective (loss) function defined by prediction error.',
  'Data splitting: training (fit parameters) / validation (hyperparameter tuning, early stopping) / test (unbiased final evaluation on unseen data). k-fold cross-validation when data are scarce.',
  'Overfitting: the model is so tuned to the training data that it captures noise and performs poorly on new data (wiggly curve through every point; validation loss rises while training loss falls). Underfitting: the model is too simple to capture the trend (flat line through curved data). Data leakage: test information contaminating training — in biology, watch out for homologous sequences across splits.',
  'Encoding: one-hot (categories such as helix/coil/sheet) or continuous (e.g. RGB values).',
  'Classical ML: linear regression (gene expression from sequence), random forests (active vs inactive compounds), SVMs (which part of a protein binds an antibody). Unsupervised: clustering (k-means, hierarchical), dimensionality reduction (PCA, t-SNE, NMF) for visualisation.',
  'Ten quick tips: use an appropriate method (with little data, classical ML may beat deep learning), establish baselines, train reproducibly, know your data, select a sensible architecture, optimise hyperparameters, mitigate overfitting, maximise interpretability, avoid over-interpretation, prioritise research ethics.']},
 {h:'Neural network architectures', b:[
  'Multilayer perceptron: fully connected layers, e.g. molecular properties → toxicity prediction.',
  'Convolutional neural network (CNN): a filter/kernel slides over the input — images (microscopy) or 1D sequences (transcription-factor binding from DNA). Captures local motifs, translation invariant.',
  'Recurrent neural network (RNN): processes a sequence step by step carrying a hidden state.',
  'Graph convolutional network: nodes and edges, e.g. protein–protein interaction networks, molecules.',
  'Autoencoder: encoder → low-dimensional LATENT representation → decoder reconstructing the input. Used for compression, denoising and generation. If a figure shows a protein sequence in and the same sequence out through a bottleneck, it is an autoencoder.',
  'Transformers and attention: attention lets the model focus on specific parts of the input, dynamically weighting the importance of different pieces of information — crucial for proteins where residues far apart in sequence interact in 3D. "Attention is all you need" (Vaswani et al. 2017).']},
 {h:'Protein structure prediction and design', b:[
  'Structure prediction was historically hard because folding is governed by complex NON-LOCAL atomic interactions creating a vast conformational search space.',
  'AlphaFold (CASP13, 2018) and AlphaFold2 (CASP14, 2020) transformed accuracy; ~200 million predicted structures are available via UniProt and the AlphaFold Protein Structure Database.',
  'AlphaFold’s success suggests that statistical learning from large structural datasets can capture implicit physical constraints.',
  'Knowing a 3D structure most directly enables rational design of molecules targeting specific binding interfaces.',
  'Generative design: denoising diffusion adds noise to data in increasing amounts and learns to reverse the process; RFdiffusion iteratively de-noises random 3D coordinates, conditioned on design objectives, to generate novel protein backbones not found in nature.',
  'Real applications from this group: de novo designed binders neutralising snake three-finger neurotoxins (protecting and rescuing mice; Torres et al., Nature 2025); de novo pMHC binders enabling T-cell-mediated killing of cancer cells (Johansen et al., Science 2025) — important because antibodies cannot see intracellular antigens, which are presented as peptide–MHC; migraine therapeutics; bioweapon defence; intracellular delivery; better detergents and cheese maturation with industry partners.']},
 {h:'DNA models, the future and ethics', b:[
  'Only ~2 % of the human genome encodes proteins; the rest controls when and where genes are active and is hard to interpret experimentally.',
  'AlphaGenome predicts gene expression from DNA sequence, interprets disease-causing mutations, identifies regulatory elements and accelerates synthetic biology. "If AlphaFold solves protein physics, AlphaGenome helps decode the biological operating system."',
  'Future: AI-designed drugs, personalised medicine, digital cell twins, autonomous labs; quantum computing is being explored (hybrid quantum-classical de novo design of MHC-binding peptides).',
  'Ethical and societal challenges: AI-designed pathogens (dual use — the same generative methods that produce beneficial binders could design novel toxins or immune evaders), data privacy, bias in medical AI, accessibility.',
  'Model bias: training on databases skewed toward well-studied proteins means the model may not recognise less common ones.']}
 ]}
};
if (typeof module !== 'undefined') module.exports = THEORY;
