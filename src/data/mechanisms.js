// Reusable molecular events.
//
// A mechanism is authored once here and referenced by many perturbations — and,
// where they overlap, by the healthy journeys too. `adenosine_block` is the same
// object behind the Caffeine → Alertness journey and behind coffee-as-a-state,
// so there is exactly one caffeine animation in the app, not two.
//
// `locus` tells the molecular scale which variant to render:
//   receptor    — something binds (or sits on) a receptor on the receiving cell
//   transporter — clearance at the edges of the cleft is sped up or blocked
//   retrograde  — the receiving cell signals backwards to quiet the sender
//
// `blocked: true` means "occupied but not activated" — the visual where a
// molecule is parked on the receptor and the receptor stays dark.

export const MECHANISMS = {
  adenosine_accumulate: {
    id: 'adenosine_accumulate',
    molecule: 'adenosine',
    locus: 'receptor',
    headline: 'Adenosine keeps binding',
    detail:
      'Adenosine is a by-product of burning energy, so it rises every waking hour and is cleared only by sleep. More of it bound means more inhibition — which is what tiredness physically is.',
  },
  adenosine_block: {
    id: 'adenosine_block',
    molecule: 'caffeine',
    locus: 'receptor',
    blocked: true,
    headline: 'The receptor is occupied, not activated',
    detail:
      'Caffeine is close enough in shape to adenosine to sit in its receptor without switching it on. The sleep-pressure signal is still being produced; it simply cannot be read.',
  },
  da_reuptake_fast: {
    id: 'da_reuptake_fast',
    molecule: 'dopamine',
    locus: 'transporter',
    headline: 'Cleared before the signal lands',
    detail:
      'Release is normal. Clearance is not — transporters recapture the transmitter so quickly that the receiving cell never sees a strong enough signal to act on.',
  },
  da_reuptake_block: {
    id: 'da_reuptake_block',
    molecule: 'stimulant',
    locus: 'transporter',
    blocked: true,
    headline: 'The transporter is plugged',
    detail:
      'Blocking reuptake adds nothing to the cleft. It lets what was already released stay long enough to be read — which is why it acts at exactly the step that was broken.',
  },
  gabaa_potentiate: {
    id: 'gabaa_potentiate',
    molecule: 'gaba',
    locus: 'receptor',
    headline: 'Inhibition amplified',
    detail:
      'The channel opens more readily for the same amount of GABA, so every inhibitory message lands harder. Nothing new is signalling — the existing brake is simply given more leverage. (Benzodiazepines do this by raising how often the channel opens; alcohol reaches the same end by a different route.)',
  },
  gabaa_deficit: {
    id: 'gabaa_deficit',
    molecule: 'gaba',
    locus: 'receptor',
    headline: 'Inhibition falls short',
    detail:
      'Threat circuitry is normally held in check by inhibitory input from the prefrontal cortex. When that input is weak relative to the drive, the circuit stays switched on after the trigger has gone.',
  },
  nachr_agonist: {
    id: 'nachr_agonist',
    molecule: 'nicotine',
    locus: 'receptor',
    headline: 'An acetylcholine receptor, activated by an impostor',
    detail:
      'Unlike caffeine, this impostor does switch the receptor on — and it sits on dopamine neurons, so the arousal signal and the reinforcement signal arrive together.',
  },
  sert_block: {
    id: 'sert_block',
    molecule: 'ssri',
    locus: 'transporter',
    blocked: true,
    headline: 'Serotonin reuptake blocked',
    detail:
      'The transporter is blocked within hours of the first dose. What takes weeks is everything downstream of that — receptor density, gene expression, circuit-level change.',
  },
  sert_signalling_low: {
    id: 'sert_signalling_low',
    molecule: 'serotonin',
    locus: 'transporter',
    headline: 'A weakened global setting',
    detail:
      'Serotonin projections are diffuse enough to act as a brain-wide setting rather than a message. When that setting drops, patience, tolerance for delay and threat sensitivity all shift together.',
  },
  cb1_retrograde: {
    id: 'cb1_retrograde',
    molecule: 'thc',
    locus: 'retrograde',
    headline: 'A message travelling backwards',
    detail:
      'CB1 receptors sit on the sending terminal, not the receiving cell. The receiving cell makes a messenger on demand and sends it back across the cleft to turn the sender down — the one signal here that runs against the arrow.',
  },
  da_blunted_reward: {
    id: 'da_blunted_reward',
    molecule: 'dopamine',
    locus: 'receptor',
    headline: 'Receptors down, cue response up',
    detail:
      'Repeated large releases cause the receiving cell to shed receptors. The cue still fires hard — wanting is intact — while the reward itself reads as smaller than it used to. Wanting and liking come apart.',
  },
}

export const LOCUS_LABEL = {
  receptor: 'At the receptor',
  transporter: 'At the transporter',
  retrograde: 'Backwards across the cleft',
}
