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

export const JOURNEY_SOURCES = {
  circadian: {
    practice: [
      {
        text: 'Get outside within an hour or so of waking — a few minutes on a bright morning, longer when it is overcast.',
        note: 'Through a window does not count: glass removes much of what the clock is reading.',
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
