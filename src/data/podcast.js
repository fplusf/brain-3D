// Companion mappings only.
//
// Deliberate constraint: nothing in this file summarises, paraphrases or
// reproduces episode content. Each entry records (a) publicly listed episode
// metadata, (b) a link to the real episode so people go and listen, and
// (c) our own visualisation of the underlying science, which is public
// knowledge rather than anyone's intellectual property.
//
// "watchFor" is written as a viewing aid for our own diagrams — it points at
// what to look at here while a topic comes up there. It is not a summary.

export const SHOW = {
  name: 'Huberman Lab',
  host: 'Andrew Huberman',
  site: 'https://www.hubermanlab.com',
  disclaimer:
    'Unofficial and unaffiliated. Neuroflow is an independent visual companion — we do not reproduce episode content. Episode titles and links are provided so you can listen to the original.',
}

export const EPISODES = [
  {
    id: 'sleep-essentials',
    title: 'Essentials: Master Your Sleep & Be More Alert When Awake',
    url: 'https://www.hubermanlab.com/episode/essentials-master-your-sleep-be-more-alert-when-awake',
    topics: ['Sleep', 'Circadian rhythm', 'Light'],
    accent: '#ffd95e',
    why: 'The best entry point if sleep is the reason you are here. Everything downstream — mood, focus, stress tolerance — sits on top of this.',
    journeys: ['circadian'],
    lessons: ['body-clock'],
    watchFor: [
      'When light timing comes up, run the Sunlight → Sleep pathway and watch where the signal enters.',
      'Open the suprachiasmatic nucleus to see why it, and not your bedtime, sets the schedule.',
      'Note the 14-hour gap between the light step and the melatonin step.',
    ],
  },
  {
    id: 'dopamine-control',
    title: 'Controlling Your Dopamine For Motivation, Focus & Satisfaction',
    url: 'https://www.hubermanlab.com/episode/controlling-your-dopamine-for-motivation-focus-and-satisfaction',
    topics: ['Motivation', 'Focus', 'Reward'],
    accent: '#ffa63d',
    why: 'The wanting-versus-liking distinction is the single most useful idea for understanding your own behaviour. Seeing it move helps it stick.',
    journeys: ['dopamine'],
    lessons: ['volume-knobs', 'wanting-vs-liking', 'focus-is-expensive'],
    watchFor: [
      'Run Cue → Motivation and watch the signal fire at the cue, before any reward exists.',
      'Open the nucleus accumbens for why pursuit and enjoyment are separable.',
      'Step 5 shows the prefrontal brake — the part that fails when you are tired.',
    ],
  },
  {
    id: 'stress-tools',
    title: 'Tools for Managing Stress & Anxiety',
    url: 'https://www.hubermanlab.com/episode/tools-for-managing-stress-and-anxiety',
    topics: ['Stress', 'Anxiety', 'HPA axis'],
    accent: '#ff6b6b',
    why: 'Stress advice makes far more sense once you can see that it is a loop with a brake, rather than a feeling to push through.',
    journeys: ['stress'],
    lessons: ['how-parts-talk', 'threat-system'],
    watchFor: [
      'Run Threat → Cortisol and note where an electrical signal becomes a hormonal one.',
      'The final step is the negative feedback brake — the thing chronic stress damages.',
      'Open the hippocampus to see why stress and forgetfulness travel together.',
    ],
  },
  {
    id: 'exercise-brain',
    title: 'How to Use Exercise to Improve Your Brain\'s Health, Longevity & Performance',
    url: 'https://www.hubermanlab.com/episode/how-to-use-exercise-to-improve-your-brains-health-longevity-performance',
    topics: ['Exercise', 'Memory', 'Neuroplasticity'],
    accent: '#38d9e8',
    why: 'The claim that exercise changes your brain sounds like motivational filler until you follow the actual chain of signals from muscle to hippocampus.',
    journeys: ['exercise'],
    lessons: ['what-moves-mood'],
    watchFor: [
      'Run Movement → Memory and follow the signal out of skeletal muscle.',
      'Step 3 is where growth factors reach the hippocampus.',
      'The last step is the one people miss: the stress baseline itself moves.',
    ],
  },
  {
    id: 'mental-health-toolkit',
    title: 'Mental Health Toolkit: Tools to Bolster Your Mood & Mental Health',
    url: 'https://www.hubermanlab.com/episode/mental-health-toolkit-tools-to-bolster-your-mood-mental-health',
    topics: ['Mood', 'Mental health', 'Behaviour'],
    accent: '#4ade80',
    why: 'Pairs well with the food and movement pathways, which are the two levers with the least hand-waving behind them.',
    journeys: ['serotonin', 'exercise'],
    lessons: ['what-moves-mood', 'volume-knobs'],
    watchFor: [
      'Run Food → Mood to see where diet actually enters the system — as raw material, not as a feeling.',
      'Note that gut serotonin never reaches the brain; only the precursor crosses.',
      'Compare against Movement → Memory for two different routes to the same outcome.',
    ],
  },
  {
    id: 'brain-chemistry',
    title: 'Optimize & Control Your Brain Chemistry to Improve Health & Performance',
    url: 'https://www.hubermanlab.com/episode/optimize-and-control-your-brain-chemistry-to-improve-health-and-performance',
    topics: ['Neuromodulators', 'Alertness', 'Caffeine'],
    accent: '#c084fc',
    why: 'Good companion for the volume-knob model — these molecules set how the whole system behaves rather than carrying messages themselves.',
    journeys: ['caffeine'],
    lessons: ['volume-knobs', 'sleep-pressure'],
    watchFor: [
      'Run Caffeine → Alertness and note that nothing is added — a brake is removed.',
      'The final step is the crash and the receptor upregulation behind tolerance.',
      'Open the locus coeruleus for the arousal sweet spot.',
    ],
  },
  {
    id: 'caffeine-topic',
    title: 'Caffeine Science (topic collection)',
    url: 'https://www.hubermanlab.com/topics/caffeine-science',
    topics: ['Caffeine', 'Alertness'],
    accent: '#c084fc',
    kind: 'collection',
    why: 'A gathered set of caffeine material rather than a single episode — useful alongside the sleep pressure lesson.',
    journeys: ['caffeine'],
    lessons: ['sleep-pressure'],
    watchFor: [
      'Run Caffeine → Alertness alongside it and watch the adenosine debt accumulate off-screen.',
    ],
  },
]

export function findEpisode(id) {
  return EPISODES.find((e) => e.id === id)
}
