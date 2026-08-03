import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MOLECULES } from '../data/atlas'
import { useStore } from '../store'
import { getGlowTexture } from './geometry'

const CALCIUM = '#6ee7ff'
const MEMBRANE = '#5b6da8'

// One release cycle, laid out on a 0..1 phase. The windows overlap on purpose:
// calcium is still arriving while the first vesicle is already fusing, which is
// what makes the sequence read as causal rather than as separate slides.
const PHASES = {
  spike: [0.0, 0.2],
  channel: [0.16, 0.42],
  calcium: [0.2, 0.5],
  fusion: [0.32, 0.52],
  cross: [0.42, 0.74],
  bound: [0.58, 0.88],
  reuptake: [0.74, 1.0],
}

const win = (t, [a, b]) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1)
const bell = (x) => Math.sin(Math.PI * THREE.MathUtils.clamp(x, 0, 1))

const CHANNEL_X = [-1.45, 1.45]
const RECEPTOR_X = [-1.05, -0.35, 0.35, 1.05]
const TRANSPORTER_X = [-1.95, 1.95]

const PRE_Y = 0.45
const POST_Y = -0.35

export const SYNAPSE_LABELS = [
  { id: 'syn-terminal', text: 'Axon terminal', position: [0, 2.5, 0] },
  { id: 'syn-channel', text: 'Voltage-gated Ca²⁺ channel', position: [-1.45, PRE_Y + 0.3, 0.5], active: true },
  { id: 'syn-vesicle', text: 'Vesicles', position: [0.75, 1.5, 0.5] },
  { id: 'syn-cleft', text: 'Synaptic cleft', position: [0, 0.05, 0.85] },
  { id: 'syn-receptor', text: 'Receptors', position: [0.35, POST_Y - 0.42, 0.6] },
  { id: 'syn-transporter', text: 'Reuptake transporter', position: [1.95, PRE_Y + 0.28, 0.5] },
]

function Membrane({ y, height = 0.16 }) {
  return (
    <mesh position={[0, y, 0]}>
      <boxGeometry args={[5.2, height, 1.8]} />
      <meshStandardMaterial color={MEMBRANE} roughness={0.55} metalness={0.1} />
    </mesh>
  )
}

// A channel is two halves that swing apart. Showing the gate physically open is
// the whole point — "calcium enters" means nothing without the aperture.
function Channel({ x, phaseRef }) {
  const left = useRef()
  const right = useRef()
  const glow = useRef()

  useFrame(() => {
    const open = bell(win(phaseRef.current, PHASES.channel))
    const gap = 0.06 + open * 0.16
    if (left.current) left.current.position.x = x - gap
    if (right.current) right.current.position.x = x + gap
    if (glow.current) {
      glow.current.material.opacity = open * 0.85
      glow.current.scale.setScalar(0.5 + open * 0.7)
    }
  })

  return (
    <group>
      {[left, right].map((ref, i) => (
        <mesh key={i} ref={ref} position={[x, PRE_Y, 0]}>
          <boxGeometry args={[0.16, 0.42, 0.5]} />
          <meshStandardMaterial
            color={CALCIUM}
            emissive={CALCIUM}
            emissiveIntensity={0.45}
            roughness={0.35}
          />
        </mesh>
      ))}
      <sprite ref={glow} position={[x, PRE_Y, 0]}>
        <spriteMaterial
          map={getGlowTexture()}
          color={CALCIUM}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  )
}

// Calcium ions flow up through the open channels into the terminal.
function CalciumFlux({ phaseRef }) {
  const mesh = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const seeds = useMemo(
    () => Array.from({ length: 24 }, (_, i) => ({
      x: CHANNEL_X[i % 2],
      lane: (Math.random() - 0.5) * 0.22,
      z: (Math.random() - 0.5) * 0.34,
      offset: Math.random(),
      drift: (Math.random() - 0.5) * 0.5,
    })),
    [],
  )

  useFrame(() => {
    if (!mesh.current) return
    const amount = win(phaseRef.current, PHASES.calcium)
    const gate = bell(amount)
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i]
      const t = (amount * 1.6 + s.offset) % 1
      dummy.position.set(
        s.x + s.lane + s.drift * t,
        PRE_Y + t * 1.0,
        s.z,
      )
      dummy.scale.setScalar(gate > 0.02 ? 0.055 * (1 - t * 0.4) : 0)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, 24]}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshBasicMaterial color={CALCIUM} toneMapped={false} />
    </instancedMesh>
  )
}

