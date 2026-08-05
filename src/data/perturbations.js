// States, conditions and interventions — every one of them a *diff* on a healthy
// journey that already exists, never a new journey of its own.
//
// Three kinds, and the difference between them is entirely in `profile`:
//   state        transient. rises, peaks, washes out. coffee, a bad night, a drink.
//   condition    persistent. intensity is 1 and stays 1. ADHD, anxiety, depression.
//   intervention transient, and aimed at the step a condition broke.
//
// `stepEffects` target step indices in the base journey. An effect with
// `step: 'all'` is a whole-body shift and applies on every journey the
// perturbation lists. An indexed effect applies once the journey has reached
// that step, which is how the base journey's own effects already accumulate.
//
// `masking: true` marks an effect that *hides* a signal rather than changing it.
// Caffeine does not remove sleep pressure, it stops you reading it — so the app
// tracks the masked value and the true value separately, and the crash falls out
// of the gap between them closing.

export const PERTURBATIONS = [
  // ─── STATES ────────────────────────────────────────────────────────────────
  {
    id: 'underslept',
    kind: 'state',
    label: 'Slept badly',
    sublabel: 'Five hours instead of eight',
    icon: 'underslept',
    color: '#6b7db3',
    base: ['circadian', 'stress'],
    mechanismId: 'adenosine_accumulate',
    stepEffects: [
      {
        step: 'all',
        meterDeltas: { alertness: -16, focus: -15, sleepPressure: 38 },
        note: 'Adenosine that a full night would have cleared is still there when you wake, and it keeps accumulating on top.',
      },
      {
        journey: 'stress',
        step: 0,
        meterDeltas: { stress: 20, mood: -10 },
        note: 'A tired prefrontal cortex applies a weaker brake to the amygdala, so the same trigger produces a bigger response.',
        confidence: 'hypothesis',
      },
    ],
    // Starts partly present — a short night means waking already in debt — and
    // then only climbs, because nothing but sleep clears adenosine. The peak
    // sits past the end of the visible axis on purpose: across a waking day this
    // curve has no downslope, and giving it one would be the wrong lesson.
    profile: { persistent: false, initial: 0.45, onsetMin: 900, halfLifeMin: 2400 },
    claims: [
      {
        text: 'Sleep pressure tracks adenosine accumulated across waking hours, and sleep is what clears it.',
        confidence: 'established',
        sourceId: 'sleep_basics',
      },
      {
        text: 'Sleep loss increases amygdala reactivity to negative stimuli and weakens prefrontal control over it.',
        confidence: 'hypothesis',
        sourceId: 'sleep_amygdala',
      },
    ],
  },

  {
    id: 'coffee',
    kind: 'state',
    label: 'Had coffee',
    sublabel: 'One cup, 40 minutes ago',
    icon: 'coffee',
    color: '#c084fc',
    substance: true,
    base: ['caffeine', 'circadian', 'dopamine'],
    mechanismId: 'adenosine_block',
    stepEffects: [
      {
        step: 'all',
        meterDeltas: { alertness: 20, focus: 14, stress: 10 },
        note: 'Alertness rises because inhibition was removed, not because anything stimulating was added.',
      },
      {
        step: 'all',
        meterDeltas: { sleepPressure: -22 },
        masking: true,
        note: 'Sleep pressure is not reduced — it is hidden. The debt behind the block is still growing.',
      },
      {
        journey: 'caffeine',
        step: 1,
        meterDeltas: {},
        blocked: true,
        overrideMolecule: 'caffeine',
        note: 'This is the block itself: the receptor occupied, and dark.',
      },
      {
        journey: 'circadian',
        step: 4,
        meterDeltas: { sleepPressure: -10, alertness: 8 },
        masking: true,
        note: 'Caffeine still circulating at bedtime degrades sleep architecture even when you fall asleep on time.',
      },
    ],
    profile: { persistent: false, onsetMin: 45, halfLifeMin: 300 },
    claims: [
      {
        text: 'Caffeine occupies adenosine receptors without activating them, so the sleep-pressure signal cannot be read.',
        confidence: 'established',
        sourceId: 'caffeine_huberman',
      },
      {
        text: 'Half-life is roughly five to six hours, so a late cup is still substantially present at bedtime.',
        confidence: 'established',
        sourceId: 'caffeine_huberman',
      },
    ],
    advisory:
      'This shows the mechanism only. It is not a dose recommendation and says nothing about what is right for any individual.',
  },

  {
    id: 'alcohol',
    kind: 'state',
    label: 'Had a drink',
    sublabel: 'Two units, on an evening',
    icon: 'alcohol',
    color: '#d6c39a',
    substance: true,
    base: ['stress', 'circadian'],
    mechanismId: 'gabaa_potentiate',
    stepEffects: [
      {
        step: 'all',
        meterDeltas: { stress: -18, focus: -22, alertness: -12, mood: 6, sleepPressure: 14 },
        note: 'Inhibition is amplified everywhere at once. The parts that quiet down first are the ones doing the most work — judgement, restraint, memory encoding.',
      },
      {
        journey: 'stress',
        step: 5,
        meterDeltas: { stress: 14, focus: -10 },
        note: 'The shut-off step needs prefrontal and hippocampal function. Those are exactly what is suppressed, so stress rebounds above where it started as it clears.',
        confidence: 'hypothesis',
      },
      {
        journey: 'circadian',
        step: 4,
        meterDeltas: { sleepPressure: 12, mood: -8 },
        note: 'Sleep comes faster and is worse: REM in particular is suppressed in the first half of the night.',
      },
    ],
    profile: { persistent: false, onsetMin: 40, halfLifeMin: 200 },
    claims: [
      {
        text: 'Alcohol potentiates GABA-A inhibition and suppresses glutamate excitation, rather than acting at one dedicated receptor.',
        confidence: 'established',
        sourceId: 'alcohol_niaaa',
      },
      {
        text: 'The early mood lift and the later rebound in anxiety are two phases of the same exposure, not two different effects.',
        confidence: 'hypothesis',
        sourceId: 'alcohol_huberman',
      },
    ],
    advisory:
      'Mechanism only — not a safe-dose guide. No amount shown here is presented as safe or unsafe for any individual.',
  },

  {
    id: 'nicotine',
    kind: 'state',
    label: 'Nicotine',
    sublabel: 'A cigarette or a vape',
    icon: 'nicotine',
    color: '#f0a35e',
    substance: true,
    base: ['dopamine', 'caffeine'],
    mechanismId: 'nachr_agonist',
    stepEffects: [
      {
        step: 'all',
        meterDeltas: { alertness: 14, focus: 12, motivation: 10, stress: 6 },
        note: 'Unlike caffeine, this does activate the receptor. Arousal and reinforcement arrive together, which is what makes it so reinforcing.',
      },
      {
        journey: 'dopamine',
        step: 0,
        meterDeltas: { motivation: 14 },
        note: 'Nicotinic receptors sit on the dopamine neurons themselves, so the drug acts directly on the cue-response step.',
      },
    ],
    profile: { persistent: false, onsetMin: 10, halfLifeMin: 120 },
    claims: [
      {
        text: 'Nicotine activates nicotinic acetylcholine receptors on dopamine neurons, raising dopamine release directly.',
        confidence: 'established',
        sourceId: 'nicotine_nida',
      },
      {
        text: 'How fast a drug arrives, not only how much, shapes how strongly the reinforcement circuit responds to it.',
        confidence: 'hypothesis',
        sourceId: 'addiction_nida',
      },
    ],
    advisory:
      'Mechanism only. Nicotine in any delivery form carries dependence risk; nothing here is a recommendation.',
  },

  {
    id: 'cannabis',
    kind: 'state',
    label: 'Cannabis',
    sublabel: 'THC, inhaled',
    icon: 'cannabis',
    color: '#8bd17c',
    substance: true,
    base: ['dopamine', 'circadian'],
    mechanismId: 'cb1_retrograde',
    stepEffects: [
      {
        step: 'all',
        meterDeltas: { stress: -14, focus: -24, motivation: -16, mood: 6, sleepPressure: 18 },
        note: 'The brain\'s own version of this signal is brief and local. THC applies it broadly and continuously, which is the actual difference.',
      },
      {
        journey: 'dopamine',
        step: 4,
        meterDeltas: { focus: -14, motivation: -10 },
        overrideMolecule: 'thc',
        note: 'CB1 density is high on prefrontal terminals, so the top-down control step is one of the first to be turned down. This is the step to zoom into — the messenger runs backwards here.',
        confidence: 'hypothesis',
      },
      {
        journey: 'circadian',
        step: 4,
        meterDeltas: { sleepPressure: 10, mood: -6 },
        note: 'Sleep onset is easier and REM is reduced — and REM rebounds hard on stopping.',
        confidence: 'hypothesis',
      },
    ],
    profile: { persistent: false, onsetMin: 20, halfLifeMin: 180 },
    claims: [
      {
        text: 'CB1 receptors sit on the presynaptic terminal, so the signal that activates them travels backwards across the synapse.',
        confidence: 'established',
        sourceId: 'cannabis_nida',
      },
      {
        text: 'Effects on motivation and working memory vary widely between people and with age of first use.',
        confidence: 'contested',
        sourceId: 'cannabis_huberman',
      },
    ],
    advisory:
      'Mechanism only — not a dose guide, and not a claim about legality, safety or benefit for any individual.',
  },

  // ─── CONDITIONS ────────────────────────────────────────────────────────────
  {
    id: 'adhd',
    kind: 'condition',
    label: 'ADHD',
    sublabel: 'Persistent · attention and drive',
    icon: 'adhd',
    color: '#c77b3b',
    base: ['dopamine'],
    mechanismId: 'da_reuptake_fast',
    stepEffects: [
      {
        step: 2,
        meterDeltas: { focus: -30, motivation: -18 },
        note: 'Release is normal; clearance is too fast. The prefrontal cortex never sees a signal strong enough to hold a goal in place.',
        confidence: 'hypothesis',
      },
      {
        step: 4,
        meterDeltas: { motivation: -12, focus: -10 },
        note: 'The top-down step is the one that suffers most: interest is not the problem, sustaining it against competition is.',
        confidence: 'hypothesis',
      },
    ],
    profile: { persistent: true },
    claims: [
      {
        text: 'ADHD involves weaker prefrontal catecholamine signalling, with dopamine and noradrenaline both implicated.',
        confidence: 'hypothesis',
        sourceId: 'adhd_nimh',
      },
      {
        text: 'It is better described as inconsistent regulation of attention than as an absence of it.',
        confidence: 'hypothesis',
        sourceId: 'adhd_huberman',
      },
    ],
  },

  {
    id: 'anxiety',
    kind: 'condition',
    label: 'Anxiety disorder',
    sublabel: 'Persistent · threat response',
    icon: 'anxiety',
    color: '#e0709a',
    base: ['stress'],
    mechanismId: 'gabaa_deficit',
    stepEffects: [
      {
        step: 0,
        meterDeltas: { stress: 22, mood: -8, alertness: 10 },
        note: 'The detection step is not broken — it is set to fire on weaker evidence, and to a wider range of things.',
      },
      {
        step: 5,
        meterDeltas: { stress: 18, focus: -12 },
        note: 'The real difference is here, at the shut-off. The response starts normally and then does not end.',
        confidence: 'hypothesis',
      },
    ],
    profile: { persistent: true },
    claims: [
      {
        text: 'Anxiety disorders involve an over-active threat response together with impaired extinction of it.',
        confidence: 'hypothesis',
        sourceId: 'anxiety_nimh',
      },
      {
        text: 'The balance between prefrontal inhibition and amygdala drive is a leading account, not a settled one.',
        confidence: 'contested',
        sourceId: 'anxiety_nimh',
      },
    ],
  },

  {
    id: 'depression',
    kind: 'condition',
    label: 'Depression',
    sublabel: 'Persistent · mood and drive',
    icon: 'depression',
    color: '#7c8fb5',
    base: ['serotonin'],
    mechanismId: 'sert_signalling_low',
    stepEffects: [
      {
        step: 3,
        meterDeltas: { mood: -22, motivation: -24, focus: -14 },
        note: 'The loss of drive is as central as the loss of mood, and in the accumbens the two are separable systems.',
        confidence: 'hypothesis',
      },
      {
        step: 4,
        meterDeltas: { stress: 14, mood: -8 },
        note: 'Threat sensitivity rises alongside low mood rather than after it — one reason anxiety and depression co-occur so often.',
        confidence: 'hypothesis',
      },
    ],
    profile: { persistent: true },
    claims: [
      {
        text: 'Depression is a diagnosis made on symptoms and course, not on any measurable chemical level.',
        confidence: 'established',
        sourceId: 'depression_nimh',
      },
      {
        text: 'Motivational anhedonia involves reduced dopaminergic drive in the accumbens as well as changed mood.',
        confidence: 'hypothesis',
        sourceId: 'depression_huberman',
      },
      {
        text: 'That depression is caused by a serotonin deficiency is not supported as a general explanation, though serotonergic drugs still help many people.',
        confidence: 'contested',
        sourceId: 'serotonin_review',
      },
    ],
  },

  {
    id: 'addiction',
    kind: 'condition',
    label: 'Addiction',
    sublabel: 'Persistent · any repeated reward',
    icon: 'addiction',
    color: '#b0567a',
    base: ['dopamine'],
    mechanismId: 'da_blunted_reward',
    stepEffects: [
      {
        step: 0,
        meterDeltas: { motivation: 20, stress: 10 },
        note: 'The cue response grows rather than shrinks. Wanting gets stronger while the thing itself gets less rewarding.',
      },
      {
        step: 1,
        meterDeltas: { mood: -16, motivation: -6 },
        note: 'Receptors are shed in response to repeated large releases, so the same reward reads smaller — and baseline reads flat.',
        confidence: 'hypothesis',
      },
      {
        step: 4,
        meterDeltas: { motivation: -14, focus: -12 },
        note: 'The step that could interrupt the loop is the one degraded by it. This is why "just decide to stop" describes the broken part.',
        confidence: 'hypothesis',
      },
    ],
    profile: { persistent: true },
    claims: [
      {
        text: 'Repeated strong reward signalling drives receptor downregulation, so pursuit intensifies while satisfaction falls.',
        confidence: 'hypothesis',
        sourceId: 'addiction_nida',
      },
      {
        text: 'Wanting and liking are separable systems, which is why a behaviour can be compulsive and unenjoyable at once.',
        confidence: 'established',
        sourceId: 'dopamine_huberman',
      },
    ],
    advisory:
      'A model of a mechanism, not an assessment of anyone. Nothing here diagnoses a person or measures a behaviour.',
  },

  // ─── INTERVENTIONS ─────────────────────────────────────────────────────────
  {
    id: 'methylphenidate',
    kind: 'intervention',
    label: 'Methylphenidate',
    sublabel: 'Stimulant · acts in hours',
    icon: 'stimulant',
    color: '#3ba58a',
    base: ['dopamine'],
    treats: 'adhd',
    mechanismId: 'da_reuptake_block',
    stepEffects: [
      {
        step: 2,
        meterDeltas: { focus: 26, motivation: 16 },
        blocked: true,
        overrideMolecule: 'stimulant',
        note: 'It acts at the exact step the condition weakened — blocking clearance so released transmitter lingers long enough to be read.',
      },
    ],
    profile: { persistent: false, onsetMin: 60, halfLifeMin: 210 },
    claims: [
      {
        text: 'Stimulants block the dopamine and noradrenaline transporters, raising transmitter levels in the synaptic cleft.',
        confidence: 'established',
        sourceId: 'adhd_nimh',
      },
      {
        text: 'Effect is largely acute: it tracks the drug, and the underlying condition is unchanged when it clears.',
        confidence: 'established',
        sourceId: 'adhd_nimh',
      },
    ],
    advisory:
      'Shows a mechanism only — not a statement about dose, safety, or whether medication is right for anyone. Prescribing decisions belong with a clinician.',
  },

  {
    id: 'ssri',
    kind: 'intervention',
    label: 'SSRI',
    sublabel: 'Acts in hours · felt over weeks',
    icon: 'ssri',
    color: '#5eead4',
    base: ['serotonin'],
    treats: 'depression',
    mechanismId: 'sert_block',
    stepEffects: [
      {
        step: 3,
        meterDeltas: { mood: 2 },
        blocked: true,
        overrideMolecule: 'ssri',
        note: 'The block is in place within hours of the first dose. Almost nothing about how the person feels has changed yet — and that gap is the point.',
      },
    ],
    profile: {
      persistent: false,
      onsetMin: 120,
      halfLifeMin: 1440,
      adaptive: {
        onsetDays: 14,
        fullEffectDays: 42,
        meterDeltas: { mood: 22, motivation: 16, stress: -12 },
        note: 'The slow track is receptor adaptation and circuit-level change, not the reuptake block. This is the part that takes weeks.',
      },
    },
    claims: [
      {
        text: 'SSRIs block the serotonin transporter within hours of the first dose.',
        confidence: 'established',
        sourceId: 'depression_nimh',
      },
      {
        text: 'Symptom improvement typically takes two to six weeks, which the acute block alone does not explain.',
        confidence: 'established',
        sourceId: 'depression_nimh',
      },
      {
        text: 'Why the delay exists — receptor downregulation, neuroplasticity, something else — is not settled.',
        confidence: 'hypothesis',
        sourceId: 'serotonin_review',
      },
      {
        text: 'They do not work by correcting a serotonin deficiency; that framing is not supported as a general explanation.',
        confidence: 'contested',
        sourceId: 'serotonin_review',
      },
    ],
    advisory:
      'Mechanism only. Not medical advice, not a dose guide, and not a reason to start or stop anything. Stopping antidepressants abruptly can be harmful — that is a conversation for a clinician.',
  },

  {
    id: 'benzo',
    kind: 'intervention',
    label: 'Benzodiazepine',
    sublabel: 'Fast · tolerance builds',
    icon: 'benzo',
    color: '#c3b0ff',
    base: ['stress'],
    treats: 'anxiety',
    mechanismId: 'gabaa_potentiate',
    stepEffects: [
      {
        step: 0,
        meterDeltas: { stress: -26, alertness: -10, focus: -12 },
        potentiated: true,
        overrideMolecule: 'benzo',
        note: 'It cannot fire the receptor itself — it makes the channel open more often for the GABA that is already arriving. A modulator, not a switch.',
      },
    ],
    profile: { persistent: false, onsetMin: 30, halfLifeMin: 480 },
    claims: [
      {
        text: 'Benzodiazepines are positive allosteric modulators of the GABA-A receptor: they amplify existing inhibition rather than creating it.',
        confidence: 'established',
        sourceId: 'anxiety_nimh',
      },
      {
        text: 'The same amplification that reduces threat response also reduces alertness and memory encoding — they are not separable effects.',
        confidence: 'established',
        sourceId: 'anxiety_nimh',
      },
    ],
    advisory:
      'Mechanism only. Tolerance and dependence develop with regular use, and withdrawal can be dangerous. Nothing here is a recommendation.',
  },
]

