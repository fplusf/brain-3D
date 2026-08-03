# Neuroflow

An interactive 3D brain that traces a signal from a real-world source — sunlight, a meal, a stressful email, a cup of coffee — all the way to the mood or state it produces.

The idea: anatomy answers *where is it*. This answers *why do I feel like this*.

## Modules

| Module | What it is |
| --- | --- |
| **Learn** | Nine plain-language lessons in three courses. Each lesson opens with a lived experience, explains the mechanism, drops you into the 3D brain, and ends with a self-check. |
| **Explore** | The 3D brain itself. Pick a pathway, watch the signal propagate, click any structure. |
| **Companion** | Pick a podcast episode you're listening to and get the circuit it describes, plus matching lessons. |
| **Notes** | Everything you write, grouped by what it was written against, with markdown export. Stored in localStorage — nothing is uploaded. |

## Podcast companion — the rules

`src/data/podcast.js` deliberately contains **no episode content**. No summaries, no paraphrases, no protocol lists. Each entry holds only:

1. Publicly listed episode metadata (title, topics) and a link to the real episode.
2. Our own visualisation of the underlying science, which is public knowledge rather than anyone's IP.
3. A `watchFor` list — a viewing aid for *our own diagrams*, pointing at what to look at here while a topic comes up there.

The app is labelled unofficial and unaffiliated on every companion surface. If you extend this file, keep that constraint: link out, never reproduce.

## Journeys

Each journey is a sequence of steps. A molecule physically travels along a pathway between two structures, one step at a time, with a scrubber and per-step explanation. Live meters show the resulting state accumulating as the signal propagates.

| Journey | Question it answers |
| --- | --- |
| Sunlight → Sleep | Why can't I fall asleep at night? |
| Food → Mood | Can what I eat actually change how I feel? |
| Threat → Cortisol | Why does stress make me forgetful? |
| Cue → Motivation | Why can't I stop checking my phone? |
| Caffeine → Alertness | Why does coffee stop working? |
| Movement → Memory | Why is exercise recommended for depression? |

## Running it

```bash
npm run dev
```

## How it's built

- **React + Vite**, `@react-three/fiber` / `drei` over Three.js, `zustand` for state.
- The brain is **generated procedurally** — no model asset. `src/scene/geometry.js` deforms an icosphere with layered sines for gyri, a Gaussian groove for the longitudinal fissure, a temporal-lobe flare and a flattened ventral surface, plus a ridged cerebellum and a swept brainstem tube.
- Structures are glowing nodes at anatomical-ish coordinates inside a translucent shell, so pathways stay readable from any angle.
- Playback state lives in the store but is read **imperatively inside `useFrame`**, so a playing animation never re-renders the React tree at 60fps.

## Content model

Everything lives in `src/data/atlas.js`:

- `NODES` — structures and sources, with position, function, inputs, outputs, disorders and related structures.
- `MOLECULES` — name and colour, which drives the tint of the pathway and travelling particles.
- `JOURNEYS` — ordered steps of `{ from, to, molecule, title, body, effects }`, where `effects` are deltas applied to the state meters.

Adding a journey is purely a data change — no component work.

## Scope

This is Layers 1–2 of the larger concept (explorer + circuits), fused with the hormone/neurotransmitter angle so that every circuit starts at an external cause and ends at a felt state. Later layers — drugs, disease progression, brain-state slider, scale zoom — reuse the same node/pathway/effects model.
