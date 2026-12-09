// Every formula: statement, variables (symbol, name, unit, intuition), when to use, worked number.
const FORMULAS = [
// ============ BIO1 ============
{mod:'BIO1', id:'f-diff-time', name:'Diffusion time / distance (random walk)', tex:'⟨x²⟩ = 2 D t   →   t ≈ x²/(2D),  x ≈ √(2Dt)',
 vars:[
  ['x','Diffusion distance (root-mean-square displacement)','m','How far a molecule typically wanders from its start. Not an average position — the mean displacement is zero because every direction is equally likely, so we use the square root of the mean square.'],
  ['D','Diffusion coefficient','m²/s','How fast the molecule explores space. Small molecules in water ≈ 1e-9 m²/s; proteins ≈ 1e-10; ribosomes ≈ 1e-11.'],
  ['t','Time','s','Time available for the molecule to wander.'],
  ['2 (or 2d)','Dimension factor','–','Use 2Dt in 1D (one coordinate), 4Dt in 2D (a trajectory in a plane / on a membrane), 6Dt in 3D. In order-of-magnitude exam answers the factor rarely changes the option.']],
 use:'Any "how long does X take to get across Y" question: a neurotransmitter across a synapse, a ribosome across a cell, O2 into a biofilm.',
 intuition:'Distance grows with the SQUARE ROOT of time: 10× further costs 100× longer. That is exactly why cells are small, why biofilms have gradients and why your brain uses electrical signals instead of diffusion to reach your leg.',
 worked:'Synaptic cleft 20 nm, D = 1e-9: t = (2e-8)²/(2e-9) = 2e-7 s = 0.2 µs. Across a nerve cell (100 µm): 5 s. From brain to leg (1 m): 5e8 s ≈ 16 years.'},

{mod:'BIO1', id:'f-stokes', name:'Stokes–Einstein relation', tex:'D = kB T / (6 π η R)',
 vars:[
  ['D','Diffusion coefficient','m²/s','Output: mobility of the particle.'],
  ['kB','Boltzmann constant','J/K','1.380649e-23 J/K. Converts temperature into energy per molecule. kBT ≈ 4.1e-21 J at room temperature.'],
  ['T','Absolute temperature','K','Thermal driving force: hotter = more vigorous kicks from solvent molecules.'],
  ['η','Dynamic viscosity of the solvent','Pa·s','Resistance of the fluid. Water: 1.0e-3 Pa·s at 20 °C, 9e-4 at 25 °C.'],
  ['R','Hydrodynamic radius of the particle','m','Size of the particle, modelled as a sphere.']],
 use:'Converting particle size ↔ diffusion coefficient; comparing how fast two differently sized molecules diffuse; getting a particle size from a measured trajectory.',
 intuition:'D ∝ 1/R: a 10× bigger protein diffuses only 10× slower, not 100×. Crucially D does NOT depend on mass or density — a gold nanoparticle and a protein of the same diameter diffuse equally fast (exam favourite). It is drag (6πηR, Stokes drag) that counts, not inertia.',
 worked:'Protein R = 2.5 nm, water 25 °C: D = 4.11e-21/(6π·9e-4·2.5e-9) = 9.7e-11 ≈ 1e-10 m²/s.'},

{mod:'BIO1', id:'f-fick', name:"Fick's first law", tex:'J = −D ∂c/∂x',
 vars:[
  ['J','Flux','mol·m⁻²·s⁻¹ (or particles m⁻² s⁻¹)','Amount of substance crossing one square metre of a reference plane per second.'],
  ['D','Diffusion coefficient','m²/s','Same as above.'],
  ['∂c/∂x','Concentration gradient','mol·m⁻⁴','How steeply the concentration changes with position.'],
  ['−','Minus sign','–','Flux runs DOWN the gradient, from high to low concentration — diffusion flattens differences.']],
 use:'"The flux is proportional to the concentration gradient" — a statement an exam asks you to recognise as true.',
 intuition:'No molecule "knows" where to go; a gradient simply means more random walkers start on the crowded side, so more cross the plane from that side.',
 worked:'Doubling the gradient doubles the flux; doubling the distance over which the same concentration drop occurs halves it.'},

{mod:'BIO1', id:'f-swim', name:'Swim or wait (crossover distance)', tex:'v t* = √(2 D t*)  →  t* = 2D/v²,  x* = 2D/v',
 vars:[
  ['v','Swimming speed','m/s','E. coli ≈ 30 µm/s.'],
  ['D','Diffusion coefficient of the food molecule','m²/s','Glucose ≈ 500 µm²/s = 5e-10 m²/s.'],
  ['t*','Crossover time','s','Time at which swimming and diffusion cover the same distance.'],
  ['x*','Crossover distance','m','Beyond this distance, swimming gets you there first.']],
 use:'Should a bacterium swim to a food patch or wait for diffusion to even it out?',
 intuition:'Swimming is linear in time, diffusion only √t. For short distances diffusion wins (it is free); past x* the straight line wins.',
 worked:'v = 30 µm/s, D = 500 µm²/s: t* = 2·500/900 = 1.11 s, x* = 33 µm — about 30 cell lengths.'},

{mod:'BIO1', id:'f-osm', name:"van 't Hoff osmotic pressure", tex:'Π = i c R T',
 vars:[
  ['Π','Osmotic pressure','Pa (1 bar = 1e5 Pa)','The pressure you would have to apply to stop water flowing in through a semipermeable membrane.'],
  ['i','van ’t Hoff factor (number of particles per formula unit)','–','NaCl → 2, CaCl2/MgCl2/Na2SO4 → 3, AlCl3/K3PO4 → 4, Al2(SO4)3 → 5, glucose/sucrose/urea → 1. The membrane counts particles, not identity.'],
  ['c','Molar concentration of the solute','mol/m³ (careful: 1 mol/L = 1000 mol/m³)','The single most common unit slip in this course.'],
  ['R','Gas constant','J·mol⁻¹·K⁻¹','8.314. R = NA·kB — the same thermal energy, per mole instead of per molecule.'],
  ['T','Absolute temperature','K','298 K at 25 °C.']],
 use:'Osmotic pressure of brine/blood/sap; ranking solutions; U-tube problems; turgor pressure; what happens if an enzyme cleaves a disaccharide into two monosaccharides (Π doubles).',
 intuition:'Identical in form to the ideal gas law p = (n/V)RT: dissolved particles behave like a gas pushing on the membrane. Only the NUMBER of dissolved particles matters (a colligative property), which is why 0.5 M Al2(SO4)3 beats 1 M NaCl.',
 worked:'Saturated NaCl: 26.3 % w/w, ρ = 1.202 kg/L → 5.41 mol/L × 2 = 10.82 mol/L = 10 820 mol/m³. Π = 10 820 × 8.314 × 298 = 2.68e7 Pa = 268 bar.'},

{mod:'BIO1', id:'f-jurin', name:"Jurin's law (capillary rise)", tex:'h = 2 γ cos θ / (ρ g r₀)',
 vars:[
  ['h','Rise height','m','How far liquid climbs up a narrow tube against gravity.'],
  ['γ','Surface tension of the liquid','N/m','Water: 0.072–0.073 N/m. Energy cost of making new surface.'],
  ['θ','Contact angle','rad or °','0° = perfect wetting (cos θ = 1, maximum rise). >90° → the liquid is pushed down instead.'],
  ['ρ','Density of the liquid','kg/m³','Water 1000.'],
  ['g','Gravitational acceleration','m/s²','9.81.'],
  ['r₀','Capillary radius','m','Note: RADIUS, not diameter — a factor-2 trap.']],
 use:'How tall can a tree be? How thin must a xylem vessel be? Capillary height in a blood-vessel-sized channel.',
 intuition:'The upward pull is the surface tension acting along the circumference (∝ r); the weight of the lifted column is ∝ r². The ratio gives h ∝ 1/r — halve the tube, double the height.',
 worked:'To raise water 100 m: r₀ = 2(0.073)/(1000·9.81·100) = 1.5e-7 m = 150 nm. Real xylem is a few µm wide → capillarity alone cannot explain tall trees (transpiration pull and osmosis do the rest).'},

{mod:'BIO1', id:'f-poise', name:'Hagen–Poiseuille flow', tex:'Q = π Δp d⁴ / (128 η L)   (= π Δp r⁴ / (8 η L))',
 vars:[
  ['Q','Volumetric flow rate','m³/s','Volume per second. 1 µl/s = 1e-9 m³/s.'],
  ['Δp','Pressure difference across the tube','Pa','What the heart (or pump) provides. 1 bar = 1e5 Pa.'],
  ['d','Tube diameter','m','In the r-form use the radius and 8 instead of 128.'],
  ['η','Dynamic viscosity','Pa·s','Water/plasma ≈ 1e-3.'],
  ['L','Tube length','m','Longer tube → more resistance → less flow.']],
 use:'Blood flow in a vessel; finding a vessel diameter from flow and pressure (then feeding it into the Reynolds number); comparing capillaries and the aorta.',
 intuition:'The fourth power is the whole story: halving a vessel’s diameter cuts the flow 16-fold. That is why a small amount of arterial narrowing matters so much, and why the body regulates flow by changing vessel diameter.',
 worked:'Q = 10 µl/s, Δp = 0.1 bar, L = 1 cm: d = (128·1e-3·0.01·1e-8/(π·1e4))^¼ = 1.4e-4 m.'},

{mod:'BIO1', id:'f-mean-v', name:'Mean flow velocity in a tube', tex:'v = Q / A = Q / (π d²/4) = Δp d² / (32 η L)',
 vars:[
  ['v','Average flow velocity','m/s','Flow rate spread over the cross-section. (The centre-line velocity of a parabolic profile is twice this.)'],
  ['A','Cross-sectional area','m²','π d²/4 = π r².'],
  ['Q, Δp, d, η, L','as above','as above','Flow rate, pressure drop, diameter, viscosity and length — the same meanings as on the Hagen–Poiseuille card; this formula only divides that flow by the cross-section.']],
 use:'Getting the velocity needed for the Reynolds number; blood speed in a capillary.',
 intuition:'Dividing Poiseuille’s Q by the area turns d⁴ into d². Flow is laminar (parabolic profile): fastest in the middle, zero at the walls.',
 worked:'Capillary d = 5 µm, Δp/L = 3000 Pa/cm = 3e5 Pa/m: v = 3e5·(5e-6)²/(32·1e-3) = 2.3e-4 m/s ≈ 0.02 cm/s (measured 0.5 mm/s — blood is non-Newtonian).'},

{mod:'BIO1', id:'f-re', name:'Reynolds number', tex:'Re = ρ u L / η',
 vars:[
  ['Re','Reynolds number','– (dimensionless)','Ratio of inertial to viscous forces. Re ≪ 1: viscosity dominates ("swimming in honey"). Re ≳ 2000 in a pipe: turbulence.'],
  ['ρ','Fluid density','kg/m³','Water 1000 (1 kg/L).'],
  ['u','Flow velocity','m/s','Mean velocity.'],
  ['L','Characteristic length','m','For a pipe use the DIAMETER (the course solution does); for a swimming organism, its body length.'],
  ['η','Dynamic viscosity','Pa·s','Water 1e-3.']],
 use:'Deciding whether flow is laminar; comparing a swimming fish (high Re) with a bacterium (Re ~ 1e-5).',
 intuition:'Re tells you whether a stopped object keeps coasting. A bacterium at Re ~ 1e-5 stops within an atom’s width when it stops swimming — it can never glide, and mixing can only happen by diffusion.',
 worked:'u = 0.63 m/s, d = 1.4e-4 m: Re = 1000·0.63·1.4e-4/1e-3 ≈ 90 → laminar.'},

{mod:'BIO1', id:'f-cap', name:'Membrane as a parallel-plate capacitor', tex:'C = ε₀ εr A / d ;  Q = C V ;  E = ½ Q V = ½ C V² ;  N = Q/e',
 vars:[
  ['C','Capacitance','F','Charge stored per volt. Biological membranes: ≈ 1 µF/cm² (use C = 1e-6 F/cm² × A directly if that is given).'],
  ['ε₀','Vacuum permittivity','F/m','8.854e-12.'],
  ['εr','Relative permittivity of the membrane','–','≈ 5 for a lipid bilayer (water is 80 — the bilayer is a poor conductor and a weak dielectric).'],
  ['A','Membrane area','m²','Sphere: A = 4πr² = πd².'],
  ['d','Membrane thickness','m','≈ 5 nm.'],
  ['V','Membrane voltage','V','Resting potential ≈ −70 mV = 0.07 V.'],
  ['Q','Separated charge','C','Charge on each face of the membrane.'],
  ['N','Number of excess elementary charges','–','Q/e, with e = 1.602e-19 C.'],
  ['E','Stored electrostatic energy','J','The ½ comes from building the charge up gradually (integrating V dQ).']],
 use:'How many excess ions sit on the inner membrane? How much energy is in the membrane potential vs in ATP?',
 intuition:'Only about one ion in 40 000 is unbalanced — separating charge is extremely expensive, so the cell keeps charges nearly balanced. Yet that tiny imbalance stores enough energy for ~1e5 ATP and can be released far faster than ATP can be hydrolysed.',
 worked:'Cell d = 10 µm, membrane 5 nm, εr = 5, V = 70 mV: A = 3.1e-10 m², C = 2.8e-12 F, Q = 1.9e-13 C → N = 1.2e6 charges, E = 6.8e-15 J ≈ 1.4e5 ATP.'},

{mod:'BIO1', id:'f-atp', name:'ATP energy budget (stoichiometry)', tex:'n = E / ΔG ;  m = n M ;  N = n NA',
 vars:[
  ['E','Energy to be supplied','J or kJ','e.g. half of 2000 kcal/day = 4184 kJ.'],
  ['ΔG','Free energy per mole of ATP','kJ/mol','≈ 30 kJ/mol to MAKE ATP in the cell; ≈ 50 kJ/mol released on hydrolysis under cellular conditions; ≈ 12 kBT ≈ 30 kJ/mol in the nitrogenase exercise. Use the number the question gives you.'],
  ['n','Moles of ATP','mol','How many moles of ATP that energy buys. Energy divided by energy-per-mole leaves moles — the unit check that tells you the division is the right way round.'],,
  ['M','Molar mass of ATP','g/mol','507 g/mol.'],
  ['NA','Avogadro constant','1/mol','6.022e23.']],
 use:'How much ATP do you make per day? How many ATP equivalents are in a charged membrane? How much ATP does swimming cost?',
 intuition:'You turn over roughly your own body weight in ATP per day — not because you contain that much (only ~50 g) but because each molecule is recycled thousands of times. Turnover, not inventory.',
 worked:'1000 kcal = 4184 kJ; /30 kJ/mol = 139 mol × 507 g/mol = 70.8 kg per day.'},

{mod:'BIO1', id:'f-drag', name:'Stokes drag and swimming power', tex:'F = 6 π η R v ;  P = F v = 6 π η R v²',
 vars:[
  ['F','Drag force','N','Force needed to pull a sphere through a viscous liquid at speed v.'],
  ['P','Power','W (J/s)','Energy per second spent against drag.'],
  ['η','Viscosity','Pa·s','How stubbornly the fluid resists shearing. Drag is LINEAR in η, so honey (≈10⁴× water) costs ten thousand times the force at the same speed.'],['R','Sphere radius','m','Drag grows with radius, not with volume — a cell that doubles its radius doubles its drag but gains eight times the mass to push.'],['v','Velocity','m/s','Swimming speed. Force is linear in v but POWER goes as v², so swimming twice as fast costs four times the energy per second.']],
 use:'Energetic cost of bacterial swimming; converting to ATP or glucose per second.',
 intuition:'At low Re all the work goes into viscous dissipation — nothing is stored as kinetic energy. Cost scales with v², so swimming twice as fast costs four times the power.',
 worked:'R = 1 µm, v = 30 µm/s: P = 6π·1e-3·1e-6·(3e-5)² = 1.7e-17 W ≈ 4000 kBT/s ≈ 200 ATP/s ≈ 5 glucose/s.'},

{mod:'BIO1', id:'f-allo', name:'Allometric scaling law', tex:'Y = Y₀ M^b',
 vars:[
  ['Y','Biological quantity (e.g. metabolic rate)','varies','What scales with body size.'],
  ['Y₀','Normalisation constant','varies','Value at unit mass.'],
  ['M','Body mass','kg','The animal\'s mass — the only input; everything else is a constant, which is why one log–log plot collapses mice and elephants onto a single line.'],,
  ['b','Scaling exponent','–','Metabolic rate b ≈ 3/4 (Kleiber); lifespan b ≈ 1/4; heart rate b ≈ −1/4. From space-filling fractal transport networks (West et al., Science 1997).']],
 use:'Qualitative BIO1 questions on why big animals are relatively more efficient.',
 intuition:'Doubling in mass needs less than double the energy: a mouse burns far more per gram than an elephant. The branching supply network sets the exponent, not geometry alone.',
 worked:'If b = 0.75, a 1000× heavier animal has 1000^0.75 ≈ 180× the metabolic rate, i.e. ~5.6× less per kg.'},

{mod:'BIO1', id:'f-grav', name:'Why gravity limits size', tex:'Weight ∝ L³, supporting cross-section ∝ L² → stress ∝ L',
 vars:[
  ['L','Linear size','m','Characteristic body length.'],
  ['stress','Force per area in the bone','Pa','Grows in direct proportion to size for a shape-preserving scale-up.']],
 use:'"Why can marine animals grow larger than land animals?"',
 intuition:'Scale an animal up and its weight grows faster than the bones that carry it, until the bones break. Buoyancy in water cancels most of the weight, lifting this ceiling — hence whales.',
 worked:'10× longer → 1000× heavier but only 100× stronger bones → 10× the stress.'},

// ============ BIO2 ============
{mod:'BIO2', id:'f-seqspace', name:'Size of sequence space', tex:'N = A^L   (log₁₀N = L log₁₀A)',
 vars:[
  ['N','Number of distinct sequences','–','How many different molecules you could possibly make.'],
  ['A','Alphabet size','–','4 for DNA/RNA, 20 for amino acids, 2 for the HP model.'],
  ['L','Sequence length','–','Number of positions.']],
 use:'Comparing DNA/protein diversity; library sizes; "order these by size".',
 intuition:'Compare exponents, never the numbers themselves: take log₁₀ = L·log₁₀A (log₁₀4 = 0.602, log₁₀20 = 1.301). 20 aa positions already beat the number of atoms on Earth.',
 worked:'aa length 10: 10×1.301 = 13.0; DNA length 22: 22×0.602 = 13.2 → the DNA set is (slightly) larger.'},

{mod:'BIO2', id:'f-codoncount', name:'Number of DNA sequences encoding a peptide', tex:'N = Π over positions of (number of codons for that amino acid)  × (3 for a stop codon)',
 vars:[
  ['N','Number of coding sequences','–','Degeneracy of the genetic code applied position by position.'],
  ['codons/aa','Degeneracy','–','M 1, W 1; C D E F H K N Q Y 2; I 3; A G P T V 4; L R S 6; stop 3.']],
 use:'"How many DNA sequences encode this peptide?" — multiply the degeneracies, and do not forget the stop codon if the question includes "*".',
 intuition:'Each position is an independent choice, so the counts multiply. If the question omits the stop, drop the factor 3.',
 worked:'M V R V A I N G F G * = 1·4·6·4·4·3·2·4·2·4·3 = 221 184 (73 728 without the stop).'},

{mod:'BIO2', id:'f-orf', name:'Probability of a random ORF', tex:'P = (1/64) · (1 − 3/64)^(n−1) · (3/64)',
 vars:[
  ['P','Probability per starting position (one frame)','–','That a random sequence looks like an ORF of n amino acids.'],
  ['1/64','Chance the first codon is ATG','–','One start codon among 64.'],
  ['(1 − 3/64)','Chance a codon is NOT a stop','–','3 stop codons (TAA, TAG, TGA) among 64.'],
  ['n','Protein length in amino acids','–','The exponent is n−1: the start Met plus n−1 further non-stop codons.'],
  ['3/64','Chance the next codon IS a stop','–','Closes the reading frame.']],
 use:'How many ORFs would you expect by pure chance in a genome?',
 intuition:'Short ORFs happen by accident all the time; long ones essentially never. The (61/64)^n factor decays exponentially — this is why finding a 300-aa ORF is strong evidence of a real gene.',
 worked:'n = 30: P ≈ 1.8e-4. n = 300: P ≈ 4e-10.'},

{mod:'BIO2', id:'f-orfcount', name:'Expected number of chance ORFs in a genome', tex:'⟨N⟩ = 2 · G · P',
 vars:[
  ['⟨N⟩','Expected number of chance ORFs','–','How many ORFs you would expect in random sequence of this length. Compare with how many you actually found: if they are similar, your hits are noise.'],
  ['2','Both strands','–','Genes can be read on either strand (every position also starts a frame).'],
  ['G','Genome length','bp','4e6 for a typical bacterium.'],
  ['P','Probability per position','–','From the formula above.']],
 use:'"How many ORFs by chance in 4 Mbp?"',
 intuition:'~1600 chance ORFs of 30 aa but only 0.003 of 300 aa — yet E. coli has >4000 genes averaging 300 aa. Real genes are not noise.',
 worked:'2 × 4e6 × 1.8e-4 ≈ 1400–1600 (30 aa); 2 × 4e6 × 4e-10 ≈ 0.003 (300 aa).'},

{mod:'BIO2', id:'f-info', name:'Information content', tex:'bits per symbol = log₂(number of possible values);  bytes = bits/8',
 vars:[
  ['log₂A','Bits per symbol','bit','Nucleotide: log₂4 = 2 bits. Amino acid: log₂20 = 4.32 → use 5 bits (2⁵ = 32 ≥ 20).'],
  ['copy number','Extra bits to record abundance','bit','⌈log₂(max copy number)⌉: up to 4 copies → 2 bits; up to 3e5 → 19 bits; up to 1e8 → 27 bits.'],
  ['byte','8 bits','B','1 byte = 8 bits; 1e6 B = 1 MB.']],
 use:'Genome/transcriptome/proteome/metabolome information budget; DNA as a data storage medium; encoding text in DNA.',
 intuition:'Information = how many yes/no questions you need. Round UP to whole bits for a storable code. Note the E. coli genome (~1.15 MB) and the rest of the cell (~0.9 MB) are comparable — DNA alone cannot specify a cell.',
 worked:'E. coli 4.6e6 bp × 2 bits / 8 = 1.15e6 bytes ≈ 1.15 MB. Human 6.3e9 bp → 1.6 GB.'},

{mod:'BIO2', id:'f-encode-text', name:'Bases needed to encode text', tex:'k = ⌈log₄(S)⌉ bases per character; total = k × (number of characters)',
 vars:[
  ['S','Number of distinct symbols to encode','–','Danish alphabet 29 letters + space + punctuation → >16, ≤64.'],
  ['k','Bases per character','–','4¹ = 4, 4² = 16, 4³ = 64 → k = 3 as soon as you exceed 16 symbols.'],
  ['characters','Length of the text','–','Count spaces and punctuation if the question says so.']],
 use:'The Danish national anthem question.',
 intuition:'Two bases give only 16 combinations — not enough for 29 letters plus a space — so each character costs 3 bases.',
 worked:'148 characters × 3 = 444 bases.'},

{mod:'BIO2', id:'f-altcode', name:'Alternative genetic codes', tex:'number of codons = B^L  ≥  number of amino acids to encode',
 vars:[
  ['B','Number of distinct bases','–','4 in our code; the exam invents 2, 3 or 6.'],
  ['L','Codon length in bases','–','3 in our code.'],
  ['target','Amino acids to be encoded','–','20 in our code; exam questions use 20 or 40.']],
 use:'"Which alternative code could NOT encode 40 amino acids?" / "How long must a codon be with only 2 bases?"',
 intuition:'Our code uses 4³ = 64 for 20 amino acids + stop — redundant on purpose, which makes many point mutations silent.',
 worked:'2 bases: 2⁴ = 16 < 20 ≤ 32 = 2⁵ → codons of 5 bases. 6 bases, length 2: 36 < 40 ✗.'},

{mod:'BIO2', id:'f-conc', name:'Molecules ↔ concentration', tex:'c = N / (NA · V)   ;   N = c · NA · V',
 vars:[
  ['c','Concentration','mol/L','Molarity. In a volume as small as a cell a handful of molecules is already a measurable concentration — one molecule in an E. coli cell is about 1.7 nM.'],,
  ['N','Number of molecules','–','An actual count of molecules, not moles. Dividing by Avogadro\'s number turns the count a microscope would give you into the concentration a chemist would quote.'],,
  ['NA','Avogadro constant','1/mol','6.022e23.'],
  ['V','Volume','L','E. coli ≈ 1 µm³ = 1e-15 L = 1 fL. A 10 µm cell ≈ 5.2e-13 L.']],
 use:'Transcript concentration in E. coli; metabolite concentrations; number of K⁺ ions in a cell.',
 intuition:'Memorise the anchor: one molecule in one E. coli (1 fL) ≈ 1.7 nM. So 1 nM ≈ 1 copy, 1 µM ≈ 600 copies, 1 mM ≈ 600 000 copies.',
 worked:'100 molecules in 1 fL = 1.66e-7 M = 166 nM. 1e8 molecules → 166 mM.'},

{mod:'BIO2', id:'f-pcr', name:'PCR exponential amplification', tex:'N = N₀ (1+E)^n  ≈  N₀ 2^n',
 vars:[
  ['N','Final number of copies','–','How many copies you end up with. Growth is exponential, so the cycle number dominates: ten more cycles is about a thousandfold more product.'],
  ['N₀','Starting copies','–','PCR can start from a handful of molecules (forensics).'],
  ['E','Efficiency','–','1 = perfect doubling each cycle; real reactions 0.8–1.'],
  ['n','Number of cycles','–','Each cycle = denature (~95 °C), anneal primers, extend (Taq polymerase).']],
 use:'"How many copies after n cycles"; why a thermostable polymerase is needed.',
 intuition:'2³⁰ ≈ 1e9 — thirty cycles turn one molecule into a billion. Exponential growth is why PCR detects trace DNA (but not RNA directly: RNA needs reverse transcription first).',
 worked:'N₀ = 10, 25 cycles: 10 × 2²⁵ = 3.4e8.'},

{mod:'BIO2', id:'f-proof', name:'Boltzmann discrimination & kinetic proofreading', tex:'Perr/Pcorr = exp(−ΔE/RT)  ;  with proofreading ≈ exp(−2ΔE/RT)',
 vars:[
  ['Perr/Pcorr','Error rate','–','Probability of incorporating the wrong tRNA relative to the right one.'],
  ['ΔE','Binding energy difference (correct − incorrect)','kJ/mol','Codon–anticodon H-bond difference gives only ~5.7 kJ/mol → error 0.1.'],
  ['RT','Thermal energy per mole','kJ/mol','≈ 2.5 kJ/mol at room temperature (kBT ≈ 4.1e-21 J per molecule).'],
  ['n intermediates','Number of discrimination steps','–','Each extra irreversible, energy-consuming step multiplies the discrimination: error^(n).']],
 use:'"What energy difference gives an error rate of 1 in 10⁴?" and "why is kinetic proofreading necessary?"',
 intuition:'Equilibrium binding alone can only buy you a factor e^(ΔE/RT). To get 1e-4 from one step you would need ~23 kJ/mol — more than base pairing provides. Nature instead checks twice, paying GTP each time: accuracy costs free energy.',
 worked:'ΔE = RT ln(1/err) = 2.5 × ln(1e4) = 2.5 × 9.21 ≈ 23 kJ/mol.'},

{mod:'BIO2', id:'f-landauer', name:'Landauer limit (erasing information)', tex:'E ≥ kB T ln2 per bit erased',
 vars:[
  ['E','Minimum heat released','J','≈ 2.8e-21 J ≈ 0.7 kBT at room temperature.'],
  ['kB T','Thermal energy','J','4.1e-21 J.'],
  ['ln2','Two states collapse into one','–','Erasure halves the number of accessible states → entropy must increase elsewhere.']],
 use:'The "energy of storing/erasing a bit" slide; DNA as an energy-efficient storage medium.',
 intuition:'Information is always physical. Removing a nucleotide monophosphate from DNA (~7e-20 J for 2 bits) is within an order of magnitude of this fundamental limit — DNA is a near-optimal storage medium energetically, though slow to read/write.',
 worked:'Erasing 1 GB = 8e9 bits × 2.8e-21 J ≈ 2.2e-11 J — tiny compared with what real hardware spends.'},

// ============ BIO3 ============
{mod:'BIO3', id:'f-arrh', name:'Rate vs activation barrier (catalysis)', tex:'k ∝ exp(−ΔG‡/RT)   →   k_cat/k_uncat = exp((ΔG‡uncat − ΔG‡cat)/RT)',
 vars:[
  ['k','Rate constant','1/s','How fast the reaction goes.'],
  ['ΔG‡','Activation free energy (barrier height)','kJ/mol','The hill between reactants and products. An enzyme lowers it; it never changes ΔG of the overall reaction.'],
  ['RT','Thermal energy per mole','kJ/mol','≈ 2.5 kJ/mol at room temperature. Careful: if the question gives barriers in kBT, multiply by 2.5 to get kJ/mol — or just use the difference in units of kBT directly in the exponent.'],
  ['pre-factor','Attempt frequency','1/s','Assumed identical for catalysed and uncatalysed in these problems, so it cancels.']],
 use:'"How much faster is the catalysed reaction?"; comparing k2 and k−2 from an energy diagram; estimating ΔG‡ from a rate ratio.',
 intuition:'Every 2.5 kJ/mol (= 1 kBT) of barrier costs a factor e ≈ 2.7 in rate. A rule of thumb: 6 kJ/mol ≈ 10×, 23 kJ/mol ≈ 1e4×. Read barrier differences off the diagram as multiples of the labelled value.',
 worked:'ΔΔG‡ = 20 kJ/mol → e^(20/2.5) = e⁸ ≈ 3000×. ΔΔG‡ = 15 kJ/mol → e⁶ ≈ 400×.'},

{mod:'BIO3', id:'f-enzmass', name:'How much enzyme do you need?', tex:'n_E = n_S / (k_cat · t) ;  m_E = n_E · M_E',
 vars:[
  ['n_S','Moles of substrate to convert','mol','e.g. 1 L of 3.8 M sucrose = 3.8 mol.'],
  ['k_cat','Turnover number','1/s','Molecules converted per enzyme per second at saturation. Invertase 1e4 s⁻¹; carbonic anhydrase up to 6e5 s⁻¹.'],
  ['t','Time available','s','1 h = 3600 s.'],
  ['n_E','Moles of enzyme','mol','How much enzyme the job needs. Note what it does NOT depend on: a catalyst is reused, so doubling the time available halves the amount required.'],
  ['M_E','Molar mass of the enzyme','g/mol','100 kDa = 1e5 g/mol.']],
 use:'Industrial enzyme dosing; "how many grams of enzyme in 1 hour".',
 intuition:'Catalysts are reused, so the amount you need scales with the RATE you demand, not with the amount of substrate alone. Give it ten times longer and you need ten times less enzyme.',
 worked:'3.8 mol / (1e4 × 3600) = 1.06e-7 mol × 1e5 g/mol ≈ 10 mg.'},

{mod:'BIO3', id:'f-pepmass', name:'Peptide molecular weight', tex:'M = Σ MW(aa) − (n−1) × 18.015',
 vars:[
  ['M','Peptide molecular weight','g/mol','The mass of the assembled chain — always LESS than the sum of the free amino acids, because every bond formed expels a water molecule.'],
  ['MW(aa)','Molecular weight of the FREE amino acid','g/mol','From the exam table (G 75.07, A 89.09, E 147.13, K 146.19, F 165.19, L 131.17, Y 181.19, Q 146.14, W 204.23 …).'],
  ['n','Number of residues','–','How many amino acids are in the chain. It enters only as n−1, the number of peptide bonds: a dipeptide loses one water, a 100-mer loses 99.'],
  ['18.015','Mass of water','g/mol','One water molecule is lost at each peptide bond — n residues make n−1 bonds.']],
 use:'Any mass spectrometry question; checking which sequence matches a measured mass.',
 intuition:'Condensation: joining two amino acids releases H2O. Forgetting the (n−1)·18 is the single most common error here.',
 worked:'FGKAEL: 165.192+75.067+146.19+89.094+147.130+131.175 = 753.848 − 5×18.015 = 663.77 g/mol.'},

{mod:'BIO3', id:'f-mz', name:'Mass-to-charge ratio at acidic pH', tex:'m/z = (M + z × 1.008) / z',
 vars:[
  ['m/z','Mass over charge','–','What the mass spectrometer actually measures.'],
  ['M','Neutral peptide mass','g/mol','From the formula above.'],
  ['z','Charge at acidic pH','–','Count: N-terminus (+1 always) + every K, R and H (+1 each). At LOW pH, D and E are protonated and therefore NEUTRAL — they do not subtract. The C-terminus is also neutral (–COOH).'],
  ['1.008','Mass of a proton (added H)','g/mol','Each positive charge comes from an added proton, so you must add z × 1.008 to the neutral mass.']],
 use:'"Which peptide gives m/z = 202.7?" — compute all four options and compare.',
 intuition:'Two things change together: more basic residues raise the mass slightly but divide by a bigger z, so m/z can DROP sharply. EKK (z = 3) lands at 135 while EQQ (z = 1) lands at 404 — the charge usually decides the answer, not the mass.',
 worked:'EKQ: M = 403.43, z = 2 (N-term + K) → (403.43 + 2.016)/2 = 202.7 ✓. FGKAEL: M = 663.77, z = 2 → 332.9.'},

{mod:'BIO3', id:'f-hp', name:'HP model translation', tex:'H = hydrophobic (A V I L M F Y W) ;  P = polar/charged (R H K D E S T N Q)',
 vars:[
  ['H','Hydrophobic residue','–','Aliphatic (A V I L M) and aromatic (F Y W). These pack into the protein core.'],
  ['P','Polar residue','–','Charged (R H K positive; D E negative) and polar uncharged (S T N Q). These face the water.'],
  ['special cases','G, C, P','–','Not used in the exam options. Glycine is usually treated as weakly polar/neutral, cysteine as hydrophobic.']],
 use:'"Which sequence can be represented by this HP sequence?" — translate each option position by position and compare.',
 intuition:'Folding is driven mostly by burying H residues away from water, so a two-letter alphabet already captures the essential physics. Y and W are classified H despite having an OH/NH: they are largely nonpolar aromatics.',
 worked:'YWEDKFRL → H H P P P H P H. WDEFKVSILEY → H P P H P H P H H P H.'},

{mod:'BIO3', id:'f-library', name:'Mutant library sizes', tex:'singles = L×19 ;  doubles = [L(L−1)/2]×19² ;  fully randomised = 20^L',
 vars:[
  ['L','Number of positions you mutate','–','e.g. 25 in the antibody paratope, or 2 regions × 10 aa = 20.'],
  ['19','Alternative amino acids per position','–','20 natural minus the original one.'],
  ['L(L−1)/2','Number of position PAIRS','–','Divide by 2 so you do not count the same pair twice.'],
  ['20^L','Complete randomisation','–','All combinations including the original — used for "completely randomised region" questions.']],
 use:'Phage display / directed evolution library design; the F26 computational screen question.',
 intuition:'Single mutants are cheap (hundreds); doubles explode quadratically (10⁵); full randomisation of even 10 positions (1e13) is beyond any experiment — which is why selection, not screening, is the strategy.',
 worked:'L = 25: singles 475, doubles 190·…  = 19²×300 = 108 300. L = 20: 380 + 68 590 = 68 970. Fully random 4 positions: 20⁴ = 160 000.'},

{mod:'BIO3', id:'f-synth', name:'Chemical peptide synthesis yield', tex:'Y = y^n  →  n_max = ln(Y_target)/ln(y)   ;   species in the mix ≤ 2^n',
 vars:[
  ['Y','Overall yield of correct peptide','–','Fraction of chains that are perfect.'],
  ['y','Yield per coupling step','–','≈ 0.99 for solid-phase synthesis.'],
  ['n','Number of coupling steps','–','≈ length − 1.'],
  ['2^n','Possible different products','–','At every step the chain either coupled or did not → up to 2ⁿ species in the mix.']],
 use:'"How long can a peptide be for >50 % yield?" and why recombinant expression wins for big proteins.',
 intuition:'99 % per step sounds excellent until you need 70 of them: 0.99⁶⁹ ≈ 0.50. In practice chemical synthesis is limited to ~50 aa; the ribosome has an error rate of ~1e-4.',
 worked:'n = ln(0.5)/ln(0.99) = 68.97 → 68 couplings keep you above 50 %; at n = 69 you are exactly at 0.4998. Possible products: 2⁶⁹ ≈ 5.9e20.'},

{mod:'BIO3', id:'f-entropic', name:'Entropic elasticity of a polymer', tex:'f = 3 kB T R / (N l²) ;  l = 2 l_p ;  N = L/l ;  ⟨R²⟩ = N l² = L l',
 vars:[
  ['f','Force needed to hold the ends at distance R','N','Restoring force of the chain — a purely entropic spring.'],
  ['R','End-to-end distance','m','How far apart you pull the two ends.'],
  ['l','Kuhn length','m','The length of one freely jointed segment = TWICE the persistence length. dsDNA: 2×50 = 100 nm; ssDNA: 2×2.2 = 4.4 nm.'],
  ['l_p','Persistence length','m','The distance over which the chain "remembers" its direction (orientational correlation decays to 1/e).'],
  ['N','Number of Kuhn segments','–','N = L/l, with L the contour length.'],
  ['L','Contour length','m','Total stretched-out length, e.g. 10 µm.'],
  ['kB T','Thermal energy','J','4.1e-21 J — note the force is PROPORTIONAL to T.']],
 use:'"What force stretches ssDNA compared with dsDNA?"; what happens if you heat the experiment.',
 intuition:'There is no chemical bond resisting you — the chain pulls back because a stretched conformation has far fewer microstates. The FLOPPIER polymer (ssDNA, short Kuhn length) resists MORE, because it has more entropy to lose. Counter-intuitive but it is the whole point of the exercise. Heating increases the force (∝ T), unlike a normal metal spring.',
 worked:'dsDNA: N = 10 µm/100 nm = 100, N l² = 1e-12 m². ssDNA: N = 10 µm/4.4 nm = 2273, N l² = 4.4e-14 m². Ratio of forces = 1e-12/4.4e-14 ≈ 23× larger for ssDNA.'},

{mod:'BIO3', id:'f-foldentropy', name:'Conformational entropy of folding', tex:'S = kB ln Ω ≈ kB ln(ν^n) = n kB ln ν ;  TΔS ≈ n kB T ln ν',
 vars:[
  ['S','Conformational entropy of the unfolded chain','J/K','How many shapes the chain can adopt.'],
  ['Ω','Number of accessible conformations','–','≈ ν^n.'],
  ['ν','Conformations per residue','–','≈ 3 in the lecture estimate.'],
  ['n','Number of residues','–','e.g. 100 aa.'],
  ['kB T','Thermal energy','J','4.1e-21 J; ×NA/1000 → 2.5 kJ/mol.']],
 use:'"Estimate the entropy change of protein folding as a function of protein size" (exam list for BIO3).',
 intuition:'Folding costs roughly 1 kBT per residue of entropy (n·ln3 ≈ 1.1n kB). For 100 aa that is ~100 kBT ≈ 250 kJ/mol — almost exactly cancelled by the favourable hydrophobic and H-bonding terms, which is why proteins are only MARGINALLY stable (net ΔG ≈ −20 to −60 kJ/mol).',
 worked:'n = 100, ν = 3: TΔS ≈ 100 × 2.5 × ln3 = 275 kJ/mol ≈ 100 kBT.'},

{mod:'BIO3', id:'f-levinthal', name:'Levinthal paradox', tex:'t = ν^n × τ',
 vars:[
  ['ν^n','Number of conformations','–','3¹⁰⁰ ≈ 5e47 for a 100-residue protein.'],
  ['τ','Time to sample one conformation','s','≈ 1e-13 to 1e-9 s.'],
  ['t','Time for an exhaustive search','s','Astronomically longer than the age of the universe.']],
 use:'Explaining why folding cannot be a random search → the funnel-shaped energy landscape.',
 intuition:'Real proteins fold in microseconds to seconds. The resolution is that the landscape is not flat but funnelled: almost every downhill step takes the chain closer to the native state.',
 worked:'3¹⁰⁰ × 1e-13 s ≈ 5e34 s ≈ 1e27 years.'},

{mod:'BIO3', id:'f-antivenom', name:'Antivenom stoichiometry', tex:'n_toxin = m_toxin / M_toxin ;  n_Ab = n_toxin × (Ab per toxin) ;  m_Ab = n_Ab × M_Ab',
 vars:[
  ['m_toxin','Mass of toxin injected','g','e.g. 290 mg per bite × fraction actually injected.'],
  ['M_toxin','Molar mass of the toxin','g/mol','For a venom mixture use the composition-weighted average: M = Σ(MW_i × %_i)/Σ%_i.'],
  ['Ab per toxin','Stoichiometry','–','Theoretical best = 0.5 (each IgG has TWO binding sites). The BIO3 exercise uses the conservative 4 (losses in vivo). READ THE QUESTION.'],
  ['M_Ab','Molar mass of IgG','g/mol','150 000 g/mol (150 kDa).'],
  ['vial','Antibody per vial','g','1 g per vial → round UP to whole vials.']],
 use:'Snakebite / antivenom dosing questions (both the "best possible stoichiometry" version and the 4:1 version).',
 intuition:'Antibodies are ~5–15× heavier than the toxins they neutralise, so you always need far more mass of antivenom than of venom. That mass ratio, not the biology, is what makes antivenom expensive.',
 worked:'Puff adder: weighted M = 33 315 g/mol; 0.29 g × 0.9324 (relevant fraction) × 0.5 (half yield) = 0.1352 g → 4.06e-6 mol × 4 × 150 000 = 2.43 g → 3 vials.'},

// ============ BIO4 ============
{mod:'BIO4', id:'f-mut', name:'Classifying point mutations', tex:'translate both sequences, compare the proteins',
 vars:[
  ['silent (synonymous)','Protein unchanged','–','Degeneracy of the code absorbs the change — most often at the third codon position (wobble).'],
  ['missense','One amino acid replaced','–','Effect depends on chemistry: conservative (I→L) vs drastic (E→V in sickle-cell).'],
  ['nonsense','Codon → stop (TAA, TAG, TGA)','–','Truncated, usually non-functional protein.'],
  ['frameshift','Insertion/deletion not a multiple of 3','–','Everything downstream is garbage; usually the most damaging.'],
  ['regulatory','Change in a promoter/TF binding site','–','Protein unchanged but expression level or pattern changes (BMP4 → beak shape).']],
 use:'"Which of these is a nonsense mutation?" / "Which single point mutation converts X into Y?"',
 intuition:'Always translate first, then compare. Ask: did the amino acid change at all (silent?), did it become a stop (nonsense?), and if it changed, did the chemistry change (charge, size, hydrophobicity)?',
 worked:'ATT TAT AGT GGC TGG = I Y S G W. TAT→TAA gives I * → nonsense. GGC→GGA is still Gly → silent.'},

{mod:'BIO4', id:'f-genotypes', name:'Number of diploid genotypes', tex:'G = n(n+1)/2',
 vars:[
  ['n','Number of alleles in the gene pool','–','e.g. 3.'],
  ['G','Distinct diploid genotypes','–','n homozygotes + n(n−1)/2 heterozygotes.']],
 use:'"Three alleles in a diploid population — how many cell types?"',
 intuition:'Pick 2 of n with repetition allowed, order irrelevant (AB is the same as BA).',
 worked:'n = 3: 3×4/2 = 6 (AA, BB, CC, AB, AC, BC).'},

{mod:'BIO4', id:'f-nw', name:'Needleman–Wunsch alignment score', tex:'F(i,j) = max{ F(i−1,j−1) + s(ai,bj),  F(i−1,j) + gap,  F(i,j−1) + gap }',
 vars:[
  ['s(ai,bj)','Match/mismatch score','–','Course scoring: match +1, mismatch −1.'],
  ['gap','Gap (indel) penalty','–','−1 in the course scoring.'],
  ['F','Dynamic-programming matrix','–','Each cell = best score for aligning the first i and j characters; traceback gives the alignment.']],
 use:'The sequence-alignment excursion slide; qualitative "how are alignments used to build phylogenetic trees".',
 intuition:'Alignment is not unique — it depends on the scoring you choose. More differences between two sequences ⇒ longer since they diverged ⇒ longer branches in the tree (molecular clock).',
 worked:'GATTACA vs GATTACA: 7 matches → score 7.'},

{mod:'BIO4', id:'f-extinct', name:'Background vs current extinction rate', tex:'expected extinctions = rate (E/MSY) × (species/1e6) × years',
 vars:[
  ['E/MSY','Extinctions per million species-years','–','Background rate ≈ 2 E/MSY (estimated from the fossil record).'],
  ['species','Number of species considered','–','The size of the pool you are asking about — roughly 10 000 bird species, say. The rate is quoted per million species, so this scales it to your group.'],
  ['years','Time window','yr','How long a period you are counting over. Background extinction is so slow that the window must be long before you expect even one loss — which is why recent decades look so anomalous.']],
 use:'Arguing quantitatively that the current rate is far above background (the "sixth mass extinction" slide).',
 intuition:'The background rate is tiny: with 2 E/MSY you expect only ~2 extinctions per million species per year. Observed modern rates are tens to hundreds of times higher.',
 worked:'5000 mammal species over 100 years: 2 × 5000/1e6 × 100 = 1 expected extinction — far fewer than observed.'},

// ============ BIO5 ============
{mod:'BIO5', id:'f-growth', name:'Exponential microbial growth', tex:'N(t) = N₀ e^(µ(t−t₀)) ;  µ = (ln N − ln N₀)/(t−t₀) ;  µ = ln2/g = 0.693/g',
 vars:[
  ['N, N₀','Cell number (or density)','cells or cells/ml','Measured in the EXPONENTIAL phase only (phase B of the growth curve).'],
  ['µ','Specific growth rate','1/h','Increase in cells per cell per hour. Be consistent: if g is in hours, µ is per hour.'],
  ['g','Generation (doubling) time','h','Time for one cell to become two. Vibrio 10–20 min; Pelagibacter 20–50 h; E. coli ~20 min.'],
  ['t','Time','h','Elapsed time in the exponential phase. Keep it in the same unit as µ and g — mixing hours and minutes is the commonest arithmetic slip in this topic.'],,
  ['log form','µ = (log N − log N₀) × 2.303/(t−t₀)','','Because ln x = 2.303 log₁₀ x — the form used on the BIO5 slide.']],
 use:'Growth rates, fermentation timing, inoculum size, mixed-culture synchronisation.',
 intuition:'Two routes, both fine: (a) count doublings — n = log₂(N/N₀), t = n·g; (b) use the exponential formula. Memorise 2¹⁰ ≈ 1e3, 2²⁰ ≈ 1e6, 2³⁰ ≈ 1e9: getting from 1 cell to 1e9 takes about 30 doublings.',
 worked:'g = 20 min: µ = 0.693/0.333 h = 2.08 h⁻¹. Time from 1 to 1e9 cells: 30 × 0.333 = 10 h (exactly: ln(1e9)/2.08 = 9.9 h).'},

{mod:'BIO5', id:'f-inoc', name:'Required inoculum', tex:'N₀ = N / e^(µt)   (or: N₀ = N / 2^(t/g))',
 vars:[
  ['N','Target density','cells/ml','e.g. 5e9 cells/ml.'],
  ['t','Available time','h','e.g. 24 h.'],
  ['g','Generation time','h','e.g. 80 min = 1.333 h.'],
  ['N₀','Starting (inoculum) density','cells/ml','What you must pitch.']],
 use:'"What inoculum so that the fermentation is done after 24 h?"; synchronising several species with different generation times.',
 intuition:'Work backwards in doublings: 24 h / 80 min = 18 doublings = 2¹⁸ ≈ 2.6e5× growth. Note how sharp this is — 10 minutes difference in generation time changes the required inoculum by three orders of magnitude.',
 worked:'5e9 / 2.6e5 = 1.9e4 ≈ 2e4 cells/ml.'},

{mod:'BIO5', id:'f-clock', name:'Molecular clock', tex:'genetic distance ≈ rate × 2 × divergence time',
 vars:[
  ['genetic distance','Fraction of differing positions','–','Counted from a sequence alignment.'],
  ['rate','Substitution rate','substitutions/site/year','Assumed roughly constant and random (the clock assumption).'],
  ['2','Both lineages evolve','–','Each has accumulated changes since the split.'],
  ['chronometer requirements','Present in all organisms, same function, conserved, long enough','–','Why rRNA (16S/18S) is the universal marker (Woese → Archaea as a third domain).']],
 use:'"Why can the rRNA gene be used as a phylogenetic marker of all life?"; reading branch lengths in a tree.',
 intuition:'A gene that is too variable saturates with mutations (no signal for deep branches); one that is too conserved shows no differences at all. rRNA sits in the sweet spot and exists in every cell.',
 worked:'Branch length in the tree ∝ number of substitutions since divergence; very similar sequences = short branches.'},

{mod:'BIO5', id:'f-diffbiofilm', name:'Gradients in biofilms', tex:'t ≈ x²/(2D)  (same diffusion law, applied to O₂ or substrate penetration)',
 vars:[
  ['x','Penetration depth','m','How deep oxygen/antibiotic gets before it is consumed.'],
  ['D','Diffusion coefficient in the matrix','m²/s','Somewhat lower than in water because of the EPS.'],
  ['consumption','Reaction rate','mol m⁻³ s⁻¹','Supply vs consumption sets the depth of the oxic layer.']],
 use:'"Why do biofilm microorganisms behave differently from well-mixed cultures?"',
 intuition:'Transport limitation plus consumption creates layered micro-environments: aerobes at the surface, sulfate reducers deeper, slow-growing (antibiotic-tolerant) cells inside. This structure is imposed by physics, not by genetic programming — and a bulk measurement averages it all away.',
 worked:'A 200 µm biofilm: O₂ often penetrates only tens of µm before it is consumed.'},

{mod:'BIO5', id:'f-shannon', name:'Shannon diversity (microbial diversity)', tex:"H' = −Σ pᵢ ln pᵢ",
 vars:[
  ["H'",'Shannon index','–','Higher = more diverse (more taxa, more even).'],
  ['pᵢ','Relative abundance of taxon i','–','Read from amplicon/metagenomic sequencing.'],
  ['evenness','H\'/ln(S)','–','S = number of taxa; 1 = perfectly even.']],
 use:'Comparing microbiomes; "how do you determine the abundance of microorganisms in a niche?"',
 intuition:'Diversity is both richness (how many) and evenness (how balanced). A community dominated by one species has a low H′ even with many taxa present.',
 worked:'Four taxa at 25 % each: H′ = −4(0.25 ln0.25) = 1.386 = ln4 (maximum for 4 taxa).'},

// ============ BIO6 ============
{mod:'BIO6', id:'f-overfit', name:'Train / validation / test and over- vs underfitting', tex:'minimise L(θ) on train; choose hyperparameters on validation; report on test',
 vars:[
  ['training set','Fits the parameters θ','–','Gradient descent minimises the loss here.'],
  ['validation set','Tunes hyperparameters, early stopping','–','When validation loss starts rising while training loss falls → stop: you are overfitting.'],
  ['test set','Unbiased final evaluation','–','Touched once. Using it earlier = data leakage.'],
  ['overfitting','Low train error, high test error','–','Model memorised noise. Picture: a wiggly curve through every point.'],
  ['underfitting','High error everywhere','–','Model too simple. Picture: a straight line through curved data.'],
  ['k-fold CV','Rotating validation folds','–','Uses the data more efficiently when data are scarce — which they usually are in biology.']],
 use:'Every BIO6 question about model evaluation; identifying the overfitting/underfitting figure.',
 intuition:'Generalisation, not fit, is the goal. In biology the test split also has to respect biological non-independence (homologous sequences in both train and test = leakage and over-optimistic results).',
 worked:'Common split 70/15/15; with little data use k-fold cross-validation.'},

{mod:'BIO6', id:'f-mlmap', name:'Which model for which problem', tex:'data structure → architecture',
 vars:[
  ['Sequence (DNA/protein)','1D CNN, RNN, Transformer','–','CNN finds local motifs; RNN processes stepwise; Transformer attention links distant positions (AlphaFold, protein language models).'],
  ['Image (microscopy)','2D/3D CNN','–','Sliding filters, translation-invariant features.'],
  ['Graph (interactome, molecule)','Graph convolutional network','–','Nodes + edges, e.g. protein–protein interaction networks.'],
  ['Unlabelled, want compression/generation','Autoencoder','–','Encoder → latent representation → decoder reconstructing the input.'],
  ['Unlabelled, want visualisation','PCA, t-SNE (dimensionality reduction)','–','Project high-dimensional data to 2D.'],
  ['Unlabelled, want groups','Clustering (k-means, hierarchical)','–','No labels, and the question is which samples belong together — grouping cells by expression profile, say. You pick the number of groups (k-means) or read it off the dendrogram (hierarchical).'],
  ['Small, tabular, labelled','Random forest, SVM, regression ("classical ML")','–','Often better than deep learning with limited data — tip 1 of the "Ten quick tips".'],
  ['Generation of structures','Denoising diffusion (RFdiffusion)','–','Add noise then learn to reverse it; generate novel backbones from noise.']],
 use:'"What type of ML model is represented here?" figure questions and method-choice questions.',
 intuition:'Match the inductive bias to the data: convolution = locality + translation invariance; attention = all-pairs context; graphs = relations; autoencoders = compression.',
 worked:'Encoder–latent–decoder reconstructing a protein sequence = autoencoder. Filter sliding over a microscopy image = CNN.'},

{mod:'BIO6', id:'f-attention', name:'Attention (Transformers)', tex:'Attention(Q,K,V) = softmax(QKᵀ/√d_k) V',
 vars:[
  ['Q (query)','What this position is looking for','vector','One per position.'],
  ['K (key)','What each position offers','vector','Dot product Q·K = relevance score.'],
  ['V (value)','The information carried','vector','Weighted sum, weighted by relevance.'],
  ['softmax','Turns scores into weights that sum to 1','–','Dynamic weighting of other positions.'],
  ['√d_k','Scaling','–','Keeps the dot products in a sensible range.']],
 use:'"What role does the attention mechanism play?" — it lets the model focus on the relevant parts of the input, weighting them dynamically.',
 intuition:'In a protein, residues far apart in sequence can touch in 3D. Attention can connect position 10 to position 200 directly, whereas an RNN would have to carry information through 190 steps.',
 worked:'Not computed in the exam — know the concept and the one-line answer.'},
];
if (typeof module !== 'undefined') module.exports = FORMULAS;
