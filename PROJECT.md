# Neuroflow

**A living 3D brain that shows how a real-world cause becomes a felt state — and lets you drop into the molecular machinery behind any step of it.**

## The idea

Most brain education answers *where is it*. Neuroflow answers *why do I feel like this*.

Anatomy atlases teach static geography — labelled regions, Latin names, cross-sections. That's a reasonable model for a skeleton. It's a poor model for a brain, because the brain isn't a structure you look at, it's a signal you watch move. The thing people actually struggle with isn't complexity, it's that they've never seen information flow through it.

So instead of a 3D atlas, Neuroflow is a simulation of six real causal chains:

| Journey | The question it answers |
|---|---|
| Sunlight → Sleep | Why can't I fall asleep at night? |
| Food → Mood | Can what I eat actually change how I feel? |
| Threat → Cortisol | Why does stress make me forgetful? |
| Cue → Motivation | Why can't I stop checking my phone? |
| Caffeine → Alertness | Why does coffee stop working? |
| Movement → Memory | Why is exercise recommended for depression? |

Every journey starts at something ordinary — sunlight, a meal, a stressful email, a cup of coffee — and ends at a mood or state, with the causal steps in between made visible and playable.

## What it actually is

A single-page, single-screen 3D application. No separate lesson module, no quiz app bolted on the side — the 3D brain **is** the product, and the right-hand panel is a scrollable extension of whatever is currently on screen, not a different mode.

**Two scales, one continuous world.**
- *Brain scale*: a translucent, procedurally-generated brain with glowing structures as nodes. Selecting a journey animates a molecule travelling along an arcing pathway between structures, one step at a time, with a scrubber to pause, replay, or jump to any step.
- *Molecular scale* (zoom in, or press `Z`): drops into the actual synapse behind whichever arrow is currently playing — a voltage spike arriving, calcium channels physically prying open, vesicles fusing with the membrane, transmitter crossing the cleft, receptors lighting up, transporters clearing it away. The two scales cross-fade in the same 3D space, so zooming in reads as travelling somewhere, not switching diagrams.

**The camera follows the signal.** While a step plays, the camera tracks the head of the travelling molecule and tightens in; when it finishes, it eases back out. This runs in spherical coordinates around a moving target, so a user's manual orbit angle is preserved through every automatic move — the camera only ever takes over the target and the distance, never the direction you chose to look from.

**The right panel is the whole teaching surface.** Scrolling it top to bottom gets you: the current step and the molecule carrying it → a card on that molecule (what it does, where it's made, how it's cleared, one non-obvious fact) → the structures involved, each opening into full detail (function, inputs, outputs, associated disorders, connected structures) → live meters (mood, alertness, focus, stress, motivation, sleep pressure) that move as the story plays → practical takeaways → links out to real source material.

**Notes are a bottom sheet**, not a page. Whatever you're looking at — a structure, a pathway — becomes the default context for anything you write, and clicking a saved note jumps back to what prompted it. Stored in the browser only; exportable to markdown.

## What it deliberately is not

**Not a curriculum.** An earlier version of this had AI-generated "lessons" — plain-language explainers, quizzes, a whole separate Learn module. It was cut. The reasoning: if the 3D visualization is genuinely good, it doesn't need a text course bolted next to it to justify itself, and a wall of generated prose is exactly the kind of content the 3D view was built to replace. The teaching now happens *through* interacting with the brain, not by reading about it first.

**Not a Huberman Lab product.** The app references specific published episodes and topic pages as further reading — with practical takeaways lifted from and cited to those pages — but it is explicitly unaffiliated, does not paraphrase or reproduce episode content at length, and every reference link was checked live before shipping (all currently return HTTP 200). Two factual claims in the app were corrected after checking them against his published material, rather than assumed correct because they sounded plausible.

**Not photorealistic.** The brain has no downloaded model or licensed asset — it's generated at runtime from layered noise functions on an icosphere (gyri, the longitudinal fissure, a temporal lobe flare, a flattened ventral surface) plus a separately-sculpted cerebellum and a swept brainstem tube. This was a deliberate tradeoff: procedural generation means no asset pipeline, no licensing, and a shape that can be deformed for animation — at the cost of anatomical precision a scanned model would have.

## Why this shape, specifically

**Cause → mechanism → felt state**, not topic → topic. Neuroscience content usually organizes by structure ("the amygdala") or by neurotransmitter ("dopamine"). Neuroflow organizes by lived question ("why can't I stop checking my phone") and lets the mechanism unfold underneath it. The structures and molecules are the same either way — this is a framing choice, and the bet is that framing is what makes people actually sit through it.

**One synapse, reused.** The molecular scale isn't six different micro-diagrams for six journeys — it's one animated synapse whose molecule, color, and (for caffeine) blocked-receptor state change based on which journey step is playing. Six causal stories share one piece of underlying machinery, which is also basically true.

**State meters as consequence, not decoration.** Mood/alertness/focus/stress/motivation/sleep-pressure move as a direct, declared function of each step's effects — not for visual noise, but so a user can see that "you drank coffee" and "you feel jittery two hours later" are the same story told at different points in time.

## Current honest limitations

- The production bundle is ~320KB gzipped, almost entirely Three.js core. Dropping `@react-three/drei` in favor of hand-rolled `OrbitControls` + projected DOM labels didn't meaningfully shrink it — the remaining weight would require moving off Three.js itself, which hasn't been attempted.
- Six journeys, one synapse template. Expanding to disease progression, drug mechanisms, or a brain-state slider (all discussed but not built) would reuse the same node/pathway/effects data model — the architecture was chosen partly so that's true — but none of that content exists yet.
- The reference layer (`src/data/sources.js`) currently covers six topics with hand-verified links. It has explicit rules written into the file (real checked URLs only, no long paraphrase, our own words) specifically so it doesn't quietly drift into reproducing someone else's content as it grows.
