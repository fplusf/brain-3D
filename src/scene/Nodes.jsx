import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { NODES } from '../data/atlas'
import { useStore } from '../store'
import { getGlowTexture } from './geometry'

const RADIUS = { brain: 0.085, body: 0.1, external: 0.12 }

export function labelItems(step, selectedNode, hoveredNode) {
  const items = []
  for (const [id, node] of Object.entries(NODES)) {
    const active = id === step?.from || id === step?.to
    if (!active && id !== selectedNode && id !== hoveredNode) continue
    const r = RADIUS[node.group]
    items.push({
      id,
      text: node.name,
      active,
      position: [node.pos[0], node.pos[1] + r + 0.22, node.pos[2]],
    })
  }
  return items
}

function Node({ id, node, state, tint }) {
  const core = useRef()
  const glow = useRef()
  const selectNode = useStore((s) => s.selectNode)
  const hoverNode = useStore((s) => s.hoverNode)

  const active = state === 'source' || state === 'target'
  const base = RADIUS[node.group]

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const pulse = active ? 1 + 0.16 * Math.sin(t * 4.5) : 1
    const focus = state === 'idle' ? 0.8 : 1.25
    if (core.current) core.current.scale.setScalar(pulse * focus)
    if (glow.current) {
      glow.current.scale.setScalar(base * (active ? 13 + 2.4 * Math.sin(t * 4.5) : 7))
    }
  })

  const color = active ? tint : node.group === 'brain' ? '#8fb4ff' : '#7fe3d0'
  const opacity = state === 'idle' ? 0.35 : 1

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

      <mesh
        ref={core}
        onClick={(e) => {
          e.stopPropagation()
          selectNode(id)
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
        <sphereGeometry args={[base, 24, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={active ? 2.6 : 0.7}
          transparent
          opacity={opacity}
          roughness={0.3}
        />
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