// Vesicles drift, then the docked one moves to the membrane and flattens out.
function Vesicles({ phaseRef, color }) {
  const group = useRef()
  const resting = useMemo(
    () => [
      [-0.9, 1.5, 0.15],
      [0.55, 1.75, -0.2],
      [1.1, 1.35, 0.25],
      [-0.35, 1.95, -0.1],
    ],
    [],
  )
  const docked = useRef()

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (group.current) {
      group.current.children.forEach((child, i) => {
        child.position.y = resting[i][1] + Math.sin(t * 0.8 + i) * 0.06
      })
    }
    if (docked.current) {
      const fuse = win(phaseRef.current, PHASES.fusion)
      docked.current.position.y = THREE.MathUtils.lerp(1.15, PRE_Y + 0.1, fuse)
      docked.current.scale.set(1 + fuse * 0.8, 1 - fuse * 0.85, 1 + fuse * 0.8)
      docked.current.material.opacity = 1 - fuse * 0.85
    }
  })

  return (
    <group>
      <group ref={group}>
        {resting.map((p, i) => (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.17, 16, 16]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.5}
              roughness={0.4}
              transparent
              opacity={0.85}
            />
          </mesh>
        ))}
      </group>
      <mesh ref={docked} position={[0, 1.15, 0]}>
        <sphereGeometry args={[0.19, 18, 18]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.9}
          roughness={0.35}
          transparent
        />
      </mesh>
    </group>
  )
}

// Transmitter crossing the cleft, then a share of it recaptured at the edges.
function Transmitter({ phaseRef, color }) {
  const mesh = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const seeds = useMemo(
    () => Array.from({ length: 30 }, (_, i) => ({
      target: RECEPTOR_X[i % RECEPTOR_X.length] + (Math.random() - 0.5) * 0.18,
      z: (Math.random() - 0.5) * 0.5,
      jitter: (Math.random() - 0.5) * 0.4,
      delay: Math.random() * 0.28,
      recaptured: i % 3 === 0,
      side: i % 2 ? 1 : -1,
    })),
    [],
  )

  useFrame(() => {
    if (!mesh.current) return
    const phase = phaseRef.current
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i]
      const cross = win(phase - s.delay, PHASES.cross)
      const back = s.recaptured ? win(phase - s.delay, PHASES.reuptake) : 0

      if (cross <= 0) {
        dummy.scale.setScalar(0)
      } else if (back > 0) {
        // recaptured: travel from the cleft back to a transporter
        const tx = TRANSPORTER_X[s.side > 0 ? 1 : 0]
        dummy.position.set(
          THREE.MathUtils.lerp(s.target, tx, back),
          THREE.MathUtils.lerp(POST_Y + 0.2, PRE_Y, back),
          s.z * (1 - back),
        )
        dummy.scale.setScalar(0.07 * (1 - back * 0.7))
      } else {
        const x = THREE.MathUtils.lerp(s.jitter, s.target, cross)
        const y = THREE.MathUtils.lerp(PRE_Y - 0.05, POST_Y + 0.2, cross)
        dummy.position.set(x, y, s.z)
        dummy.scale.setScalar(0.07)
      }
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, 30]}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </instancedMesh>
  )
}

function Receptors({ phaseRef, color, blocked }) {
  const refs = useRef([])

  useFrame(() => {
    const lit = blocked ? 0 : bell(win(phaseRef.current, PHASES.bound))
    refs.current.forEach((m) => {
      if (!m) return
      m.material.emissiveIntensity = 0.25 + lit * 2.2
      m.position.y = POST_Y - 0.16 + lit * 0.04
    })
  })

  return (
    <group>
      {RECEPTOR_X.map((x, i) => (
        <mesh
          key={x}
          ref={(el) => { refs.current[i] = el }}
          position={[x, POST_Y - 0.16, 0]}
        >
          <cylinderGeometry args={[0.13, 0.2, 0.36, 12]} />
          <meshStandardMaterial
            color={blocked ? '#8b93b5' : color}
            emissive={blocked ? '#8b93b5' : color}
            emissiveIntensity={0.25}
            roughness={0.4}
          />
        </mesh>
      ))}
    </group>
  )
}

