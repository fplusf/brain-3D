import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import Brain from './Brain'
import Nodes from './Nodes'
import Pathways from './Pathways'
import { LabelProjector } from './Labels'
import { registerSpace } from './labelBus'
import Synapse from './Synapse'
import CameraRig from './CameraRig'
import { useStore } from '../store'
import { useResolved } from '../engine/useResolved'

function Clock() {
  const advance = useStore((s) => s.advance)
  useFrame((_, dt) => advance(Math.min(dt, 0.05)))
  return null
}

// Both scales live in one scene and cross-fade by scaling in/out, so switching
// reads as travelling between them rather than swapping diagrams.
// A whole-body state has no arrow to mark, so it colours the organ. The journey
// tint is pulled towards the strongest one in play, by how much of it is in
// play — so "slept badly" is legible on the brain itself the moment it is
// applied, and deepens as the debt grows, without a special case per state.
const shellTint = new THREE.Color()
const stateTint = new THREE.Color()

function useShellTint(journeyTint, systemic) {
  return useMemo(() => {
    const dominant = systemic?.[0]
    if (!dominant) return journeyTint
    shellTint.set(journeyTint)
    stateTint.set(dominant.color)
    return `#${shellTint.lerp(stateTint, Math.min(0.72, dominant.intensity * 0.72)).getHexString()}`
  }, [journeyTint, systemic])
}

function Scales({ journey, step, stepIndex, scale, resolved, locus }) {
  const brain = useRef()
  const synapse = useRef()
  const tint = useShellTint(journey.tint, resolved.systemic)

  useFrame((_, dt) => {
    const toSynapse = scale === 'synapse'
    const k = THREE.MathUtils.damp
    if (brain.current) {
      const s = k(brain.current.scale.x, toSynapse ? 0.001 : 1, 4, dt)
      brain.current.scale.setScalar(s)
      brain.current.visible = s > 0.01
    }
    if (synapse.current) {
      const s = k(synapse.current.scale.x, toSynapse ? 1 : 0.001, 4, dt)
      synapse.current.scale.setScalar(s)
      synapse.current.visible = s > 0.01
    }
  })

  return (
    <group>
      <group
        ref={(el) => {
          brain.current = el
          registerSpace('brain', el)
        }}
        rotation={[0, -0.35, 0]}
      >
        <Brain tint={tint} />
        <Pathways journey={journey} stepIndex={stepIndex} resolved={resolved} />
        <Nodes step={step} tint={journey.tint} />
      </group>
      <group
        ref={(el) => {
          synapse.current = el
          registerSpace('synapse', el)
        }}
        scale={0.001}
        visible={false}
      >
        {/* Handed the resolved step, not the raw one: same zoom and cross-fade
            code, different data. */}
        <Synapse step={resolved.step} locus={locus} />
      </group>
    </group>
  )
}

export default function Scene({ journey, stepIndex, labels }) {
  const step = journey.steps[stepIndex]
  const selectNode = useStore((s) => s.selectNode)
  const scale = useStore((s) => s.scale)
  const mobile = useStore((s) => s.mobile)
  const resolved = useResolved()

  // The resolver already decided which mechanism owns the live step, so the
  // scene reads one field and never has to know what a perturbation is.
  const locus = resolved.step.locus

  return (
    <Canvas
      camera={{ position: [4.8, 2.4, 7.6], fov: 36 }}
      // Phones ship 3x panels on a fraction of the GPU. Rendering every one of
      // those pixels buys nothing here — the scene is glow sprites and soft
      // shells, not fine text — and costs the frame rate the animation lives on.
      dpr={mobile ? [1, 1.6] : [1, 2]}
      gl={{ antialias: !mobile, alpha: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => selectNode(null)}
    >
      <Clock />
      <CameraRig />

      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 5]} intensity={1.1} />
      <pointLight position={[-5, -2, -4]} intensity={22} color="#5b7cff" distance={18} />
      <pointLight position={[5, 3, 3]} intensity={16} color="#ff8fd0" distance={18} />

      <Scales
        journey={journey}
        step={step}
        stepIndex={stepIndex}
        scale={scale}
        resolved={resolved}
        locus={locus}
      />

      <LabelProjector items={labels} />
    </Canvas>
  )
}
