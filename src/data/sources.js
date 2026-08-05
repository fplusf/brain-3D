// Reference layer.
//
// Rules for this file, so it stays defensible as the app grows:
//   1. Every URL is a real page that was opened and checked, not inferred.
//   2. "practice" items are one-line pointers in our own words, each attached
//      to a link. They are citations, not a substitute for listening.
//   3. Nothing here paraphrases an episode at length or reproduces a script.
//
// Anything added later that cannot meet those three rules does not belong here.

export const ATTRIBUTION = {
  label: 'Huberman Lab',
  note: 'Independent project — not affiliated with, or endorsed by, Huberman Lab. Links open the original source.',
}

// Claims made by the perturbation layer point here by id. Every entry names its
// publisher, because this layer reaches beyond one podcast into public health
// bodies and the primary literature — and a user weighing a claim about their
// own medication should be able to see at a glance who is saying it.
//
// Same three rules as above: real checked URLs, our own words, no long
// paraphrase. Claims about drugs additionally never state a dose.
export const CLAIM_SOURCES = {
  sleep_basics: {
    publisher: 'NINDS (NIH)',
    title: 'Brain Basics: Understanding Sleep',
    url: 'https://www.ninds.nih.gov/health-information/public-education/brain-basics/brain-basics-understanding-sleep',
  },
  sleep_amygdala: {
    publisher: 'Huberman Lab',
    title: 'Essentials: Master Your Sleep & Be More Alert When Awake',
    url: 'https://www.hubermanlab.com/episode/essentials-master-your-sleep-be-more-alert-when-awake',
  },
  caffeine_huberman: {
    publisher: 'Huberman Lab',
    title: 'Using Caffeine to Optimize Mental & Physical Performance',
    url: 'https://www.hubermanlab.com/episode/using-caffeine-to-optimize-mental-and-physical-performance',
  },
  alcohol_niaaa: {
    publisher: 'NIAAA (NIH)',
    title: 'Alcohol\'s Effects on the Body',
    url: 'https://www.niaaa.nih.gov/alcohols-effects-health/alcohols-effects-body',
  },
  alcohol_huberman: {
    publisher: 'Huberman Lab',
    title: 'What Alcohol Does to Your Body, Brain & Health',
    url: 'https://www.hubermanlab.com/episode/what-alcohol-does-to-your-body-brain-health',
  },
  nicotine_nida: {
    publisher: 'NIDA (NIH)',
    title: 'Cigarettes and Other Tobacco Products (DrugFacts)',
    url: 'https://nida.nih.gov/publications/drugfacts/cigarettes-other-tobacco-products',
  },
  addiction_nida: {
    publisher: 'NIDA (NIH)',
    title: 'Drugs, Brains, and Behavior: The Science of Addiction',
    url: 'https://nida.nih.gov/publications/drugs-brains-behavior-science-addiction',
  },
  cannabis_nida: {
    publisher: 'NIDA (NIH)',
    title: 'Cannabis (Marijuana) research topic',
    url: 'https://nida.nih.gov/research-topics/cannabis-marijuana',
  },
  cannabis_huberman: {
    publisher: 'Huberman Lab',
    title: 'The Effects of Cannabis on the Brain & Body',
    url: 'https://www.hubermanlab.com/episode/the-effects-of-cannabis-marijuana-on-the-brain-and-body',
  },
  adhd_nimh: {
    publisher: 'NIMH (NIH)',
    title: 'Attention-Deficit/Hyperactivity Disorder (ADHD)',
    url: 'https://www.nimh.nih.gov/health/topics/attention-deficit-hyperactivity-disorder-adhd',
  },
  adhd_huberman: {
    publisher: 'Huberman Lab',
    title: 'ADHD & How Anyone Can Improve Their Focus',
    url: 'https://www.hubermanlab.com/episode/adhd-and-how-anyone-can-improve-their-focus',
  },
  anxiety_nimh: {
    publisher: 'NIMH (NIH)',
    title: 'Anxiety Disorders',
    url: 'https://www.nimh.nih.gov/health/topics/anxiety-disorders',
  },
  depression_nimh: {
    publisher: 'NIMH (NIH)',
    title: 'Depression',
    url: 'https://www.nimh.nih.gov/health/topics/depression',
  },
  depression_huberman: {
    publisher: 'Huberman Lab',
    title: 'Understanding & Conquering Depression',
    url: 'https://www.hubermanlab.com/episode/understanding-and-conquering-depression',
  },
  serotonin_review: {
    publisher: 'Molecular Psychiatry',
    title: 'The serotonin theory of depression: a systematic umbrella review',
    url: 'https://www.nature.com/articles/s41380-022-01661-0',
  },
  dopamine_huberman: {
    publisher: 'Huberman Lab',
    title: 'Controlling Your Dopamine For Motivation, Focus & Satisfaction',
    url: 'https://www.hubermanlab.com/episode/controlling-your-dopamine-for-motivation-focus-and-satisfaction',
  },
}

