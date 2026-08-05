import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { NODES } from '../data/atlas'
import { useStore } from '../store'
import { getGlowTexture } from './geometry'
import { getGlyphTexture } from './glyphs'
import { GLYPH_TINT } from './glyphPaths'

const RADIUS = { brain: 0.085, body: 0.1, external: 0.12 }

// Labels are anchored to the marker's centre and pushed below it in screen space
// by the projector, so the gap stays constant at any zoom and the label is always
// directly beneath the thing it names.
export function labelItems(step, selectedNode, hoveredNode, previewOnSelect = false) {
  const items = []
  for (const [id, node] of Object.entries(NODES)) {
    const active = id === step?.from || id === step?.to
    if (!active && id !== selectedNode && id !== hoveredNode) continue
    items.push({
      id,
      text: node.name,
      icon: node.icon,
      glyphTint: GLYPH_TINT[node.icon],
      active,
      position: node.pos,
      below: RADIUS[node.group] * 1.9,
      // Only the thing the cursor is actually over gets its description —
      // a step's active endpoints and the clicked node stay plain name chips,
      // otherwise every label on screen would carry a paragraph at once.
      // Touch has no hover, so there the tap stands in for it: the selected node
      // is the one thing the user has pointed at, and it gets the description.
      preview: id === hoveredNode || (previewOnSelect && id === selectedNode)
        ? node.short
        : null,
    })
  }
  return items
}

function Node({ id, node, state, tint }) {
  const core = useRef()
  const glow = useRef()
  const glyph = useRef()
  const selectNode = useStore((s) => s.selectNode)
  const hoverNode = useStore((s) => s.hoverNode)
  const recenter = useStore((s) => s.recenter)

  const active = state === 'source' || state === 'target'
  const base = RADIUS[node.group]
  const texture = getGlyphTexture(node.icon)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const pulse = active ? 1 + 0.16 * Math.sin(t * 4.5) : 1
    const focus = state === 'idle' ? 0.8 : 1.25
    if (core.current) core.current.scale.setScalar(pulse * focus)
    if (glow.current) {
      glow.current.scale.setScalar(base * (active ? 13 + 2.4 * Math.sin(t * 4.5) : 7))
    }
    // A sprite, so the icon stays legible from any angle — one that turns edge-on
    // is no more describable than a dot. Kept small: it marks a point, it is not
    // a button.
    const marker = base * (active ? 3.3 + 0.22 * Math.sin(t * 4.5) : state === 'idle' ? 2.1 : 2.8)
    if (glyph.current) glyph.current.scale.setScalar(marker)
  })

  // The glow says "this step is happening now" — that is what the journey tint is
  // for. The mark itself says what the thing is, so it keeps its own colour
  // whatever the journey; otherwise the sun goes red mid-stress-journey.
  const color = active ? tint : node.group === 'brain' ? '#8fb4ff' : '#7fe3d0'
  const glyphColor = GLYPH_TINT[node.icon] ?? color
  const dim = state === 'idle' ? 0.42 : 1

  return (
    <group position={node.pos}>
      <sprite ref={glow}>
        <spriteMaterial
          map={getGlowTexture()}
          color={color}
          transparent
          opacity={active ? 0.7 : 0.22}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      {texture && (
        <sprite ref={glyph}>
          <spriteMaterial
            map={texture}
            color={glyphColor}
            transparent
            opacity={dim}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      )}

      {/* Kept as the hit target: a sphere is far easier to click than a sprite. */}
      <mesh
        ref={core}
        onClick={(e) => {
          e.stopPropagation()
          selectNode(id)
          // Clicking a marker settles the view back onto the model rather than
          // flying at the node: the pan and wheel zoom are dropped, and the rig
          // frames the whole brain again. The click is "tell me what this is",
          // not "take me there".
          recenter()
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          hoverNode(id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          hoverNode(null)
          document.body.style.cursor = 'auto'
        }}
      >
        <sphereGeometry args={[base * 1.5, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

export default function Nodes({ step, tint }) {
  const selectedNode = useStore((s) => s.selectedNode)
  const hoveredNode = useStore((s) => s.hoveredNode)

  return (
    <group>
      {Object.entries(NODES).map(([id, node]) => {
        let state = 'idle'
        if (id === step?.from) state = 'source'
        else if (id === step?.to) state = 'target'
        else if (id === selectedNode || id === hoveredNode) state = 'highlight'
        return <Node key={id} id={id} node={node} state={state} tint={tint} />
      })}
    </group>
  )
}
