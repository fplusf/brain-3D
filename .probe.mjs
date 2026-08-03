// For every brain node: is it inside the reshaped cortex, and by how much?
// Ray-cast the node's direction against the mesh triangles.
import * as THREE from 'three'
import { makeCerebrum } from '/Users/farrukh/Documents/Programming/Projects/Business/brain-3D/src/scene/geometry.js'
import { NODES } from '/Users/farrukh/Documents/Programming/Projects/Business/brain-3D/src/data/atlas.js'

const geo = makeCerebrum(true)
const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))
const ray = new THREE.Raycaster()
ray.firstHitOnly = false

for (const [id, node] of Object.entries(NODES)) {
  if (node.group !== 'brain') continue
  const p = new THREE.Vector3(...node.pos)
  const dir = p.clone().normalize()
  ray.set(new THREE.Vector3(0, 0, 0), dir)
  const hits = ray.intersectObject(mesh)
  const surface = hits.length ? hits[hits.length - 1].distance : NaN
  const d = surface - p.length()
  console.log(
    `${d >= 0 ? ' ' : '!'} ${id.padEnd(14)} r=${p.length().toFixed(2)}  surface=${surface.toFixed(2)}  margin=${d.toFixed(2)}`,
  )
}