// The caffeine story only works if you can see the receptor already occupied.
function Blockers({ color }) {
  return (
    <group>
      {RECEPTOR_X.map((x) => (
        <mesh key={x} position={[x, POST_Y + 0.06, 0]}>
          <icosahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}

function Transporters({ x }) {
  return (
    <mesh position={[x, PRE_Y, 0]}>
      <boxGeometry args={[0.3, 0.4, 0.5]} />
      <meshStandardMaterial color="#9fb0e0" roughness={0.45} emissive="#41508a" emissiveIntensity={0.5} />
    </mesh>
  )
}

// The spike travelling down the axon into the terminal.
function Spike({ phaseRef }) {
  const ref = useRef()
  useFrame(() => {
    const t = win(phaseRef.current, PHASES.spike)
    if (!ref.current) return
    ref.current.position.y = THREE.MathUtils.lerp(4.0, 2.3, t)
    ref.current.material.opacity = t > 0 && t < 1 ? 0.9 : 0
    ref.current.scale.setScalar(0.55 + bell(t) * 0.35)
  })
  return (
    <sprite ref={ref} position={[0, 4, 0]}>
      <spriteMaterial
        map={getGlowTexture()}
        color="#67e8f9"
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </sprite>
  )
}

export default function Synapse({ step }) {
  const phaseRef = useRef(0)
  const molecule = MOLECULES[step.molecule] ?? MOLECULES.electrical
  const color = molecule.color
  const blocked = step.molecule === 'caffeine'

  useFrame((_, dt) => {
    const { playing, speed, setSynapsePhase } = useStore.getState()
    if (playing) phaseRef.current = (phaseRef.current + (dt * speed) / 5) % 1
    const t = phaseRef.current
    const order = ['spike', 'channel', 'calcium', 'fusion', 'cross', 'bound', 'reuptake']
    let current = 0
    order.forEach((key, i) => {
      if (t >= PHASES[key][0]) current = i
    })
    setSynapsePhase(current)
  })

  return (
    <group>
      <Spike phaseRef={phaseRef} />

      {/* axon into the terminal */}
      <mesh position={[0, 2.9, 0]}>
        <cylinderGeometry args={[0.34, 0.42, 1.4, 20]} />
        <meshPhysicalMaterial
          color="#8ea6ff" roughness={0.4} transmission={0.6} thickness={0.5}
          transparent opacity={0.4} depthWrite={false}
        />
      </mesh>

      {/* presynaptic terminal */}
      <mesh position={[0, 1.42, 0]} scale={[2.1, 1.0, 0.85]}>
        <sphereGeometry args={[1, 40, 32]} />
        <meshPhysicalMaterial
          color="#8ea6ff" roughness={0.35} transmission={0.72} thickness={0.8}
          ior={1.3} transparent opacity={0.34} depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <Membrane y={PRE_Y} />
      <Membrane y={POST_Y} />
      <mesh position={[0, POST_Y - 0.85, 0]}>
        <boxGeometry args={[5.2, 1.4, 1.8]} />
        <meshStandardMaterial color="#2b3560" roughness={0.7} />
      </mesh>

      {CHANNEL_X.map((x) => <Channel key={x} x={x} phaseRef={phaseRef} />)}
      {TRANSPORTER_X.map((x) => <Transporters key={x} x={x} />)}

      <CalciumFlux phaseRef={phaseRef} />
      <Vesicles phaseRef={phaseRef} color={color} />
      <Transmitter phaseRef={phaseRef} color={color} />
      <Receptors phaseRef={phaseRef} color={color} blocked={blocked} />
      {blocked && <Blockers color={color} />}
    </group>
  )
}
