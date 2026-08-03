import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MOLECULES, NODES } from '../data/atlas'
import { makeArc, getGlowTexture } from './geometry'
import { useStore } from '../store'

const TUBULAR = 64
const RADIAL = 8
const PARTICLES = 26

function useArc(step) {
  return useMemo(() => makeArc(NODES[step.from].pos, NODES[step.to].pos), [step.from, step.to])
}

// Progress is read imperatively inside useFrame so a playing animation never
// re-renders the React tree at 60fps.
function Trace({ step, index }) {
  const curve = useArc(step)
  const geometry = useMemo(
    () => new THREE.TubeGeometry(curve, TUBULAR, 0.016, RADIAL, false),
    [curve],
  )
  const brightGeometry = useMemo(() => geometry.clone(), [geometry])
  const material = useRef()
  const color = MOLECULES[step.molecule]?.color ?? '#8fb4ff'

  useFrame(() => {
    const { stepIndex, progress } = useStore.getState()
    const drawn = index < stepIndex ? 1 : index === stepIndex ? progress : 0
    brightGeometry.setDrawRange(0, Math.floor(drawn * TUBULAR) * RADIAL * 6)
    if (material.current) material.current.opacity = index === stepIndex ? 0.95 : 0.45
  })

  return (
    <group>
      <mesh geometry={geometry}>
        <meshBasicMaterial color="#46578f" transparent opacity={0.26} depthWrite={false} />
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
    </group>
  )
}

function Stream({ step }) {
  const curve = useArc(step)
  const mesh = useRef()
  const head = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const color = MOLECULES[step.molecule]?.color ?? '#8fb4ff'

  useFrame(({ clock }) => {
    const progress = useStore.getState().progress
    const t0 = clock.elapsedTime * 0.3
    if (mesh.current) {
      for (let i = 0; i < PARTICLES; i++) {
        const t = (t0 + i / PARTICLES) % 1
        dummy.position.copy(curve.getPointAt(Math.min(0.999, t)))
        const fade = 1 - Math.abs(t - progress * 0.5) / Math.max(progress, 0.05)
        dummy.scale.setScalar(t <= progress ? Math.max(0.15, Math.min(1, fade + 0.4)) : 0)
        dummy.updateMatrix()
        mesh.current.setMatrixAt(i, dummy.matrix)
      }
      mesh.current.instanceMatrix.needsUpdate = true
    }
    if (head.current) {
      head.current.position.copy(curve.getPointAt(Math.min(0.999, progress)))
      head.current.scale.setScalar(0.6 + 0.15 * Math.sin(clock.elapsedTime * 6))
    }
  })

  return (
    <group>
      <instancedMesh ref={mesh} args={[undefined, undefined, PARTICLES]}>
        <sphereGeometry args={[0.042, 12, 12]} />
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
    </group>
  )
}

export default function Pathways({ journey, stepIndex }) {
  return (
    <group>
      {journey.steps.map((step, i) => (
        <Trace key={`${journey.id}-${i}`} step={step} index={i} />
      ))}
      <Stream key={`${journey.id}-stream-${stepIndex}`} step={journey.steps[stepIndex]} />
    </group>
  )
}
