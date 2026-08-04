import * as THREE from 'three'

// Half-axes of the cerebrum ellipsoid: width, height, length.
// Roughly the real proportions — a brain is markedly wider than it is tall,
// which the earlier 1.22 × 1.10 figures did not capture and which is most of why
// it read as an egg.
// An adult brain measures roughly 167 × 140 × 93 mm (length × width × height),
// so relative to half-length 1.78 the other two are 1.49 and 0.99. The previous
// 1.06 height was most of why the silhouette read as a loaf: a real cerebrum is
// distinctly low and wide.
const A = 1.49, B = 0.99, C = 1.78

// --- value noise -------------------------------------------------------------
// Gyri were previously a product of sines, which reads as a criss-cross grid
// because that is what it is. Domain-warped ridged noise instead: the ridges
// wander and branch, which is what cortical folding actually looks like.
// Deterministic and dependency-free, so the mesh is identical every build.
// Integer bit-mixing rather than the usual sin(dot(..)) * large trick, which is
// poorly distributed and leaves visible diagonal banding at low frequencies.
function hash3(i, j, k) {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

// Gradient noise with a quintic fade, not value noise with a smoothstep.
// Value noise is only C1 across a cell boundary, and since the surface normal is
// a derivative, those boundaries showed up as visible cell-sized blocks all over
// the cortex. Gradient noise is C2, so the normals come out smooth.
const gauss = (d) => Math.exp(-d * d)
const clamp01 = (v) => Math.max(0, Math.min(1, v))

const GRAD = [
  [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
  [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
  [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1],
]

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10)

function gnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  const xf = x - xi, yf = y - yi, zf = z - zi
  const u = fade(xf), v = fade(yf), w = fade(zf)
  const mix = (a, b, t) => a + (b - a) * t

  const corner = (i, j, k) => {
    const g = GRAD[(hash3(xi + i, yi + j, zi + k) * 12) | 0]
    return g[0] * (xf - i) + g[1] * (yf - j) + g[2] * (zf - k)
  }

  return mix(
    mix(
      mix(corner(0, 0, 0), corner(1, 0, 0), u),
      mix(corner(0, 1, 0), corner(1, 1, 0), u), v,
    ),
    mix(
      mix(corner(0, 0, 1), corner(1, 0, 1), u),
      mix(corner(0, 1, 1), corner(1, 1, 1), u), v,
    ),
    w,
  )
}

// Remapped to roughly 0..1 so the ridge maths below reads naturally.
const fbm = (x, y, z) => clamp01(
  0.5 + 0.72 * (
    0.74 * gnoise(x, y, z) +
    0.20 * gnoise(x * 2.1 + 5.2, y * 2.1 + 1.3, z * 2.1 + 9.1) +
    0.06 * gnoise(x * 4.3 + 2.8, y * 4.3 + 7.7, z * 4.3 + 3.4)
  ),
)


// The cerebrum, built from anatomical landmarks rather than a smooth blob.
// Each block below is one recognisable feature; comment them out one at a time
// and you can see which part of the silhouette it owns.
function shapeCerebrum(n, out, detail) {
  let x = n.x * A, y = n.y * B, z = n.z * C

  const front = Math.max(0, z / C)
  const back = Math.max(0, -z / C)

  // Frontal pole narrower and lower than the parietal crown; occipital pole
  // narrows harder still and tucks down over the cerebellum.
  x *= 1 - 0.26 * front ** 1.9 - 0.34 * back ** 1.8
  y *= 1 - 0.30 * front ** 1.8 - 0.30 * back ** 1.7

  // Widest across the parieto-temporal region, behind the midpoint.
  x *= 1 + 0.06 * gauss((z + 0.35) / 0.85)

  // The long axis is not level: the occipital end rides down, the frontal end up.
  y -= 0.17 * back ** 2.3
  y += 0.03 * front ** 2

  // The dorsal profile of a real brain is a long, shallow arch with its high
  // point behind the midline, not the dome of an ellipsoid. Flatten the crown and
  // shift its apex back.
  const dorsal = Math.max(0, y / B)
  y *= 1 - 0.11 * dorsal ** 2 * (0.55 + 0.45 * gauss((z - 0.85) / 1.1))

  // Only the lateral surfaces get the fissures — carving them across the
  // midline would slice the brain in half.
  const lat = Math.min(1, (Math.abs(x) / A) ** 1.8)

  // Sylvian fissure: the deepest landmark on the lateral surface. Low at the
  // temporal pole, angling upward as it runs back. Below it is the temporal lobe.
  const ySylv = -0.16 - 0.36 * (z / C)
  const zWin = gauss(Math.max(0, (z - 1.15) / 0.30)) * gauss(Math.max(0, (-0.82 - z) / 0.38))
  const sylvian = gauss((y - ySylv) / 0.10) * lat * zWin

  // Temporal lobe: a distinct lobe hanging below the fissure with a blunt
  // forward pole, rather than a bulge smeared along the side.
  const below = clamp01((ySylv - y) / 0.5)
  const temporal = below * zWin * gauss(Math.max(0, (-y - 0.88) / 0.30))
  // The flare tapers off toward the temporal pole — the lobe is widest under the
  // parietal region and comes to a rounded point at the front. Without the taper
  // it flared full-width right to the tip and the brain grew a shelf either side
  // of the frontal lobes, plainly visible head-on.
  x *= 1 + 0.20 * temporal * (1 - 0.65 * front ** 1.4)
  y -= 0.09 * temporal

  // Central sulcus: crosses the dorsal surface obliquely, running forward as it
  // descends toward the Sylvian fissure.
  const zCentral = -0.12 + 0.58 * Math.max(0, y / B)
  const central = gauss((z - zCentral) / 0.11) * clamp01((y + 0.1) / 0.45)

  // Longitudinal fissure between the hemispheres: the dorsal surface, and also
  // the full height of both poles, where in a real brain the two hemispheres are
  // separated right down to the base.
  const interhemi = Math.max(
    clamp01((y + 0.02) / 0.5),
    0.9 * clamp01((Math.abs(z) - 0.85) / 0.5),
  )
  // A slit, not a canyon: the two hemispheres meet almost flush, so the fissure
  // has to be narrow. At 0.075 it read from above as a valley wide enough to
  // drive down.
  const fissure = gauss(x / 0.048) * interhemi

  // Gyri carry only at high tessellation; the coarse wireframe copy stays smooth.
  let gyri = 0
  if (detail) {
    // Real gyri are ~10–15 mm across, which on this scale is a wavelength of
    // roughly 0.15 — broader than the 5.2 frequency was giving, which read as
    // cauliflower rather than as folded cortex.
    const w = 0.34 * fbm(x * 1.9 + 11.2, y * 1.9 + 3.1, z * 1.9 + 7.4)
    const g = fbm((x + w) * 4.4 + 1.7, (y + w) * 4.4 + 8.3, (z + w) * 4.4 + 2.9)
    // Ridges track the mid-level contour of the noise, so they wander and fork
    // instead of tiling. Squaring sharpens the sulci without deepening the gyri.
    const ridge = 1 - Math.abs(2 * g - 1)
    gyri = 0.055 * (ridge * ridge - 0.34)
  }

  const scale = 1 + gyri - 0.13 * sylvian - 0.05 * central - 0.10 * fissure
  out.set(x * scale, y * scale, z * scale)

  // Ventral surface flattens where the brain rests on the skull base. It is not
  // one plane: the orbital surface under the frontal lobe sits well above the
  // temporal floor, and the floor lifts again at the back where the tentorium
  // carries the occipital lobe over the cerebellum. A single flat clamp gave the
  // brain a slab for a base, visible from the front as a straight edge.
  const floor = -0.82 + 0.26 * front ** 1.6 + 0.22 * back ** 1.8 - 0.06 * gauss((z - 0.25) / 0.7)
  if (out.y < floor) out.y = floor + (out.y - floor) * 0.5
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

// IcosahedronGeometry is NOT indexed — every triangle carries its own three
// vertices — so computeVertexNormals() on it yields flat face normals and the
// whole brain renders faceted. That is why no amount of tuning the noise made the
// cortex look smooth: the folding was fine, the shading was the problem.
//
// Welding first also collapses ~111k duplicated vertices down to ~19k unique
// ones, so the displacement below runs six times over fewer points. Smoother and
// faster at once.
function weldSphere(geo) {
  const pos = geo.attributes.position
  const lookup = new Map()
  const verts = []
  const index = new Uint32Array(pos.count)

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    // The source is a pristine icosphere, so shared corners are bit-identical.
    // A light quantisation covers the handful that differ in the last few bits.
    const key = `${Math.round(x * 1e5)},${Math.round(y * 1e5)},${Math.round(z * 1e5)}`
    let id = lookup.get(key)
    if (id === undefined) {
      id = verts.length / 3
      lookup.set(key, id)
      verts.push(x, y, z)
    }
    index[i] = id
  }

  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  out.setIndex(new THREE.Uint32BufferAttribute(index, 1))
  return out
}

export function makeCerebrum(detail = true) {
  const geo = weldSphere(new THREE.IcosahedronGeometry(1, detail ? 48 : 12))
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

// Wider, flatter, and tucked up under the occipital lobe rather than dangling
// off the back of it. Two hemispheres split by the vermis, with the tight
// horizontal folia that are the cerebellum's signature.
export function makeCerebellum(detail = true) {
  const geo = weldSphere(new THREE.IcosahedronGeometry(1, detail ? 26 : 8))
  const pos = geo.attributes.position
  const n = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    n.fromBufferAttribute(pos, i).normalize()
    // Folia run transversely across the cerebellum — around the mediolateral
    // axis — so they have to be indexed by height and depth together. Shallower
    // than before: at 0.024 they rendered as concentric rings on a disc, which is
    // the one thing the cerebellum's fine parallel banding does not look like.
    const folia = detail
      ? 0.013 * Math.sin(30 * n.y + 7.0 * n.z) + 0.006 * Math.sin(13 * n.x + 0.7)
      : 0
    const vermis = -0.085 * gauss(n.x / 0.13)
    const s = 1 + folia + vermis
    // flattens where it meets the underside of the occipital lobe
    const top = Math.max(0, n.y)
    pos.setXYZ(i, n.x * 0.92 * s, n.y * 0.46 * s * (1 - 0.22 * top), n.z * 0.56 * s)
  }
  // Sits under the occipital lobe, which the reshaped cerebrum now tucks lower —
  // so the cerebellum follows it down and forward to stay covered by it.
  geo.translate(0, -0.80, -0.98)
  geo.computeVertexNormals()
  return geo
}

// Midbrain, a pronounced pons bulge, then a tapering medulla. A constant-radius
// tube is the one thing a brainstem is definitely not.
export function makeBrainstem(detail = true) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.26, -0.10),
    new THREE.Vector3(0, -0.60, -0.20),
    new THREE.Vector3(0, -1.00, -0.24),
    new THREE.Vector3(0, -1.35, -0.19),
    new THREE.Vector3(0, -1.60, -0.14),
  ])
  const geo = new THREE.TubeGeometry(curve, detail ? 64 : 18, 0.135, detail ? 22 : 10, false)

  // Sweep the radius along the axis. The pons also bulges forward more than
  // back, which is what gives the brainstem its profile from the side.
  const N = 160
  const axis = Array.from({ length: N + 1 }, (_, i) => curve.getPointAt(i / N))
  const pos = geo.attributes.position
  const v = new THREE.Vector3()
  const off = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    let best = 0, bestD = Infinity
    for (let k = 0; k <= N; k++) {
      const d = v.distanceToSquared(axis[k])
      if (d < bestD) { bestD = d; best = k }
    }
    const t = best / N
    const radius = 0.98 + 0.95 * gauss((t - 0.42) / 0.17) - 0.24 * Math.max(0, (t - 0.60) / 0.40)
    off.subVectors(v, axis[best]).multiplyScalar(radius)
    off.z += 0.075 * gauss((t - 0.44) / 0.16)
    pos.setXYZ(i, axis[best].x + off.x, axis[best].y + off.y, axis[best].z + off.z)
  }
  geo.computeVertexNormals()
  return geo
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
