# Neuroflow

An interactive 3D brain that traces a signal from a real-world source — sunlight, a meal, a stressful email, a cup of coffee — all the way to the mood or state it produces.

Anatomy answers *where is it*. This answers *why do I feel like this*.

Single page. The 3D view is the product; everything else exists to support it.

## Running it

```bash
npm run dev
```

## Journeys

| Journey | Question it answers |
| --- | --- |
| Sunlight → Sleep | Why can't I fall asleep at night? |
| Food → Mood | Can what I eat actually change how I feel? |
| Threat → Cortisol | Why does stress make me forgetful? |
| Cue → Motivation | Why can't I stop checking my phone? |
| Caffeine → Alertness | Why does coffee stop working? |
| Movement → Memory | Why is exercise recommended for depression? |

## Two scales, one world

**Brain scale** — structures as glowing nodes inside a translucent shell, with molecules travelling along arcing pathways between them.

**Molecular scale** (`Zoom to synapse`, or press `Z`) — the machinery behind any one of those arrows: a spike arriving down the axon, voltage-gated calcium channels physically opening, vesicles fusing with the membrane, transmitter crossing the cleft, receptors binding, transporters clearing up. The right panel tracks the live phase as it animates.

The two cross-fade by scaling in and out of the same scene, so switching reads as travelling between scales rather than swapping diagrams.

## Learning happens in the panel, not in a separate module

There is no lesson module. The right panel is the teaching surface and scrolls:

- the current step, with the route and the molecule carrying it
- a molecule card — what it does, where it comes from, how it ends, and the one non-obvious thing about it
- the structures involved, each opening into full detail (function, inputs, outputs, disorders, connected structures)
- at molecular scale, the seven-phase release sequence with the live phase highlighted

## Camera

The camera **follows the head of the signal** as it travels, tightening in while a step runs and easing back out when it finishes. Selecting a structure pulls in closer still.

All of this happens in spherical coordinates around a moving target, so the orbit angle you chose is preserved — the rig only ever takes the target and the distance, never the direction you're looking from. `Camera: free` hands full control back.

## Notes

A bottom sheet over the single page. Notes file themselves against whatever you were looking at — the selected structure, or the current pathway — and clicking a note's context jumps back there. Stored in `localStorage`; export to markdown. Nothing is uploaded.

Notes saved against something that no longer exists degrade to general rather than vanishing.

## Implementation notes

- **React + Vite**, `@react-three/fiber` over Three.js, `zustand` for state. No `drei` — `OrbitControls` comes from three's own examples, and labels are plain DOM.
- The brain is **generated procedurally** in `src/scene/geometry.js` — no model asset. Layered sines make gyri, a Gaussian groove carves the longitudinal fissure, plus a temporal-lobe flare, a flattened ventral surface, a ridged cerebellum and a swept brainstem. Generated once per session and cached, since the geometry is expensive and never changes.
- **Playback state is read imperatively inside `useFrame`.** A playing animation never re-renders the React tree at 60fps. The molecular view publishes its phase to the store only when the phase *index* changes — at most seven writes per cycle.
- **Labels** are DOM elements outside the Canvas, positioned each frame by projecting world coordinates. `react-dom`'s `createPortal` does *not* escape r3f's reconciler, so anything rendered inside the Canvas is built in the THREE namespace — the two halves meet through a registry instead.

## Known issue

The bundle is ~321 kB gzipped, essentially all of it three.js core. Removing `drei` changed nothing measurable, so the remaining win would have to come from three itself.
