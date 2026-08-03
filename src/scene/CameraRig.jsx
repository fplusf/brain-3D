import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { extend, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { NODES } from '../data/atlas'
import { makeArc } from './geometry'
import { useStore } from '../store'

extend({ OrbitControls })

// Camera work is done in spherical coordinates around a moving target, so the
// user's orbit angle survives every automatic move — we only ever take over
// the target and the distance, never the direction they chose to look from.
const damp = THREE.MathUtils.damp

export default function CameraRig({ enabled = true }) {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)
  const width = useThree((s) => s.size.width)
  const controls = useRef()

  const target = useMemo(() => new THREE.Vector3(0, -0.15, 0), [])
  const desired = useMemo(() => new THREE.Vector3(), [])
  const spherical = useMemo(() => new THREE.Spherical(), [])
  const offset = useMemo(() => new THREE.Vector3(), [])
  const distance = useRef(10)
  // The rig re-centers distance to a computed target every frame (following a
  // journey, framing the synapse, etc). A plain mouse-wheel zoom would get
  // fought and undone by that same-frame damp, so we track the user's wheel
  // input as an independent multiplier and fold it into every computed
  // distance instead of letting OrbitControls drive the radius directly.
  const zoom = useRef(1)
  // When set, the rig also steers the viewing angle — used to swing round to a
  // near side-on view at the synapse, where a cross-section reads far better
  // than the three-quarter angle that suits the whole brain.
  const angle = useRef(null)

  // How far back we need to sit so the brain clears the overlaying side panels.
  const baseDistance = useMemo(() => {
    const usable = Math.max(320, width - 740)
    return THREE.MathUtils.clamp(4400 / usable, 8, 17)
  }, [width])

  useEffect(() => {
    distance.current = baseDistance
    offset.set(0.58, 0.3, 1).normalize().multiplyScalar(baseDistance)
    camera.position.copy(target).add(offset)
    camera.lookAt(target)
  }, [baseDistance, camera, target, offset])

  useEffect(() => {
    const el = gl.domElement
    const onWheel = (e) => {
      e.preventDefault()
      const factor = Math.exp(e.deltaY * 0.0015)
      zoom.current = THREE.MathUtils.clamp(zoom.current * factor, 0.12, 3)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [gl])

  useFrame((_, dt) => {
    const c = controls.current
    if (!c) return
    const { follow, playing, scale, stepIndex, progress, selectedNode } = useStore.getState()

    angle.current = follow && scale === 'synapse' ? { phi: 1.42, theta: 0.34 } : null

    if (enabled && follow && scale === 'brain') {
      const journey = useStore.getState().journey()
      const step = journey.steps[stepIndex]

      // Track the head of the signal itself rather than the midpoint, so the
      // camera travels with the molecule instead of watching from a fixed spot.
      const curve = makeArc(NODES[step.from].pos, NODES[step.to].pos)
      const head = curve.getPointAt(THREE.MathUtils.clamp(progress, 0, 1))

      const node = selectedNode && NODES[selectedNode]
      if (node) desired.set(...node.pos)
      else desired.copy(head)

      // Tighten in while a step is running, ease back out when it finishes.
      const span = new THREE.Vector3(...NODES[step.from].pos)
        .distanceTo(new THREE.Vector3(...NODES[step.to].pos))
      const wanted = node
        ? baseDistance * 0.55
        : baseDistance * (playing ? 0.62 + Math.min(span, 4) * 0.075 : 0.92)

      const lambda = node ? 3.5 : 1.6
      target.x = damp(target.x, desired.x, lambda, dt)
      target.y = damp(target.y, desired.y, lambda, dt)
      target.z = damp(target.z, desired.z, lambda, dt)
      distance.current = damp(distance.current, wanted * zoom.current, 1.4, dt)
    } else if (scale === 'synapse') {
      // The synapse spans roughly 5 units across and 4 tall, and the side panels
      // eat into the usable width just as they do in the brain view.
      const usable = Math.max(320, width - 740)
      target.x = damp(target.x, 0, 2.5, dt)
      target.y = damp(target.y, 0.5, 2.5, dt)
      target.z = damp(target.z, 0, 2.5, dt)
      distance.current = damp(
        distance.current,
        THREE.MathUtils.clamp(5200 / usable, 9, 17) * zoom.current,
        2.5,
        dt,
      )
    } else if (enabled) {
      target.x = damp(target.x, 0, 2, dt)
      target.y = damp(target.y, -0.15, 2, dt)
      target.z = damp(target.z, 0, 2, dt)
      distance.current = damp(distance.current, baseDistance * zoom.current, 2, dt)
    }

    // Preserve the user's orbit angle, override only target + distance.
    offset.copy(camera.position).sub(c.target)
    spherical.setFromVector3(offset)
    spherical.radius = distance.current
    if (angle.current) {
      spherical.phi = damp(spherical.phi, angle.current.phi, 1.3, dt)
      spherical.theta = damp(spherical.theta, angle.current.theta, 1.3, dt)
    }
    offset.setFromSpherical(spherical)

    c.target.copy(target)
    camera.position.copy(target).add(offset)
    c.update()
  })

  return (
    <orbitControls
      ref={controls}
      args={[camera, gl.domElement]}
      enablePan={false}
      enableZoom={false}
      enableDamping
      dampingFactor={0.07}
      minDistance={0.8}
      maxDistance={55}
      rotateSpeed={0.75}
    />
  )
}
