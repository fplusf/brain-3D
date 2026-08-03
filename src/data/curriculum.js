// Plain-language curriculum. Rule for this file: lead with lived experience,
// name the structure second, and only reach for a molecule when it earns its place.

export const COURSES = [
  {
    id: 'foundations',
    title: 'Your Brain in Plain English',
    subtitle: 'The starting point — what the parts actually do',
    level: 'Start here',
    accent: '#7fd7ff',
    lessons: [
      {
        id: 'jobs-not-names',
        title: 'Jobs, not names',
        minutes: 6,
        summary: 'Forget the Latin. Every region is a department with a job description.',
        sections: [
          {
            type: 'reality',
            body: 'You walk into a room and forget why. You flinch at a shadow before you know what it is. You put off the thing you genuinely want to do. Three different departments, three different failures.',
          },
          {
            type: 'text',
            title: 'The brain is a org chart, not a blob',
            body: 'Anatomy books teach the brain as a map of names. That is backwards for learning. What actually sticks is knowing what each region is *for* — because then its failures make sense. The hippocampus is the filing clerk. The amygdala is the smoke alarm. The prefrontal cortex is the manager who plans, decides and says no.',
          },
          {
            type: 'text',
            title: 'Everything is a trade-off',
            body: 'None of these departments is optional and none is "better". The smoke alarm that saves your life in traffic is the same one that ruins your week over an unanswered message. The manager who keeps you on task is expensive to run, so it goes offline first when you are tired. Almost every quirk of being human is one of these trade-offs showing through.',
          },
          {
            type: 'structure',
            nodeId: 'amygdala',
            caption: 'Open the smoke alarm and see what feeds into it.',
          },
          {
            type: 'structure',
            nodeId: 'prefrontalCortex',
            caption: 'And the manager that is supposed to keep it in check.',
          },
          {
            type: 'takeaway',
            items: [
              'Learn what a region does before you learn what it is called.',
              'Most "flaws" are a useful system running in the wrong context.',
              'The prefrontal cortex is the first thing to fail under fatigue — plan around that, not against it.',
            ],
          },
        ],
        quiz: [
          {
            q: 'You snap at someone after a bad night of sleep. What most likely changed?',
            options: [
              'The amygdala got stronger',
              'The prefrontal cortex got weaker',
              'Memory was damaged',
            ],
            answer: 1,
            why: 'The threat response did not grow — the brake on it weakened. Sleep loss degrades prefrontal control first, so ordinary reactivity goes unchecked.',
          },
        ],
        episodes: [],
      },
      {
        id: 'how-parts-talk',
        title: 'How one part talks to another',
        minutes: 7,
        summary: 'Two speeds of message: the fast wire and the slow broadcast.',
        sections: [
          {
            type: 'reality',
            body: 'You slam the brakes before you consciously see the cyclist. Your hands are still shaking two minutes later. Those are two different messaging systems, running at wildly different speeds.',
          },
          {
            type: 'text',
            title: 'Fast: the wire',
            body: 'Neurons send electrical signals down a fibre to a specific target. This is point-to-point and it is quick — milliseconds. Think of it as a direct phone call. It is how you pull your hand off a hot pan before you feel the heat.',
          },
          {
            type: 'text',
            title: 'Slow: the broadcast',
            body: 'The other system releases a chemical into the blood, where it reaches everything at once over seconds to hours. No specific address — it is a company-wide announcement. That is why an emotional shock has physical effects long after the moment has passed.',
          },
          {
            type: 'text',
            title: 'The handoff is where it gets interesting',
            body: 'The two systems meet at the hypothalamus, which takes electrical signals in and sends chemical orders out. This single junction is why a *thought* — a memory, a worry, an imagined conversation — can raise your heart rate for an hour. There is no firewall between thinking and physiology.',
          },
          {
            type: 'journey',
            journeyId: 'stress',
            caption: 'Watch a thought become a hormone, one step at a time.',
          },
          {
            type: 'takeaway',
            items: [
              'Fast wire = precise, brief, targeted.',
              'Slow broadcast = diffuse, lasting, whole-body.',
              'The hypothalamus is the converter between them — and the reason worry has a pulse.',
            ],
          },
        ],
        quiz: [
          {
            q: 'Why does a stressful email still affect you an hour later?',
            options: [
              'The electrical signal keeps repeating',
              'A hormone was released into the blood and clears slowly',
              'The memory is being replayed',
            ],
            answer: 1,
            why: 'Electrical signals are over in milliseconds. The lingering part is chemical — released into circulation and cleared over a much longer timescale.',
          },
        ],
        episodes: ['stress-tools'],
      },
      {
        id: 'volume-knobs',
        title: 'Chemicals are volume knobs',
        minutes: 6,
        summary: 'Not "the happiness chemical". Settings that change how the whole system behaves.',
        sections: [
          {
            type: 'reality',
            body: 'You have read that dopamine is pleasure and serotonin is happiness. Both are wrong, and the wrongness is the reason most popular brain advice does not work.',
          },
          {
            type: 'text',
            title: 'They set behaviour, not feeling',
            body: 'These molecules mostly do not carry a message. They adjust how strongly everything else responds — like a volume knob rather than a song. The same circuit, at a different setting, produces patience instead of impulsiveness.',
          },
          {
            type: 'text',
            title: 'The two that get misdescribed most',
            body: 'Dopamine is about *pursuit*, not pleasure — it makes you chase, which is why you can compulsively continue something you have stopped enjoying. Serotonin is closer to *patience* — the willingness to wait, tolerate and stay steady. Low serotonin looks less like sadness and more like a short fuse.',
          },
          {
            type: 'text',
            title: 'Balance beats maximising',
            body: 'There is no setting where more is always better. Too little arousal and you are foggy; too much and you are anxious and scattered. Good cognition sits on a narrow ridge, not at an extreme — which is why "boost your dopamine" is not actually a coherent goal.',
          },
          {
            type: 'journey',
            journeyId: 'dopamine',
            caption: 'See the pursuit signal fire for the cue, not the reward.',
          },
          {
            type: 'takeaway',
            items: [
              'Dopamine = wanting. Not liking. The two are separable systems.',
              'Serotonin = patience and tolerance more than happiness.',
              'Every one of these has an optimum in the middle, not at the top.',
            ],
          },
        ],
        quiz: [
          {
            q: 'You keep scrolling a feed you are not enjoying. What is that?',
            options: [
              'Wanting running without liking',
              'Too much serotonin',
              'A memory problem',
            ],
            answer: 0,
            why: 'Pursuit and enjoyment are different systems. Unpredictable rewards keep the wanting system firing long after the liking has stopped.',
          },
        ],
        episodes: ['dopamine-control'],
      },
    ],
  },

  {
    id: 'daily',
    title: 'The Daily Brain',
    subtitle: 'Sleep, energy and focus — the machinery behind an ordinary day',
    level: 'Core',
    accent: '#ffd95e',
    lessons: [
      {
        id: 'body-clock',
        title: 'Light runs your clock',
        minutes: 7,
        summary: 'Why the time you see daylight matters more than the time you go to bed.',
        sections: [
          {
            type: 'reality',
            body: 'You go to bed at a sensible hour and lie there fully awake. Nothing about the evening was wrong. The problem was set that morning.',
          },
          {
            type: 'text',
            title: 'You have a clock, and it runs slow',
            body: 'A cluster of cells above the roof of your mouth keeps a rhythm of roughly 24.2 hours. Left alone it drifts later every day. Morning light is the correction that pulls it back. Skip the correction and you drift — which is most of what "being a night owl" actually is.',
          },
          {
            type: 'text',
            title: 'Indoor light barely counts',
            body: 'Outdoors on an overcast morning is around 10,000 lux. A well-lit room is 300. Your clock is calibrated for the sky, so it reads indoor lighting as roughly "still night". This one number explains why the advice is to get *outside*, not to sit near a window.',
          },
          {
            type: 'text',
            title: 'Sleepiness is scheduled, not summoned',
            body: 'The signal that makes you sleepy is released about 14 hours after your clock registers morning. So the useful lever is not the hour you get into bed — it is the hour you got light. Evening light works the other way, actively suppressing that release.',
          },
          {
            type: 'journey',
            journeyId: 'circadian',
            caption: 'Follow the photons from the sky to tonight\'s sleepiness.',
          },
          {
            type: 'takeaway',
            items: [
              'Morning light sets tonight\'s sleep, not tonight\'s routine.',
              'Get outside — indoor light is roughly 30× too dim to count.',
              'Bright light late at night pushes the whole schedule later.',
            ],
          },
        ],
        quiz: [
          {
            q: 'Which change most reliably helps you fall asleep earlier?',
            options: [
              'Going to bed 30 minutes earlier',
              'Getting outside light shortly after waking',
              'A darker bedroom',
            ],
            answer: 1,
            why: 'The sleep signal is timed from when your clock registered morning. Move that earlier and the whole schedule follows; going to bed earlier without it just means lying awake.',
          },
        ],
        episodes: ['sleep-essentials'],
      },
      {
        id: 'sleep-pressure',
        title: 'Tiredness is a substance',
        minutes: 6,
        summary: 'And caffeine does not remove it — it hides it.',
        sections: [
          {
            type: 'reality',
            body: 'The 4pm coffee works. The 8pm crash is worse than the tiredness you were avoiding. Both of those are the same molecule.',
          },
          {
            type: 'text',
            title: 'Pressure builds all day',
            body: 'Every hour you are awake, your brain burns energy and leaves a by-product behind. As it accumulates it damps activity down, and you experience that as sleepiness. It is not a mood or a lack of discipline — it is a quantity, and it only goes down during sleep.',
          },
          {
            type: 'text',
            title: 'Caffeine is an impostor',
            body: 'Caffeine happens to be shaped like that by-product, so it slots into the same docking points without switching them on. The pressure is still being produced and still accumulating. You simply cannot hear it. Nothing was added — a signal was muted.',
          },
          {
            type: 'text',
            title: 'The bill, and then tolerance',
            body: 'When the caffeine clears, everything that piled up in the meantime lands at once. That is the crash. And because the brain compensates by adding more docking points, tomorrow the same dose does less — which is tolerance, arriving on schedule.',
          },
          {
            type: 'journey',
            journeyId: 'caffeine',
            caption: 'Watch the brake get removed, then watch the debt land.',
          },
          {
            type: 'takeaway',
            items: [
              'Sleepiness is an accumulating substance, cleared only by sleep.',
              'Caffeine mutes the signal — it does not create energy.',
              'Its half-life is around 5 hours, so an afternoon cup is still working at bedtime.',
            ],
          },
        ],
        quiz: [
          {
            q: 'Why does the same amount of coffee stop working over time?',
            options: [
              'Your body absorbs it more slowly',
              'The brain adds more receptors to compensate',
              'You produce less of the tiredness signal',
            ],
            answer: 1,
            why: 'Blocking the receptors chronically prompts the brain to build more of them, so the same dose blocks a smaller fraction. That is tolerance.',
          },
        ],
        episodes: ['brain-chemistry', 'caffeine-topic'],
      },
      {
        id: 'focus-is-expensive',
        title: 'Focus is expensive',
        minutes: 6,
        summary: 'Attention is a limited budget, and you spend it whether you mean to or not.',
        sections: [
          {
            type: 'reality',
            body: 'You can focus hard for a stretch, then not at all. Willpower at 11pm is a different substance from willpower at 11am — and that is literal, not poetic.',
          },
          {
            type: 'text',
            title: 'There is an arousal sweet spot',
            body: 'A small structure in the brainstem sets your overall alertness for the whole cortex. Too low and you are drowsy and vague. Too high and you are anxious and jumpy — technically alert, functionally useless. Focus lives on a narrow ridge between the two, which is why the fourth coffee makes things worse rather than better.',
          },
          {
            type: 'text',
            title: 'Suppression costs more than you think',
            body: 'Staying on task is not just holding the task — it is actively suppressing everything else. That suppression is the expensive part, it runs on the prefrontal cortex, and it depletes. This is why removing a distraction beats resisting it: you are not being weak, you are declining to pay.',
          },
          {
            type: 'structure',
            nodeId: 'locusCoeruleus',
            caption: 'The 50,000 neurons that set the volume for your entire cortex.',
          },
          {
            type: 'takeaway',
            items: [
              'Focus fails from too much arousal as often as too little.',
              'Resisting a distraction spends the same budget as doing the work.',
              'Design the environment first; spend willpower only on what is left.',
            ],
          },
        ],
        quiz: [
          {
            q: 'You are jittery and cannot concentrate after too much coffee. Why?',
            options: [
              'Arousal overshot the optimum',
              'Your prefrontal cortex is asleep',
              'Sleep pressure is too high',
            ],
            answer: 0,
            why: 'The relationship is an inverted U. Past the peak, more arousal degrades prefrontal performance instead of improving it.',
          },
        ],
        episodes: ['dopamine-control'],
      },
    ],
  },

  {
    id: 'feeling',
    title: 'Stress, Mood & Motivation',
    subtitle: 'Why you feel the way you do — and what actually moves it',
    level: 'Core',
    accent: '#ff6b6b',
    lessons: [
      {
        id: 'threat-system',
        title: 'The smoke alarm',
        minutes: 7,
        summary: 'Built for a predator you escape in seconds. Applied to a six-week deadline.',
        sections: [
          {
            type: 'reality',
            body: 'A message arrives. You have not read it yet, only seen who it is from, and your chest is already tight. Nothing has happened. Your body has already responded.',
          },
          {
            type: 'text',
            title: 'It fires before you understand',
            body: 'The threat detector gets a fast, rough version of what you are sensing before the thinking parts have identified it. Speed beats accuracy — a false alarm costs almost nothing, a missed alarm could cost everything. So you flinch at the stick before you know it is not a snake.',
          },
          {
            type: 'text',
            title: 'It cannot tell real from imagined',
            body: 'This is the crucial part. The system evolved for physical danger, but it responds identically to an anticipated social one. A hostile email and a predator recruit the same machinery. This is not a malfunction — it is a system with no way to distinguish the two.',
          },
          {
            type: 'text',
            title: 'The response is superb, and then it is not',
            body: 'Energy mobilised, immune function paused, digestion deprioritised, memory for the threat sharpened. Every part of that is excellent for thirty seconds. Across thirty days the same response quietly dismantles you — and it degrades the very structure that is meant to switch it off.',
          },
          {
            type: 'journey',
            journeyId: 'stress',
            caption: 'Trace the whole cascade, including the brake that fails.',
          },
          {
            type: 'takeaway',
            items: [
              'The alarm fires before the thinking, by design.',
              'Imagined threats produce a real, full-body response.',
              'Chronic stress weakens its own off switch — that loop is burnout.',
            ],
          },
        ],
        quiz: [
          {
            q: 'Why does long-term stress become self-sustaining?',
            options: [
              'The alarm gets permanently louder',
              'The structure that shuts the response down gets damaged by it',
              'You run out of stress hormones',
            ],
            answer: 1,
            why: 'The hippocampus normally senses high cortisol and shuts the axis down. Sustained cortisol impairs it, so the brake weakens and the response sustains itself.',
          },
        ],
        episodes: ['stress-tools'],
      },
      {
        id: 'wanting-vs-liking',
        title: 'Wanting is not liking',
        minutes: 6,
        summary: 'The single most useful distinction in understanding your own behaviour.',
        sections: [
          {
            type: 'reality',
            body: 'You wanted it, you got it, and the satisfaction lasted about four seconds. Then you wanted the next one. Nothing is broken — this is the system working exactly as designed.',
          },
          {
            type: 'text',
            title: 'The signal is prediction, not reward',
            body: 'The pursuit system fires when something is *better than expected*. Once an outcome becomes reliable, the response shifts backwards onto the cue that predicts it, and the reward itself goes quiet. Anticipation genuinely is stronger than arrival.',
          },
          {
            type: 'text',
            title: 'Unpredictable is the strongest setting',
            body: 'A reward you get every time produces a smaller response than one you get sometimes. Every slot machine and every infinite feed is built on that one fact. You are not weak-willed; you are correctly responding to a schedule designed to exploit this.',
          },
          {
            type: 'text',
            title: 'Why this matters practically',
            body: 'If wanting and liking are separate, then "I will stop when I stop enjoying it" is not a plan — you can dislike something and still pursue it. The lever that works is the cue, not the willpower: remove the trigger and the pursuit never starts.',
          },
          {
            type: 'journey',
            journeyId: 'dopamine',
            caption: 'Watch the signal move from the reward onto the cue.',
          },
          {
            type: 'takeaway',
            items: [
              'Pursuit fires for the prediction, not the payoff.',
              'Intermittent rewards produce the strongest pull.',
              'Change the cue, not the willpower.',
            ],
          },
        ],
        quiz: [
          {
            q: 'Which produces the strongest pursuit response?',
            options: [
              'A large reward every time',
              'A reward that arrives unpredictably',
              'A small reward every time',
            ],
            answer: 1,
            why: 'Unpredictability maximises prediction error, which is what the system actually responds to. Reliability makes the response fade.',
          },
        ],
        episodes: ['dopamine-control'],
      },
      {
        id: 'what-moves-mood',
        title: 'What actually moves mood',
        minutes: 7,
        summary: 'Three levers with real evidence behind them, and why they work.',
        sections: [
          {
            type: 'reality',
            body: '"Go for a walk" sounds like a brush-off. It is also, mechanically, one of the few things that changes the physical structure of your brain.',
          },
          {
            type: 'text',
            title: 'Movement is a chemical message',
            body: 'Working muscle is not just meat — it secretes signals into the blood that reach the brain and trigger growth factors. Exercise is one of very few interventions shown to measurably increase human hippocampal volume. It is not a metaphor for feeling better.',
          },
          {
            type: 'text',
            title: 'Food supplies the raw material',
            body: 'You cannot manufacture the building block your patience system runs on — it has to be eaten. That is the honest version of the "food affects mood" claim: not that a meal makes you happy, but that a chronic shortage of raw material has downstream consequences.',
          },
          {
            type: 'text',
            title: 'Light, again',
            body: 'The same daylight that sets your clock also feeds the system indirectly, because tonight\'s sleep signal is built out of the daytime one. Sleep, mood and light are not three separate problems. They are one loop, entered at different points.',
          },
          {
            type: 'journey',
            journeyId: 'exercise',
            caption: 'From muscle contraction to a changed stress baseline.',
          },
          {
            type: 'journey',
            journeyId: 'serotonin',
            caption: 'And the supply chain from a plate to patience.',
          },
          {
            type: 'takeaway',
            items: [
              'Exercise raises growth factors and lowers the stress setpoint — a structural change, not a mood boost.',
              'Diet supplies raw material; it does not directly deliver a feeling.',
              'Light, sleep and mood are one loop. Fix the easiest entry point.',
            ],
          },
        ],
        quiz: [
          {
            q: 'Why is exercise recommended for low mood?',
            options: [
              'It distracts you from it',
              'It raises growth factors and lowers the stress setpoint',
              'It uses up stress hormones',
            ],
            answer: 1,
            why: 'Muscle-derived signals raise BDNF in the hippocampus. A stronger hippocampus applies stronger feedback to the stress axis, lowering the baseline rather than just the moment.',
          },
        ],
        episodes: ['exercise-brain', 'mental-health-toolkit'],
      },
    ],
  },
]

export const ALL_LESSONS = COURSES.flatMap((c) =>
  c.lessons.map((l) => ({ ...l, courseId: c.id, courseTitle: c.title, accent: c.accent })),
)

export function findLesson(id) {
  return ALL_LESSONS.find((l) => l.id === id)
}
