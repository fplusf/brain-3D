import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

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
          className={`node-label ${item.active ? 'is-active' : ''}`}
        >
          {item.text}
        </div>
      ))}
    </div>
  )
}

export function LabelProjector({ items }) {
  const v = useMemo(() => new THREE.Vector3(), [])

  useFrame(({ camera, size }) => {
    for (const item of items) {
      const el = labelEls.get(item.id)
      if (!el) continue
      v.set(item.position[0], item.position[1], item.position[2]).project(camera)
      const behind = v.z > 1
      el.style.opacity = behind ? '0' : '1'
      if (behind) continue
      const x = (v.x * 0.5 + 0.5) * size.width
      const y = (-v.y * 0.5 + 0.5) * size.height
      el.style.transform = `translate(-50%, -100%) translate(${x}px, ${y}px)`
    }
  })

  return null
}