export const PERTURBATION_BY_ID = Object.fromEntries(PERTURBATIONS.map((p) => [p.id, p]))

// Left-panel grouping. The separation is the teaching: a bad night and a coffee
// are things that happened today; ADHD is not.
export const GROUPS = [
  {
    kind: 'state',
    label: 'Today',
    hint: 'Transient — rises, peaks and washes out',
  },
  {
    kind: 'condition',
    label: 'Persistent conditions',
    hint: 'A step that stays changed. No time curve.',
  },
  {
    kind: 'intervention',
    label: 'Interventions',
    hint: 'A molecule acting at the step a condition broke',
  },
]

// One-tap stacks. The crash is not animated anywhere — it is these two
// perturbations plus a time scrub, and the curves do the rest.
export const PRESETS = [
  {
    id: 'crash',
    label: 'Underslept + coffee',
    caption: 'Watch alertness climb, hold, then fall below where it started',
    stack: ['underslept', 'coffee'],
    journeyId: 'caffeine',
    timeMode: true,
  },
  {
    id: 'treated_adhd',
    label: 'ADHD + methylphenidate',
    caption: 'An intervention acting at exactly the step that was weakened',
    stack: ['adhd', 'methylphenidate'],
    journeyId: 'dopamine',
    timeMode: true,
  },
  {
    id: 'weeks',
    label: 'Depression + SSRI',
    caption: 'Blocked in hours, felt in weeks — switch the axis to see it',
    stack: ['depression', 'ssri'],
    journeyId: 'serotonin',
    timeMode: true,
    track: 'weeks',
  },
]

// Entry-screen chips. Deliberately plain language, and deliberately not a
// questionnaire — picking one models what that thing does, nothing about you.
export const ENTRY_CHIPS = [
  { id: 'underslept', label: 'Slept badly' },
  { id: 'coffee', label: 'Had coffee' },
  { id: 'alcohol', label: 'Had a drink' },
  { id: 'nicotine', label: 'Nicotine' },
]
