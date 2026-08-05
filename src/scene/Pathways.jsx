import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MOLECULES, NODES } from '../data/atlas'
import { makeArc, getGlowTexture } from './geometry'
import { getMoleculeGlyphTexture } from './glyphs'
import { setLivePosition } from './labelBus'
import { useStore } from '../store'

// The id the travelling-signal chip registers under, shared with App so the two
// halves of the label system agree without either importing the other.
export const STREAM_LABEL_ID = '__stream_head__'

const TUBULAR = 64
const RADIAL = 8
// The count has to be read against the bead size and the length of an arc. The
// shortest pathway here is a little over two units long, so at 90 beads of radius
// 0.017 they sat closer together than their own diameter and the stream fused into
// a solid ribbon: nothing visibly moved, it only shimmered. At 26 there is a clear
// gap between beads even on the short arcs, and a gap is the only thing that makes
// the direction of travel readable.
const PARTICLES = 26
const PARTICLE_RADIUS = 0.026
// Laps of the arc per second. At 0.3 a bead crossed the whole pathway in three
// seconds, which past the fusion point above read as a strobe rather than a flow.
const PARTICLE_SPEED = 0.11

function useArc(step) {
  return useMemo(() => makeArc(NODES[step.from].pos, NODES[step.to].pos), [step.from, step.to])
}

// Confidence is visible in the geometry, not only in the text. A step whose
// driving claim is a hypothesis is drawn thinner and dimmer; a contested one is
// broken into dashes. A user should be able to see that the depression-serotonin
// step is shakier than the caffeine-adenosine step without reading a word.
const CONFIDENCE_STYLE = {
  established: { radius: 0.016, opacity: 1, dash: 0 },
  hypothesis: { radius: 0.012, opacity: 0.62, dash: 0 },
  contested: { radius: 0.011, opacity: 0.5, dash: 3 },
}

// Progress is read imperatively inside useFrame so a playing animation never
// re-renders the React tree at 60fps.
function Trace({ step, index, confidence = 'established', tint }) {
  const curve = useArc(step)
  const style = CONFIDENCE_STYLE[confidence] ?? CONFIDENCE_STYLE.established
  const geometry = useMemo(
    () => new THREE.TubeGeometry(curve, TUBULAR, style.radius, RADIAL, false),
    [curve, style.radius],
  )
  const brightGeometry = useMemo(() => geometry.clone(), [geometry])
  const material = useRef()
  // A perturbed step carries the perturbation's colour, so the diff is legible
  // on the brain itself and not only in the panel.
  const color = tint ?? MOLECULES[step.molecule]?.color ?? '#8fb4ff'

  useFrame(() => {
    const { stepIndex, progress } = useStore.getState()
    const drawn = index < stepIndex ? 1 : index === stepIndex ? progress : 0
    brightGeometry.setDrawRange(0, Math.floor(drawn * TUBULAR) * RADIAL * 6)
    if (material.current) {
      const live = index === stepIndex ? 0.95 : 0.45
      material.current.opacity = live * style.opacity
    }
  })

  return (
    <group>
      <mesh geometry={geometry}>
        <meshBasicMaterial
          color="#46578f"
          transparent
          opacity={0.26 * style.opacity}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={brightGeometry}>
        <meshBasicMaterial
          ref={material}
          color={color}
          transparent
          opacity={0.9}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {style.dash > 0 && <Dashes curve={curve} color={color} />}
    </group>
  )
}

