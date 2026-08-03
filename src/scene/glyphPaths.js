// Glyph path data — plain 24×24 SVG path strings, no THREE and no DOM, so both
// the 3D sprite textures and the HTML labels can draw the same marks from the
// same source. If these two ever diverge the icon on the chip stops meaning the
// icon on the brain, which is the whole point of having them.

// --- structures ---------------------------------------------------------------
export const PATHS = {
  // external inputs
  sun: ['M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6', 'M12 3.4v2.2M12 18.4v2.2M3.4 12h2.2M18.4 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18'],
  plate: ['M12 5.2a7 7 0 1 0 0 14 7 7 0 0 0 0-14', 'M9 9.2v5.6M12 9.2v5.6M15 9.2v5.6'],
  cup: ['M5 8h11v5.4a4.4 4.4 0 0 1-4.4 4.4H9.4A4.4 4.4 0 0 1 5 13.4z', 'M16 9.2h1.5a2.3 2.3 0 0 1 0 4.6H16', 'M8.2 4.6c0 .9-1 1.2-1 2M11.8 4.2c0 .9-1 1.2-1 2'],
  bolt: ['M13.4 2.6 5.6 13.4h4.8l-.9 8 7.9-11h-4.8z'],
  dumbbell: ['M4.4 9v6M7.4 7.6v8.8M16.6 7.6v8.8M19.6 9v6M7.4 12h9.2'],
  bell: ['M6.8 16v-5a5.2 5.2 0 0 1 10.4 0v5', 'M5.2 16h13.6', 'M10.2 18.8a2 2 0 0 0 3.6 0'],

  // body
  gut: ['M7.6 4.8h5.2a3.1 3.1 0 0 1 0 6.2H8a3.1 3.1 0 0 0 0 6.2h8.6', 'M16.6 17.2a2.6 2.6 0 0 0 0-5.2'],
  drop: ['M12 3.6c3 3.9 5.4 6.6 5.4 9.4a5.4 5.4 0 0 1-10.8 0c0-2.8 2.4-5.5 5.4-9.4z'],
  gland: ['M6.6 9.4c0-2.7 2.4-4.9 5.4-4.9s5.4 2.2 5.4 4.9c0 1.4-.8 2-2.2 2H8.8c-1.4 0-2.2-.6-2.2-2z', 'M7.4 11.8h9.2c0 3.5-2 6.2-4.6 6.2s-4.6-2.7-4.6-6.2z'],
  muscle: ['M3.6 8.4c3-1.7 13.8-1.7 16.8 0-3 1.7-13.8 1.7-16.8 0', 'M3.6 12c3-1.7 13.8-1.7 16.8 0-3 1.7-13.8 1.7-16.8 0', 'M3.6 15.6c3-1.7 13.8-1.7 16.8 0-3 1.7-13.8 1.7-16.8 0'],
  eye: ['M2.6 12c2.4-3.9 5.6-5.8 9.4-5.8s7 1.9 9.4 5.8c-2.4 3.9-5.6 5.8-9.4 5.8S5 15.9 2.6 12z', 'M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6'],

  // brain
  clock: ['M12 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 0 0-16.8', 'M12 7.4V12l3.2 2'],
  cone: ['M12 3.6c2.7 3.3 4.5 7.5 4.5 10.4a4.5 4.5 0 0 1-9 0c0-2.9 1.8-7.1 4.5-10.4z', 'M12 7v11', 'M8.4 11.2h7.2M9.1 14.6h5.8'],
  dial: ['M12 4.2a7.8 7.8 0 1 0 0 15.6 7.8 7.8 0 0 0 0-15.6', 'M8 14.2a5 5 0 0 1 8 0', 'M12 11.6V8.4'],
  branch: ['M12 20.6v-6.2', 'M12 14.4 6.6 9.2M12 14.4l5.4-5.2', 'M12 14.4 9.2 6.8M12 14.4l2.8-7.6', 'M12 14.4V5.4'],
  spark: ['M12 3.8v4.4M12 15.8v4.4M4.4 12h4.4M15.2 12h4.4M6.6 6.6l3.1 3.1M14.3 14.3l3.1 3.1M17.4 6.6l-3.1 3.1M9.7 14.3l-3.1 3.1', 'M12 10.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2'],
  target: ['M12 4.4a7.6 7.6 0 1 0 0 15.2 7.6 7.6 0 0 0 0-15.2', 'M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8', 'M12 11.4a.6.6 0 1 0 0 1.2.6.6 0 0 0 0-1.2'],
  alert: ['M12 4.2 20.4 18.6H3.6z', 'M12 9.6v4M12 15.8v.1'],
  spiral: ['M12.4 12.6a1.7 1.7 0 1 1 1.7 1.7 3.2 3.2 0 0 1-3.2-3.2 4.8 4.8 0 0 1 4.8-4.8 6.4 6.4 0 0 1 6.4 6.4', 'M22.1 12.7c0 3.9-3.2 7.1-7.1 7.1a8.2 8.2 0 0 1-8.2-8.2'],
  compass: ['M12 3.8a8.2 8.2 0 1 0 0 16.4 8.2 8.2 0 0 0 0-16.4', 'M15.4 8.6l-2 5.4-5.4 2 2-5.4z'],
  hand: ['M8.4 12.6V6.4a1.5 1.5 0 0 1 3 0v5.2', 'M11.4 11.4V5.6a1.5 1.5 0 0 1 3 0v6', 'M14.4 11.8V7.4a1.5 1.5 0 0 1 3 0v7.2a5.4 5.4 0 0 1-5.4 5.4h-1a5 5 0 0 1-5-5v-3.6a1.5 1.5 0 0 1 3 0'],
  receptor: ['M2.6 8.6h5.4M16 8.6h5.4', 'M2.6 15.4h5.4M16 15.4h5.4', 'M12 6.4c2.1 0 3.8 1.4 3.8 3.1v4.9c0 1.7-1.7 3.1-3.8 3.1s-3.8-1.4-3.8-3.1V9.5c0-1.7 1.7-3.1 3.8-3.1z', 'M12 3v1.9'],
  burst: ['M12 6.2a5.8 5.8 0 1 0 0 11.6 5.8 5.8 0 0 0 0-11.6', 'M12 2.6v2M12 19.4v2M2.6 12h2M19.4 12h2'],
}

