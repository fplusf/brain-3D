import { NODES } from '../data/atlas'
import { GLYPH_TINT } from './glyphPaths'

export const RADIUS = { brain: 0.085, body: 0.1, external: 0.12 }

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