export const CONFIDENCE_MEANING = {
  established: 'Well supported and not seriously disputed.',
  hypothesis: 'A leading explanation, but still an explanation — not a measurement.',
  contested: 'Actively disputed, or shown not to hold as a general account. Read this one carefully.',
}

export const JOURNEY_SOURCES = {
  circadian: {
    practice: [
      {
        text: 'Get outside within an hour or so of waking — a few minutes on a bright morning, longer when it is overcast.',
        note: 'Through a window counts for much less than it looks like it should — not because glass filters the blue light out, but because indoor illuminance is a small fraction of outdoor even in a bright room.',
      },
      {
        text: 'Treat evening light as the other half of the lever. Bright light late pushes the whole schedule later.',
      },
    ],
    links: [
      {
        title: 'Essentials: Master Your Sleep & Be More Alert When Awake',
        url: 'https://www.hubermanlab.com/episode/essentials-master-your-sleep-be-more-alert-when-awake',
      },
      {
        title: 'Light Exposure & Circadian Rhythm',
        url: 'https://www.hubermanlab.com/topics/light-exposure-and-circadian-rhythm',
        kind: 'Topic collection',
      },
    ],
  },

  caffeine: {
    practice: [
      {
        text: 'Delay the first coffee by 90–120 minutes after waking.',
        note: 'Adenosine is already at its lowest on waking, so there is little for caffeine to block — and delaying it blunts the afternoon crash.',
      },
      {
        text: 'Stop 8–10 hours before bed, ideally 10–12.',
        note: 'Half-life is 5–6 hours and the quarter-life about 12, so a late cup degrades sleep architecture even when you fall asleep fine.',
      },
    ],
    links: [
      {
        title: 'Using Caffeine to Optimize Mental & Physical Performance',
        url: 'https://www.hubermanlab.com/episode/using-caffeine-to-optimize-mental-and-physical-performance',
      },
      {
        title: 'Caffeine Science',
        url: 'https://www.hubermanlab.com/topics/caffeine-science',
        kind: 'Topic collection',
      },
    ],
  },

  stress: {
    practice: [
      {
        text: 'For stress in the moment: two inhales through the nose, the second short and on top of the first, then a long exhale through the mouth.',
        note: 'The physiological sigh. One to three is often enough; expect roughly 20–30 seconds before heart rate settles.',
      },
      {
        text: 'For baseline stress: around five minutes a day of the same cyclic breathing, rather than waiting for a bad moment.',
      },
    ],
    links: [
      {
        title: 'Tools for Managing Stress & Anxiety',
        url: 'https://www.hubermanlab.com/episode/tools-for-managing-stress-and-anxiety',
      },
      {
        title: 'Breathwork Protocols for Health, Focus & Stress',
        url: 'https://www.hubermanlab.com/newsletter/breathwork-protocols-for-health-focus-stress',
        kind: 'Newsletter',
      },
    ],
  },

  dopamine: {
    practice: [
      {
        text: 'Attach the reward to the effort rather than the finish, so the pursuit system reinforces the work itself.',
      },
      {
        text: 'Deliberate cold exposure is one of the more reliable non-drug ways to raise dopamine — and it raises it slowly rather than in a spike.',
      },
    ],
    links: [
      {
        title: 'Controlling Your Dopamine For Motivation, Focus & Satisfaction',
        url: 'https://www.hubermanlab.com/episode/controlling-your-dopamine-for-motivation-focus-and-satisfaction',
      },
      {
        title: 'Tools to Manage Dopamine and Improve Motivation & Drive',
        url: 'https://www.hubermanlab.com/newsletter/tools-to-manage-dopamine-and-improve-motivation-and-drive',
        kind: 'Newsletter',
      },
    ],
  },

  exercise: {
    practice: [
      {
        text: 'Use the window after training — alertness and blood flow stay elevated, so learning lands better afterwards than before.',
      },
    ],
    links: [
      {
        title: 'How to Use Exercise to Improve Your Brain\'s Health, Longevity & Performance',
        url: 'https://www.hubermanlab.com/episode/how-to-use-exercise-to-improve-your-brains-health-longevity-performance',
      },
      {
        title: 'Understand & Improve Memory Using Science-Based Tools',
        url: 'https://www.hubermanlab.com/episode/understand-and-improve-memory-using-science-based-tools',
      },
    ],
  },

  serotonin: {
    practice: [
      {
        text: 'Non-sleep deep rest is the low-effort option when sleep was poor — around 10–20 minutes, and it needs no skill to start.',
        note: 'Studied for attention, working memory and stress recovery rather than for mood alone.',
      },
    ],
    links: [
      {
        title: 'Mental Health Toolkit: Tools to Bolster Your Mood & Mental Health',
        url: 'https://www.hubermanlab.com/episode/mental-health-toolkit-tools-to-bolster-your-mood-mental-health',
      },
      {
        title: 'Non-Sleep Deep Rest (NSDR)',
        url: 'https://www.hubermanlab.com/nsdr',
        kind: 'Protocol',
      },
    ],
  },
}