// Beads along the arc, so a contested pathway literally reads as broken.
function Dashes({ curve, color }) {
  const positions = useMemo(() => {
    const n = 11
    return Array.from({ length: n }, (_, i) => curve.getPointAt((i + 0.5) / n))
  }, [curve])

  return (
    <group>
      {positions.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.026, 8, 8]} />
          <meshBasicMaterial color={color} transparent opacity={0.55} toneMapped={false} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

// The head of the signal carries a glyph for whatever is moving, and publishes
// its position so a DOM chip naming the molecule can ride along with it. Without
// that, a bright dot sliding along an arc tells you something is happening but
// never what.
function Stream({ step, moleculeId }) {
  const curve = useArc(step)
  const mesh = useRef()
  const head = useRef()
  const glyph = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const live = useMemo(() => new THREE.Vector3(), [])
  const color = MOLECULES[moleculeId]?.color ?? '#8fb4ff'
  const texture = getMoleculeGlyphTexture(moleculeId)

  useFrame(({ clock }) => {
    const progress = useStore.getState().progress
    const t0 = clock.elapsedTime * PARTICLE_SPEED
    if (mesh.current) {
      for (let i = 0; i < PARTICLES; i++) {
        const t = (t0 + i / PARTICLES) % 1
        dummy.position.copy(curve.getPointAt(Math.min(0.999, t)))
        const fade = 1 - Math.abs(t - progress * 0.5) / Math.max(progress, 0.05)
        // The tail is dimmed by shrinking, so the floor cannot go far below the
        // head or the back of the stream drops out of sight entirely.
        dummy.scale.setScalar(t <= progress ? Math.max(0.62, Math.min(1, fade + 0.4)) : 0)
        dummy.updateMatrix()
        mesh.current.setMatrixAt(i, dummy.matrix)
      }
      mesh.current.instanceMatrix.needsUpdate = true
    }

    live.copy(curve.getPointAt(Math.min(0.999, progress)))

    // At either end of the arc the head sits exactly on top of a node marker,
    // which already has its own glyph and its own chip — drawing the molecule
    // there too stacks two icons and two labels in the same few pixels and reads
    // as a rendering bug. So the head keeps its glow (it is still the signal
    // departing or arriving) and drops its mark and its chip while it is there.
    const atNode = progress < 0.06 || progress > 0.96
    setLivePosition(STREAM_LABEL_ID, atNode ? null : live)

    if (head.current) {
      head.current.position.copy(live)
      head.current.scale.setScalar(0.6 + 0.15 * Math.sin(clock.elapsedTime * 3.4))
    }
    const beat = 0.23 + 0.016 * Math.sin(clock.elapsedTime * 3)
    if (glyph.current) {
      glyph.current.position.copy(live)
      glyph.current.scale.setScalar(atNode ? 0 : beat)
    }
  })

  return (
    <group>
      <instancedMesh ref={mesh} args={[undefined, undefined, PARTICLES]}>
        <sphereGeometry args={[PARTICLE_RADIUS, 12, 12]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </instancedMesh>
      <sprite ref={head}>
        <spriteMaterial
          map={getGlowTexture()}
          color={color}
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      {texture && (
        <sprite ref={glyph}>
          <spriteMaterial map={texture} color={color} transparent depthWrite={false} toneMapped={false} />
        </sprite>
      )}
    </group>
  )
}

export default function Pathways({ journey, stepIndex, resolved }) {
  const confidence = resolved?.stepConfidence ?? []
  // Which perturbation, if any, owns each step — used only for the tint.
  const tints = useMemo(() => {
    const map = {}
    for (const note of resolved?.notes ?? []) {
      if (typeof note.step === 'number' && !map[note.step]) map[note.step] = note.color
    }
    return map
  }, [resolved?.notes])

  return (
    <group>
      {journey.steps.map((step, i) => (
        <Trace
          key={`${journey.id}-${i}-${confidence[i] ?? 'e'}-${tints[i] ?? ''}`}
          step={step}
          index={i}
          confidence={confidence[i]}
          tint={tints[i]}
        />
      ))}
      <Stream
        key={`${journey.id}-stream-${stepIndex}`}
        step={journey.steps[stepIndex]}
        moleculeId={resolved?.step?.molecule ?? journey.steps[stepIndex].molecule}
      />
    </group>
  )
}
