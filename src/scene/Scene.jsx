import { useEffect, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Brain from './Brain'
import Nodes from './Nodes'
import Pathways from './Pathways'
import { useStore } from '../store'

// The side panels overlay the canvas, so the brain has to sit back far enough to
// clear them. Narrower windows leave less usable middle, so pull further out.
const VIEW_DIR = new THREE.Vector3(0.58, 0.3, 1).normalize()

function Rig() {
  const camera = useThree((s) => s.camera)
  const width = useThree((s) => s.size.width)

  useEffect(() => {
    const panels = 740
    const usable = Math.max(320, width - panels)
    const distance = THREE.MathUtils.clamp(4400 / usable, 8, 17)
    camera.position.copy(VIEW_DIR).multiplyScalar(distance)
    camera.lookAt(0, -0.15, 0)
    camera.updateProjectionMatrix()
  }, [camera, width])

  return null
}

function Clock() {
  const advance = useStore((s) => s.advance)
  useFrame((_, dt) => advance(Math.min(dt, 0.05)))
  return null
}

export default function Scene({ journey, stepIndex }) {
  const step = journey.steps[stepIndex]
  const selectNode = useStore((s) => s.selectNode)
  // Drifting is nice on arrival, but it makes structures hard to click, so the
  // first deliberate interaction hands control over to the user for good.
  const [drifting, setDrifting] = useState(true)

  return (
    <Canvas
      camera={{ position: [4.8, 2.4, 7.6], fov: 36 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={() => selectNode(null)}
      onPointerDown={() => setDrifting(false)}
    >
      <Rig />
      <Clock />

      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 5]} intensity={1.1} />
      <pointLight position={[-5, -2, -4]} intensity={22} color="#5b7cff" distance={18} />
      <pointLight position={[5, 3, 3]} intensity={16} color="#ff8fd0" distance={18} />

      <group rotation={[0, -0.35, 0]}>
        <Brain tint={journey.tint} />
        <Pathways journey={journey} stepIndex={stepIndex} />
        <Nodes step={step} tint={journey.tint} />
      </group>

      <OrbitControls
        enablePan={false}
        autoRotate={drifting}
        autoRotateSpeed={0.35}
        target={[0, -0.15, 0]}
        minDistance={4}
        maxDistance={18}
        enableDamping
        dampingFactor={0.06}
      />
    </Canvas>
  )
}
