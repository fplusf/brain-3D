import * as THREE from 'three'

// Half-axes of the cerebrum ellipsoid: width, height, length
const A = 1.22, B = 1.1, C = 1.72

// Layered sines standing in for gyri, plus a longitudinal fissure at x=0.
function shapeCerebrum(n, out, detail) {
  let x = n.x * A, y = n.y * B, z = n.z * C

  // frontal pole narrows more sharply than the occipital pole
  const front = Math.max(0, z / C)
  const back = Math.max(0, -z / C)
  x *= 1 - 0.3 * front * front - 0.2 * back * back
  y *= 1 - 0.16 * front * front

  // temporal lobes flare outward and downward, forward of centre
  const temporal =
    Math.exp(-Math.pow((y + 0.5) / 0.42, 2)) * Math.exp(-Math.pow((z - 0.15) / 0.95, 2))
  x *= 1 + 0.26 * temporal
  y -= 0.12 * temporal

  // ventral surface flattens where the brain rests on the skull base
  const under = Math.max(0, -(y + 0.45))
  y += under * 0.45

  // gyri only carry at high tessellation; the coarse wireframe copy stays smooth
  const gyri = detail
    ? 0.026 * Math.sin(16 * x) * Math.sin(14 * z) +
      0.021 * Math.sin(15 * y + 2.1) * Math.sin(17 * z) +
      0.015 * Math.sin(21 * x + 1.3) * Math.sin(18 * y)
    : 0

  const fissureDepth = Math.max(0, Math.min(1, (y + 0.2) / 0.55))
  const fissure = -0.16 * Math.exp(-(x * x) / 0.012) * fissureDepth

  const scale = 1 + gyri + fissure
  out.set(x * scale, y * scale, z * scale)
}

// Deforming a 50k-vertex icosphere is not free, and the scene unmounts every
// time the user leaves Explore — so build each variant once for the session.
const cache = new Map()
function cached(key, build) {
  if (!cache.has(key)) cache.set(key, build())
  return cache.get(key)
}

export const cerebrum = (detail) => cached(`cerebrum-${detail}`, () => makeCerebrum(detail))
export const cerebellum = (detail) => cached(`cerebellum-${detail}`, () => makeCerebellum(detail))
export const brainstem = (detail) => cached(`brainstem-${detail}`, () => makeBrainstem(detail))

export function makeCerebrum(detail = true) {
  const geo = new THREE.IcosahedronGeometry(1, detail ? 30 : 11)
  const pos = geo.attributes.position
  const n = new THREE.Vector3()
  const out = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    n.fromBufferAttribute(pos, i).normalize()
    shapeCerebrum(n, out, detail)
    pos.setXYZ(i, out.x, out.y, out.z)
  }
  geo.computeVertexNormals()
  return geo
}

export function makeCerebellum(detail = true) {
  const geo = new THREE.IcosahedronGeometry(1, detail ? 18 : 8)
  const pos = geo.attributes.position
  const n = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    n.fromBufferAttribute(pos, i).normalize()
    // tight horizontal folia are the cerebellum's signature
    const ridges = detail ? 0.045 * Math.sin(30 * n.y) + 0.018 * Math.sin(11 * n.x) : 0
    const s = 1 + ridges
    pos.setXYZ(i, n.x * 0.78 * s, n.y * 0.42 * s, n.z * 0.52 * s)
  }
  geo.translate(0, -0.82, -1.12)
  geo.computeVertexNormals()
  return geo
}

export function makeBrainstem(detail = true) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.35, -0.18),
    new THREE.Vector3(0, -0.8, -0.3),
    new THREE.Vector3(0, -1.25, -0.32),
    new THREE.Vector3(0, -1.62, -0.26),
  ])
  return new THREE.TubeGeometry(curve, detail ? 40 : 14, 0.13, detail ? 18 : 10, false)
}

// Pathways bow outward from the brain's centre so overlapping routes stay legible.
export function makeArc(from, to, lift = 0.34) {
  const a = new THREE.Vector3(...from)
  const b = new THREE.Vector3(...to)
  const mid = a.clone().add(b).multiplyScalar(0.5)
  const outward = mid.clone().normalize().multiplyScalar(mid.length() * lift + 0.18)
  mid.add(outward)
  return new THREE.CatmullRomCurve3([a, mid, b])
}

let glowTexture = null
export function getGlowTexture() {
  if (glowTexture) return glowTexture
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.25, 'rgba(255,255,255,0.55)')
  g.addColorStop(0.6, 'rgba(255,255,255,0.12)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  glowTexture = new THREE.CanvasTexture(canvas)
  return glowTexture
}
