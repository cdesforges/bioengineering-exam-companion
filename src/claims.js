// Claim tables for "which statement about X is true / incorrect" questions.
//
//   t: [ claim, source? ]            — true statements
//   f: [ claim, why it is false, source? ]
//
// Claims marked with a paper id (E25, F26, J25, P18) are taken verbatim from that paper's own
// options and are verified by its answer key: in a "which is NOT true" question the marked answer
// is false and the other three are true. Unmarked claims come from the lecture slides, the
// exercise sheets with solutions and the compendia.
const CLAIMS = [

// ============================ BIO1 — physics of life ============================
{ mod:'BIO1', topic:'Water', aliases:['water','h2o','solvent','density anomaly','hydrophobic effect'],
  t:[['It plays an important role in the energetics of protein folding','E25'],
     ['It is a good solvent for polar and ionic species','E25'],
     ['It has a low diffusivity across lipid bilayers','E25'],
     ['Its density maximum is at about 4 °C, so ice floats and lakes freeze from the top down'],
     ['It is a polar molecule and forms an extensive hydrogen-bond network'],
     ['It has an unusually high heat capacity, which buffers temperature changes'],
     ['Liquid water is the one requirement common to every environment where active life is found']],
  f:[['Its highest density is at 25 °C','The density maximum is at about 4 °C — the density anomaly. This is the classic distractor.','E25'],
     ['Ice is denser than liquid water','The opposite: ice is less dense, which is why it floats and insulates the water beneath.'],
     ['Water crosses lipid bilayers freely and rapidly','Bilayers are a barrier to water; permeability is low, which is why aquaporins exist.'],
     ['Water is a non-polar solvent','It is strongly polar; that is what makes it a good solvent for ions and what drives the hydrophobic effect.'],
     ['The hydrophobic effect is driven by attraction between non-polar groups','It is driven by water: burying non-polar surface releases ordered water and raises entropy.']] },

{ mod:'BIO1', topic:'Diffusion', aliases:['diffusion','diffusive','brownian','fick','random walk'],
  t:[['Diffusion determines how big living cells can be','F26'],
     ['Diffusion time scales with the square of distance','F26'],
     ['Flux is proportional to the concentration gradient','F26'],
     ['It needs no energy input — it is driven by random thermal motion'],
     ['It is fast over micrometres and hopeless over centimetres'],
     ['The diffusion coefficient falls as the particle gets bigger, as 1/R']],
  f:[['The diffusion coefficient scales with the square of particle size','Stokes–Einstein gives D = kBT/(6πηR) ∝ 1/R — inverse and linear, not R².','F26'],
     ['Diffusion time scales linearly with distance','It scales with the SQUARE of distance: ten times further is a hundred times longer.'],
     ['Diffusion requires ATP','It is passive; thermal motion supplies the energy.'],
     ['A heavier particle of the same size diffuses more slowly','Stokes–Einstein contains radius and viscosity, not mass or density: a gold particle and a protein of equal diameter diffuse equally fast.'],
     ['Stirring helps a bacterium mix its surroundings','At its size, flow is laminar and viscous; it cannot stir, which is why transport at that scale is diffusive.']] },

{ mod:'BIO1', topic:'Osmosis and osmotic pressure', aliases:['osmosis','osmotic','turgor','van t hoff','semipermeable','tonicity'],
  t:[['Water moves across a semipermeable membrane towards the more concentrated solution'],
     ['Osmotic pressure follows Π = i·c·R·T, so it depends on the number of particles, not their identity'],
     ['A salt that dissociates into more ions exerts proportionally more osmotic pressure'],
     ['Turgor pressure from osmosis is what keeps plant cells rigid'],
     ['The level on the concentrated side rises first, before any equilibrium is reached','J25']],
  f:[['Osmotic pressure depends on the mass of the dissolved particles','It depends on their NUMBER (the van ’t Hoff factor), not their mass — 1 mM of a protein and 1 mM of glucose exert the same pressure.'],
     ['Sugar moves across the membrane to equalise concentrations','The membrane is semipermeable: the solute cannot pass, which is the whole point. Water moves instead.'],
     ['A 1 M NaCl solution and a 1 M glucose solution exert the same osmotic pressure','NaCl dissociates into two ions, so it exerts about twice as much.'],
     ['Osmosis requires metabolic energy','It is passive and entropy-driven.']] },

{ mod:'BIO1', topic:'Capillarity and surface tension', aliases:['capillary','capillarity','surface tension','jurin','meniscus','tree height'],
  t:[['Rise height follows h = 2γcosθ/(ρgr), so a narrower tube lifts water higher'],
     ['Capillarity alone cannot raise water to the top of a tall tree'],
     ['Transpiration pull, not capillarity, is what carries water up a tree'],
     ['Surface tension arises because molecules at the surface have fewer neighbours to bond with']],
  f:[['A wider tube lifts water higher','Height goes as 1/r: the narrower the tube, the higher the rise.'],
     ['Capillary action explains how water reaches the top of a 100 m tree','It would need a pore of roughly 0.15 µm and it is not how trees work; transpiration pull with cohesion does the job.'],
     ['Surface tension increases with temperature','It decreases as temperature rises.']] },

{ mod:'BIO1', topic:'Flow in tubes', aliases:['poiseuille','flow','reynolds','laminar','turbulent','blood flow','vessel','pipe'],
  t:[['Flow rate goes as the fourth power of the diameter, so small changes in vessel radius change flow enormously'],
     ['The body regulates blood flow mainly by changing vessel diameter'],
     ['At the scale of a bacterium the Reynolds number is far below 1, so flow is laminar and viscous'],
     ['Bulk flow, not diffusion, is what moves nutrients over centimetres to metres'],
     ['Reynolds number is the ratio of inertial to viscous forces']],
  f:[['Flow rate is proportional to the diameter squared','Hagen–Poiseuille gives the FOURTH power of diameter.'],
     ['A swimming bacterium coasts when it stops beating its flagellum','At Re ≪ 1 it stops within an atom’s width; there is no coasting.'],
     ['Turbulence helps bacteria mix nutrients','At their scale flow is laminar; turbulence is a large-scale, high-Reynolds phenomenon.'],
     ['Doubling the pressure drop quadruples the flow','Flow is linear in the pressure drop; doubling it doubles the flow.']] },

{ mod:'BIO1', topic:'Swimming versus waiting', aliases:['swim','swimming','motility','crossover distance','chemotaxis','wait for it to diffuse'],
  t:[['Below a crossover distance of roughly 2D/v it is quicker to wait for food to diffuse than to swim to it'],
     ['The crossover distance is typically tens of micrometres for a bacterium'],
     ['Swimming is only worth the energy over distances beyond that crossover'],
     ['Drag force on a sphere follows Stokes’ law, F = 6πηRv']],
  f:[['Swimming is always faster than waiting for diffusion','Only beyond the crossover distance; below it, diffusion delivers food sooner than swimming can fetch it.'],
     ['Drag grows with the volume of the swimmer','Stokes drag is linear in RADIUS, not volume.'],
     ['The power needed to swim is linear in speed','Force is linear in speed, so power (force × speed) goes as the square.']] },

{ mod:'BIO1', topic:'ATP and cellular energy', aliases:['atp','energy currency','equilibrium','free energy','energy storage','gibbs'],
  t:[['Energy can be stored as an ion gradient across the membrane','J25'],
     ['Energy can be stored as glucose molecules','J25'],
     ['Energy can be stored as ATP held above its equilibrium concentration','J25'],
     ['Free energy is only available when a system is held away from equilibrium'],
     ['Hydrolysis of ATP releases roughly 30–50 kJ/mol under cellular conditions'],
     ['A human turns over something on the order of their own body weight in ATP per day']],
  f:[['Energy can be stored as ATP at its equilibrium concentration','At equilibrium ΔG = 0 and no work can be extracted. ATP is useful because the cell keeps [ATP]/[ADP] far above equilibrium.','J25'],
     ['ATP is valuable because the phosphate bond itself is unusually strong','It is not a "high-energy bond" in isolation; the free energy comes from the cell holding the reaction far from equilibrium.'],
     ['A cell at equilibrium with its surroundings is at its most efficient','A cell at equilibrium is dead; life requires a steady state maintained by throughput.']] },

{ mod:'BIO1', topic:'Membranes, capacitance and ion channels', aliases:['membrane','bilayer','capacitor','capacitance','ion channel','voltage-gated','action potential','transistor'],
  t:[['A lipid bilayer behaves as a capacitor: a thin insulator separating two conducting solutions'],
     ['Specific membrane capacitance is about 1 µF/cm² for essentially all cells'],
     ['A voltage-gated ion channel is the biological counterpart of a transistor: a voltage controls a current'],
     ['Selectivity filters distinguish ions by size and charge, not by size alone'],
     ['The electrical energy stored on a membrane is tiny compared with the chemical energy in its ATP']],
  f:[['The membrane stores more energy electrically than the cell holds as ATP','The chemical store is orders of magnitude larger; the capacitor analogy is about signalling, not energy storage.'],
     ['Membrane capacitance depends strongly on cell type','Specific capacitance is near-universal at about 1 µF/cm² because bilayer thickness is nearly constant.'],
     ['Ion channels select purely by ion size','Charge and the energetics of dehydration matter as much as size — K⁺ channels pass the larger K⁺ and reject the smaller Na⁺.']] },

{ mod:'BIO1', topic:'Scaling and cell size', aliases:['scaling','allometry','body mass','surface to volume','cell size','kleiber','metabolic rate'],
  t:[['Metabolic rate scales with body mass to a power well below 1, so large animals use less energy per kilogram'],
     ['Surface-to-volume ratio falls as 1/R, which is why large cells struggle to supply themselves by diffusion'],
     ['Diffusion sets an upper limit on how large a cell can be and still function'],
     ['Allometric laws hold across many orders of magnitude of body mass']],
  f:[['Metabolic rate per kilogram is the same in a mouse and an elephant','It falls with body mass — that is the content of the allometric law.'],
     ['Surface-to-volume ratio rises as a cell gets bigger','It falls, which is precisely the problem for large cells.'],
     ['Cells are limited in size mainly by the strength of the membrane','The binding constraint is transport: diffusion becomes too slow across large distances.']] },

{ mod:'BIO1', topic:'Conditions for life and where it is found', aliases:['conditions for life','extremophile','habitable','where is life','requirements for life','hostile'],
  t:[['Active life requires liquid water, an energy source, and the chemical elements to build from'],
     ['Life is found in hot springs, deep-sea vents, ice and deep underground'],
     ['Extremophiles show that the limits of life are set by chemistry, not by comfort'],
     ['Most of Earth’s biomass by cell count is microbial']],
  f:[['Life requires oxygen','Many organisms are anaerobic; oxygen was itself produced by life and is toxic to some lineages.'],
     ['Life requires moderate temperatures around 20–40 °C','Organisms grow from below 0 °C to above 100 °C at pressure.'],
     ['Liquid water is helpful but not essential','It is the one requirement shared by every environment where active life has been found.']] },
];
if (typeof module !== 'undefined') module.exports = CLAIMS;
