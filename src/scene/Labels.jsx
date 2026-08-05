import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { PATHS, MOLECULE_PATHS } from './glyphPaths'
import { getLivePosition, getSpace } from './labelBus'

// The label DOM lives outside the Canvas — react-dom's createPortal does not
// escape r3f's reconciler, so anything rendered inside is built in the THREE
// namespace. Instead the two halves meet through this registry: the layer
// registers elements, the projector writes transforms straight onto them.
const labelEls = new Map()

export function LabelLayer({ items }) {
  return (
    <div className="labels">
      {items.map((item) => (
        <div
          key={item.id}
          ref={(el) => {
            if (el) labelEls.set(item.id, el)
            else labelEls.delete(item.id)
          }}
          className={`node-label ${item.active ? 'is-active' : ''} ${item.kind ? `node-label--${item.kind}` : ''} ${item.preview ? 'has-preview' : ''}`}
          style={labelStyle(item)}
        >
          <span className="node-label__row">
            {item.icon && <GlyphSvg name={item.icon} />}
            <span className="node-label__text">{item.text}</span>
          </span>
          {item.preview && <span className="node-label__preview">{item.preview}</span>}
        </div>
      ))}
    </div>
  )
}

// --tint dresses the chip (border, glow, stream fill) and follows the journey or
// the molecule; --glyph colours only the mark, and is the mark's own meaning —
// sun yellow, threat red. They are separate so a chip can be lit by the journey
// while its icon still says what it points at.
function labelStyle(item) {
  if (!item.tint && !item.glyphTint) return undefined
  const style = {}
  if (item.tint) style['--tint'] = item.tint
  if (item.glyphTint) style['--glyph'] = item.glyphTint
  return style
}

// The label's icon is drawn from the same path data as the 3D marker's texture,
// so the chip and the thing it points at always carry the same mark.
function GlyphSvg({ name, size = 13 }) {
  const paths = PATHS[name] ?? MOLECULE_PATHS[name]
  if (!paths) return null
  return (
    <svg
      className="node-label__icon"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  )
}

export function LabelProjector({ items }) {
  const v = useMemo(() => new THREE.Vector3(), [])
  const edge = useMemo(() => new THREE.Vector3(), [])
  const camUp = useMemo(() => new THREE.Vector3(), [])

  useFrame(({ camera, size }) => {
    // Column 1 of the camera's world matrix is its local Y — screen-vertical,
    // which is what "below" has to mean once the user has orbited.
    camUp.setFromMatrixColumn(camera.matrixWorld, 1)

    for (const item of items) {
      const el = labelEls.get(item.id)
      if (!el) continue

      const live = item.live ? getLivePosition(item.id) : null
      if (item.live && !live) { el.style.opacity = '0'; continue }
      if (live) v.copy(live)
      else v.set(item.position[0], item.position[1], item.position[2])

      // Both the authored positions and the live ones are local to the scale
      // group that draws them, and the brain group is rotated — so lift them
      // into world space before projecting, or every chip sits off to one side.
      const space = getSpace(item.space ?? 'brain')
      if (space) {
        // Mid cross-fade the outgoing group is scaled towards nothing, which
        // would drag its labels into a pile at the origin. Hold them back until
        // their scale has arrived.
        if (space.scale.x < 0.6) { el.style.opacity = '0'; continue }
        v.applyMatrix4(space.matrixWorld)
      }

      // How far below the anchor to sit, measured in pixels rather than world
      // units: project a point one marker-radius up and use the screen distance.
      // That keeps the gap constant however far the camera is, so the label never
      // drifts away from — or overlaps — the thing it belongs to.
      let gap = 12
      if (item.below) {
        edge.copy(v).addScaledVector(camUp, item.below).project(camera)
      }

      v.project(camera)
      if (item.below) {
        // The marker's own on-screen half-height, so the gap tracks how big the
        // marker currently looks. Bounded because the raw value runs away when
        // the camera is close: a label three marker-widths adrift stops reading
        // as belonging to the thing above it, which is the whole point of
        // putting it underneath.
        const px = Math.abs(edge.y - v.y) * 0.5 * size.height
        gap = Math.min(24, Math.max(9, px)) + 4
      }
      const behind = v.z > 1
      el.style.opacity = behind ? '0' : '1'
      if (behind) continue
      const x = (v.x * 0.5 + 0.5) * size.width
      const y = (-v.y * 0.5 + 0.5) * size.height
      // Held inside the viewport. A chip is centred on the thing it names, so one
      // near an edge hangs half off screen — barely noticeable on a wide window
      // and unreadable on a phone, where a name is often wider than the margin it
      // has to sit in. Nudging it back in costs a few pixels of accuracy and keeps
      // the word legible; the marker it belongs to is directly above it either way.
      const half = el.offsetWidth / 2
      const clamped = size.width > half * 2 + 12
        ? Math.min(Math.max(x, half + 6), size.width - half - 6)
        : x
      // translate(-50%, 0) anchors the label's top edge, so it hangs below.
      el.style.transform = `translate(-50%, 0) translate(${clamped}px, ${y + gap}px)`
    }
  })

  return null
}
