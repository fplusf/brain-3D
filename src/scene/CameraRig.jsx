import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { extend, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { NODES } from '../data/atlas'
import { makeArc } from './geometry'
import { useStore } from '../store'
import { getSpace } from './labelBus'

extend({ OrbitControls })

// Camera work is done in spherical coordinates around a moving target, so the
// user's orbit angle survives every automatic move — we only ever take over
// the target and the distance, never the direction they chose to look from.
const damp = THREE.MathUtils.damp
const WORLD_UP = new THREE.Vector3(0, 1, 0)

export default function CameraRig({ enabled = true }) {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)
  const width = useThree((s) => s.size.width)
  const height = useThree((s) => s.size.height)
  const controls = useRef()

  const target = useMemo(() => new THREE.Vector3(0, -0.15, 0), [])
  const desired = useMemo(() => new THREE.Vector3(), [])
  const spherical = useMemo(() => new THREE.Spherical(), [])
  const offset = useMemo(() => new THREE.Vector3(), [])
  const camRight = useMemo(() => new THREE.Vector3(), [])
  const camUp = useMemo(() => new THREE.Vector3(), [])
  // Scratch for working out which way to face a playing step.
  const chord = useMemo(() => new THREE.Vector3(), [])
  const from = useMemo(() => new THREE.Vector3(), [])
  const side = useMemo(() => new THREE.Vector3(), [])
  const view = useMemo(() => new THREE.Vector3(), [])
  const aimSph = useMemo(() => new THREE.Spherical(), [])
  // target + the user's pan; what the camera actually looks at this frame.
  const aimed = useMemo(() => new THREE.Vector3(), [])
  const distance = useRef(10)
  // The rig re-centers distance to a computed target every frame (following a
  // journey, framing the synapse, etc). A plain mouse-wheel zoom would get
  // fought and undone by that same-frame damp, so we track the user's wheel
  // input as an independent multiplier and fold it into every computed
  // distance instead of letting OrbitControls drive the radius directly.
  const zoom = useRef(1)
  // Dragging orbits the model by default. Panning — moving the brain like a map
  // — is the modifier gesture: ctrl/cmd + drag, or a middle-drag. Same trick as
  // the zoom above: the rig recomputes the target every frame, so a pan cannot
  // live in OrbitControls' own target — it is tracked here as a world-space
  // offset and folded into whatever target the rig arrives at.
  const pan = useRef(new THREE.Vector3())
  // Where the cursor was on the last wheel event, in NDC. While it is fresh the
  // rig nudges the pan every frame so the world point under the cursor stays put
  // as the distance damps in — zoom-to-cursor that survives the damping.
  const zoomAnchor = useRef({ x: 0, y: 0, age: Infinity })
  // Seconds since the user last orbited by hand. The rig backs off its own
  // angle steering for a moment afterwards rather than dragging the view out
  // from under them mid-gesture.
  const orbitAge = useRef(Infinity)
  // When set, the rig also steers the viewing angle — used to swing round to a
  // near side-on view at the synapse, where a cross-section reads far better
  // than the three-quarter angle that suits the whole brain.
  const angle = useRef(null)

  const leftOpen = useStore((s) => s.leftOpen)
  const rightOpen = useStore((s) => s.rightOpen)
  const fullscreenChrome = useStore((s) => s.fullscreen)
  const mobile = useStore((s) => s.mobile)
  // Only reserve room for the panels that are actually on screen — closing one,
  // or going fullscreen, hands that width straight back to the brain. On a phone
  // the panels are bottom sheets rather than columns, so they take no width at
  // all and there is nothing to reserve.
  const reserved = useMemo(() => {
    if (fullscreenChrome || mobile) return 14
    return (leftOpen ? 328 : 0) + (rightOpen ? 398 : 0) + 14
  }, [leftOpen, rightOpen, fullscreenChrome, mobile])

  // The fov is vertical, so how much world fits across the frame depends on the
  // aspect ratio, and the distances below are px-to-world numbers tuned on a
  // landscape window. Run the same numbers on a portrait one and both temporal
  // lobes fall off the sides — a phone is a third as wide as it is tall, and a
  // portrait tablet is not much better. So: measure how far the shape is from the
  // aspect those numbers assume, and pull back by that much. Landscape is at or
  // past the reference and stays exactly as it was.
  const REFERENCE_ASPECT = 1.4
  const fit = useMemo(() => {
    const aspect = width / Math.max(1, height)
    return aspect < REFERENCE_ASPECT ? Math.min(2.6, REFERENCE_ASPECT / aspect) : 1
  }, [width, height])

  // How far back we need to sit so the brain clears the overlaying side panels.
  const baseDistance = useMemo(() => {
    const usable = Math.max(320, width - reserved)
    return THREE.MathUtils.clamp((4400 / usable) * fit, 8, 20)
  }, [width, reserved, fit])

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
      // Trackpad pinch arrives as a wheel event with ctrlKey set, and at a much
      // coarser deltaY than a two-finger scroll — scale it down so a pinch and a
      // scroll cover comparable ground.
      const factor = Math.exp(e.deltaY * (e.ctrlKey ? 0.0006 : 0.0015))
      zoom.current = THREE.MathUtils.clamp(zoom.current * factor, 0.12, 3)

      const rect = el.getBoundingClientRect()
      zoomAnchor.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      zoomAnchor.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
      zoomAnchor.current.age = 0
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [gl])

  // --- map-style panning ----------------------------------------------------
  useEffect(() => {
    const el = gl.domElement
    const right = new THREE.Vector3()
    const up = new THREE.Vector3()
    let dragging = false
    let lastX = 0
    let lastY = 0

    // Orbiting is the default gesture; panning is opt-in with the modifier key
    // (or a middle-drag, which is what a mouse without a free hand has).
    const wantsPan = (e) => e.button === 1 || e.ctrlKey || e.metaKey

    // Capture phase, so enableRotate is settled before OrbitControls sees the
    // same pointerdown and decides whether to start rotating.
    const onDown = (e) => {
      if (!wantsPan(e)) {
        if (controls.current) controls.current.enableRotate = true
        orbitAge.current = 0
        return
      }
      if (controls.current) controls.current.enableRotate = false
      dragging = true
      lastX = e.clientX
      lastY = e.clientY
      el.style.cursor = 'grabbing'
      el.setPointerCapture?.(e.pointerId)
    }

    // Advertise the mode: the cursor turns into an open hand while the modifier
    // is down, so panning is discoverable rather than a hidden gesture.
    const onKey = (e) => {
      if (dragging) return
      el.style.cursor = e.ctrlKey || e.metaKey ? 'grab' : ''
    }

    const onMove = (e) => {
      if (!dragging) {
        // A held button we did not claim is OrbitControls rotating.
        if (e.buttons) orbitAge.current = 0
        return
      }
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      lastX = e.clientX
      lastY = e.clientY

      // Pixels to world units at the distance we are currently orbiting from,
      // so a grabbed point tracks the cursor instead of sliding.
      const perPixel =
        (2 * distance.current * Math.tan((camera.fov * Math.PI) / 360)) / el.clientHeight
      right.setFromMatrixColumn(camera.matrixWorld, 0)
      up.setFromMatrixColumn(camera.matrixWorld, 1)
      pan.current.addScaledVector(right, -dx * perPixel)
      pan.current.addScaledVector(up, dy * perPixel)
      // Bounded, so the brain can never be dragged off screen and lost.
      if (pan.current.length() > baseDistance * 0.75) {
        pan.current.setLength(baseDistance * 0.75)
      }
    }

    const onUp = (e) => {
      dragging = false
      el.style.cursor = ''
      el.releasePointerCapture?.(e.pointerId)
      if (controls.current) controls.current.enableRotate = true
    }

    el.addEventListener('pointerdown', onDown, { capture: true })
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKey)
    // Middle-drag would otherwise trigger the browser's autoscroll.
    const noAuxScroll = (e) => e.button === 1 && e.preventDefault()
    el.addEventListener('mousedown', noAuxScroll)
    return () => {
      el.removeEventListener('pointerdown', onDown, { capture: true })
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('mousedown', noAuxScroll)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
    }
  }, [gl, camera, baseDistance])

  // --- touch: pinch to zoom, two-finger drag to pan -------------------------
  // One finger orbits, which OrbitControls already does. The second finger is the
  // modifier key a phone does not have: pinching is the wheel, and dragging two
  // fingers together is the ctrl-drag. Both feed the same zoom multiplier and pan
  // offset as the mouse gestures, so the rig's every-frame damping cannot undo them.
  useEffect(() => {
    const el = gl.domElement
    const touches = new Map()
    const right = new THREE.Vector3()
    const up = new THREE.Vector3()
    let startSpread = 0
    let startZoom = 1
    let lastMid = null

    const pair = () => [...touches.values()]
    const spread = () => {
      const [a, b] = pair()
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    const midpoint = () => {
      const [a, b] = pair()
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
    }

    const onDown = (e) => {
      if (e.pointerType !== 'touch') return
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (touches.size !== 2) return
      startSpread = spread()
      startZoom = zoom.current
      lastMid = midpoint()
      // The gesture has stopped being an orbit the moment the second finger lands.
      if (controls.current) controls.current.enableRotate = false
    }

    const onMove = (e) => {
      if (e.pointerType !== 'touch' || !touches.has(e.pointerId)) return
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (touches.size !== 2) return

      const now = spread()
      if (startSpread > 8 && now > 8) {
        // Fingers apart means closer, so the ratio is inverted against distance.
        zoom.current = THREE.MathUtils.clamp((startZoom * startSpread) / now, 0.12, 3)
      }

      const mid = midpoint()
      if (lastMid) {
        const dx = mid.x - lastMid.x
        const dy = mid.y - lastMid.y
        const perPixel =
          (2 * distance.current * Math.tan((camera.fov * Math.PI) / 360)) / el.clientHeight
        right.setFromMatrixColumn(camera.matrixWorld, 0)
        up.setFromMatrixColumn(camera.matrixWorld, 1)
        pan.current.addScaledVector(right, -dx * perPixel)
        pan.current.addScaledVector(up, dy * perPixel)
        if (pan.current.length() > baseDistance * 0.75) {
          pan.current.setLength(baseDistance * 0.75)
        }
      }
      lastMid = mid
    }

    const onUp = (e) => {
      if (e.pointerType !== 'touch') return
      touches.delete(e.pointerId)
      if (touches.size < 2) {
        lastMid = null
        startSpread = 0
        if (controls.current) controls.current.enableRotate = true
      }
    }

    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
    }
  }, [gl, camera, baseDistance])

  // Recentre: forget the pan and the wheel zoom. The rig damps back rather than
  // snapping, so it reads as the view settling instead of a cut.
  useEffect(() => {
    const unsub = useStore.subscribe((s, prev) => {
      if (s.recenterNonce !== prev.recenterNonce) {
        pan.current.set(0, 0, 0)
        zoom.current = 1
      }
    })
    return unsub
  }, [])

  useFrame((_, dt) => {
    const c = controls.current
    if (!c) return
    const {
      follow, playing, scale, stepIndex, progress, dwell, selectedNode,
      mobile: isMobile, dockOpen, fullscreen: isFullscreen,
    } = useStore.getState()

    angle.current = follow && scale === 'synapse' ? { phi: 1.42, theta: 0.34 } : null

    const prevDistance = distance.current
    orbitAge.current += dt

    if (enabled && follow && scale === 'brain') {
      const journey = useStore.getState().journey()
      const step = journey.steps[stepIndex]
      const space = getSpace('brain')
      const selected = selectedNode && NODES[selectedNode] ? NODES[selectedNode] : null

      if (selected) {
        // A clicked marker takes the camera to it directly. This overrides
        // following the signal until the selection is cleared.
        desired.set(...selected.pos)
      } else {
        // Track the head of the signal itself rather than the midpoint, so the
        // camera travels with the molecule instead of watching from a fixed spot.
        const curve = makeArc(NODES[step.from].pos, NODES[step.to].pos)
        const head = curve.getPointAt(THREE.MathUtils.clamp(progress, 0, 1))
        desired.copy(head)
      }

      // Atlas coordinates are local to the rotated brain group, so a raw copy
      // would aim the camera a little to one side of the node it is framing.
      if (space && space.scale.x > 0.6) desired.applyMatrix4(space.matrixWorld)

      // Tighten in while a step is running, ease back out when it finishes; a
      // selected node gets its own close, steady framing.
      const span = new THREE.Vector3(...NODES[step.from].pos)
        .distanceTo(new THREE.Vector3(...NODES[step.to].pos))
      const wanted = selected
        ? baseDistance * 0.58
        : baseDistance * (playing ? 0.62 + Math.min(span, 4) * 0.075 : 0.92)

      // Broadside the step. A pathway running straight at the camera reads as a
      // dot that barely moves, so while a step plays the rig swings round until
      // the camera looks across the arc rather than along it and the signal
      // travels the width of the screen. Only the horizontal angle is steered —
      // the user's chosen height stays theirs — and of the two broadside views
      // we take whichever is nearer, so it is a short sweep and never a flip.
      // During the hold at a destination the current step is over, so the rig
      // spends the pause turning towards the hop about to happen — by the time
      // the signal sets off again the camera is already broadside to it.
      // Skipped while a node is selected: swinging the view would fight the
      // framing the click just asked for.
      const aimStep = dwell > 0 ? (journey.steps[stepIndex + 1] ?? step) : step
      if (!selected && playing && orbitAge.current > 2) {
        chord.set(...NODES[aimStep.to].pos).sub(from.set(...NODES[aimStep.from].pos))
        if (space && space.scale.x > 0.6) chord.transformDirection(space.matrixWorld)
        side.crossVectors(chord, WORLD_UP)
        // Degenerate for a near-vertical path — every angle is already broadside,
        // so there is nothing to correct and we leave the view alone.
        if (side.lengthSq() > 0.02) {
          side.normalize()
          view.copy(camera.position).sub(c.target)
          if (view.dot(side) < 0) side.negate()
          aimSph.setFromVector3(side)
          // Faster during the hold: the whole point of the pause is that the
          // turn lands inside it, rather than trailing into the next step.
          angle.current = { theta: aimSph.theta, lambda: dwell > 0 ? 2.4 : 0.9 }
        }
      }

      const lambda = 1.6
      target.set(
        damp(target.x, desired.x, lambda, dt),
        damp(target.y, desired.y, lambda, dt),
        damp(target.z, desired.z, lambda, dt),
      )
      distance.current = damp(distance.current, wanted * zoom.current, 1.4, dt)
    } else if (scale === 'synapse') {
      // The synapse spans roughly 5 units across and 4 tall, and the side panels
      // eat into the usable width just as they do in the brain view.
      const usable = Math.max(320, width - reserved)
      target.set(
        damp(target.x, 0, 2.5, dt),
        damp(target.y, 0.5, 2.5, dt),
        damp(target.z, 0, 2.5, dt),
      )
      distance.current = damp(
        distance.current,
        THREE.MathUtils.clamp((5200 / usable) * fit, 9, 20) * zoom.current,
        2.5,
        dt,
      )
    } else if (enabled) {
      target.set(
        damp(target.x, 0, 2, dt),
        damp(target.y, -0.15, 2, dt),
        damp(target.z, 0, 2, dt),
      )
      distance.current = damp(distance.current, baseDistance * zoom.current, 2, dt)
    }

    // Zoom-to-cursor. The distance damps in over several frames, so instead of
    // one jump at wheel time we correct the pan every frame by however much the
    // distance actually moved: the world point under the cursor sits at
    // `aim + right*x*halfW + up*y*halfH`, and scaling the distance by f scales
    // that offset by f too, so shifting the aim by (1 - f) * offset pins it.
    // Recomputed from the live distance each frame, so it self-corrects.
    zoomAnchor.current.age += dt
    const f = prevDistance > 0 ? distance.current / prevDistance : 1
    if (zoomAnchor.current.age < 0.5 && Math.abs(f - 1) > 1e-5) {
      const halfH = prevDistance * Math.tan((camera.fov * Math.PI) / 360)
      camRight.setFromMatrixColumn(camera.matrixWorld, 0)
      camUp.setFromMatrixColumn(camera.matrixWorld, 1)
      pan.current.addScaledVector(camRight, (1 - f) * zoomAnchor.current.x * halfH * camera.aspect)
      pan.current.addScaledVector(camUp, (1 - f) * zoomAnchor.current.y * halfH)
      if (pan.current.length() > baseDistance * 0.75) {
        pan.current.setLength(baseDistance * 0.75)
      }
    }

    // The user's pan rides on top of whatever target the rig just computed, the
    // same way their wheel zoom rides on top of the computed distance. Derived
    // into `aimed` rather than added to `target`, which is damped and persists —
    // folding it in would re-add the offset on every frame.
    aimed.copy(target).add(pan.current)

    // The side panels take width from the brain and the rig answers by sitting
    // further back. The docked bar takes height, and on a phone it takes a lot of
    // it — half the screen with the controls open. Backing off does not help there,
    // because the bottom of the frame is covered rather than narrowed: what is
    // needed is to aim below the model so it rides up into the part still visible.
    if (isMobile && !isFullscreen) {
      const covered = dockOpen ? 0.46 : 0.08
      const worldHalfHeight = distance.current * Math.tan((camera.fov * Math.PI) / 360)
      camUp.setFromMatrixColumn(camera.matrixWorld, 1)
      aimed.addScaledVector(camUp, -worldHalfHeight * covered)
    }

    // Preserve the user's orbit angle, override only target + distance.
    offset.copy(camera.position).sub(c.target)
    spherical.setFromVector3(offset)
    let nextPhi = spherical.phi
    let nextTheta = spherical.theta
    if (angle.current) {
      const { phi, theta, lambda = 1.3 } = angle.current
      if (phi != null) nextPhi = damp(nextPhi, phi, lambda, dt)
      if (theta != null) {
        // Theta is an angle, so damping it raw can send the camera the long way
        // round; rebase the goal into the turn nearest where we already are.
        let goal = theta
        const turns = Math.round((nextTheta - goal) / (Math.PI * 2))
        goal += turns * Math.PI * 2
        nextTheta = damp(nextTheta, goal, lambda, dt)
      }
    }
    spherical.set(distance.current, nextPhi, nextTheta)
    offset.setFromSpherical(spherical)

    c.target.copy(aimed)
    camera.position.copy(aimed).add(offset)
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