// --- glyph colours ------------------------------------------------------------
// A colour per mark, chosen from what the thing *is* rather than from which
// journey happens to be playing: the sun is sunlight, threat is red, the
// bloodstream is blood. Markers used to take the journey tint, which meant the
// sun turned red during the stress journey and the icon stopped carrying any
// information the glow was not already carrying. Where a structure is defined by
// one molecule (raphe/serotonin, VTA/dopamine) the colour is that molecule's, so
// the marker and the signal that leaves it read as the same thing.
export const GLYPH_TINT = {
  // external inputs
  sun: '#ffd24a',        // sunlight
  plate: '#a3e635',      // dietary protein → tryptophan
  cup: '#d69a5c',        // coffee
  bolt: '#ff4d4d',       // perceived threat
  dumbbell: '#38d9e8',   // exercise → BDNF
  bell: '#ffa63d',       // reward cue → dopamine

  // body
  gut: '#e0a06a',
  drop: '#ff5c6e',       // bloodstream
  gland: '#ffb3c1',      // adrenal / pituitary — hormone pink
  muscle: '#f0736f',
  eye: '#9ad9ff',        // retina / visual cortex — vision

  // brain
  clock: '#8b7bff',      // SCN — circadian
  cone: '#8b7bff',       // pineal → melatonin
  dial: '#f5b455',       // hypothalamus — the regulator
  branch: '#4ade80',     // raphe → serotonin
  spark: '#ffa63d',      // VTA → dopamine
  target: '#ff77c8',     // nucleus accumbens — reward
  alert: '#ff6b6b',      // amygdala — threat
  spiral: '#5ec8f0',     // hippocampus — memory
  compass: '#7aa2ff',    // prefrontal cortex — executive
  hand: '#a5f3c9',       // motor cortex → acetylcholine
  receptor: '#94a3b8',   // adenosine receptors
  burst: '#4d94ff',      // locus coeruleus → norepinephrine
}

// --- molecules ----------------------------------------------------------------
// Classes rather than one glyph per molecule: what a user needs at the head of a
// travelling signal is "this is a neurotransmitter" / "this is a hormone", not a
// structural formula they cannot read at that size.
export const MOLECULE_PATHS = {
  cluster: ['M9 9.6a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6', 'M16 13.4a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6', 'M10.4 19a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6', 'M10.6 8.4l3.8 2.2M14.8 13.2l-2.8 2'],
  hexagon: ['M12 3.6 19 7.6v8L12 19.6 5 15.6v-8z', 'M12 9.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2'],
  droplet: ['M12 3.6c3 3.9 5.4 6.6 5.4 9.4a5.4 5.4 0 0 1-10.8 0c0-2.8 2.4-5.5 5.4-9.4z'],
  bolt: ['M13.4 2.6 5.6 13.4h4.8l-.9 8 7.9-11h-4.8z'],
  photon: ['M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', 'M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4M5.6 5.6l2.4 2.4M16 16l2.4 2.4M18.4 5.6 16 8M8 16l-2.4 2.4'],
  chain: ['M5.2 14.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2', 'M12 14.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2', 'M18.8 14.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2', 'M7.9 12h1.5M14.6 12h1.5'],
  capsule: ['M4.6 10.4h14.8a3 3 0 0 1 0 6H4.6a3 3 0 0 1 0-6z', 'M12 10.4v6'],
  seed: ['M12 4.4c3.4 2 5 4.8 5 7.8a5 5 0 0 1-10 0c0-3 1.6-5.8 5-7.8z', 'M12 8v7.6M12 11l2.4-2M12 13.6l-2.4-2'],
}

export const MOLECULE_GLYPH = {
  light: 'photon',
  electrical: 'bolt',
  serotonin: 'cluster', dopamine: 'cluster', norepi: 'cluster',
  gaba: 'cluster', glutamate: 'cluster', acetylcholine: 'cluster',
  endorphin: 'droplet', cortisol: 'droplet', melatonin: 'droplet',
  crh: 'droplet', acth: 'droplet', adrenaline: 'droplet',
  adenosine: 'hexagon', caffeine: 'hexagon', nicotine: 'hexagon',
  thc: 'hexagon', ethanol: 'hexagon', anandamide: 'hexagon',
  tryptophan: 'chain',
  ssri: 'capsule', stimulant: 'capsule', benzo: 'capsule',
  bdnf: 'seed',
}

