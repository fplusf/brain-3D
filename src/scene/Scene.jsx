import { useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import Brain from './Brain'
import Nodes, { labelItems } from './Nodes'
import Pathways from './Pathways'
import { LabelProjector } from './Labels'
import Synapse from './Synapse'
import CameraRig from './CameraRig'
import { useStore } from '../store'

function Clock() {
  const advance = useStore((s) => s.advance)
  useFrame((_, dt) => advance(Math.min(dt, 0.05)))
  return null
}

// Both scales live in one scene and cross-fade by scaling in/out, so switching
// reads as travelling between them rather than swapping diagrams.
function Scales({ journey, step, stepIndex, scale }) {
  const brain = useRef()
  const synapse = useRef()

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
      <group ref={brain} rotation={[0, -0.35, 0]}>
        <Brain tint={journey.tint} />
        <Pathways journey={journey} stepIndex={stepIndex} />
        <Nodes step={step} tint={journey.tint} />
      </group>
      <group ref={synapse} scale={0.001} visible={false}>
        <Synapse step={step} />
      </group>
    </group>
  )
}

export default function Scene({ journey, stepIndex, labels }) {
  const step = journey.steps[stepIndex]
  const selectNode = useStore((s) => s.selectNode)
  const scale = useStore((s) => s.scale)

  return (
    <Canvas
      camera={{ position: [4.8, 2.4, 7.6], fov: 36 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={() => selectNode(null)}
    >
      <Clock />
      <CameraRig />

      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 5]} intensity={1.1} />
      <pointLight position={[-5, -2, -4]} intensity={22} color="#5b7cff" distance={18} />
      <pointLight position={[5, 3, 3]} intensity={16} color="#ff8fd0" distance={18} />

      <Scales journey={journey} step={step} stepIndex={stepIndex} scale={scale} />

      <LabelProjector items={labels} />
    </Canvas>
  )
}
