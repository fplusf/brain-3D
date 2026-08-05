import * as THREE from 'three'

// An adult brain measures roughly 167 × 140 × 93 mm (length × width × height),
// which fixes the bounding box: half-length 1.78, half-width 1.49, half-height
// 0.99 in scene units.
//
// The box was never the problem, though. Every earlier version deformed a single
// ellipsoid, and a single ellipsoid has one continuous outline — so the brain
// read as a loaf no matter how the fissures were carved into it. A real cerebrum
// in profile is two masses: a dorsal body (frontal, parietal, occipital) with a
// temporal lobe slung below and lateral to it on each side. The step between them
// IS the Sylvian fissure, the landmark that makes a lateral view legible as a
// brain at all.
//
// So the cerebrum is built as a union of those parts. Each is star-shaped about
// the origin along any ray, so taking the largest ray-hit distance over the set
// unions them, and a soft max rounds the join instead of leaving a hard crease.
const B = 0.99, C = 1.78

// Dorsal body. Its crown sits at y = 0.99 (the vertex) and its underside at
// y = −0.47, which is about where the orbital surface of the frontal lobe and the
// tentorial surface of the occipital lobe actually sit — well above the bottom of
// the brain. The temporal lobes supply everything below that.
const BODY = { cx: 0, cy: 0.26, cz: -0.06, rx: 1.30, ry: 0.73, rz: 1.72 }

// Temporal lobe, right side; mirrored by evaluating it against |x|. Its pole
// reaches z = 0.86 — roughly 45 mm behind the frontal pole, as in a real brain —
// and its floor at y = −0.82 is the lowest part of the cerebrum. Pushing it out
// to |x| = 1.40 is what puts the widest point of the brain at the temporo-
// parietal level rather than at the crown. It overlaps the body generously: with
// less overlap the union left a waist deep enough that the brain read as two
// stacked ellipsoids rather than one mass with a fissure across it.
const TEMPORAL = { cx: 0.72, cy: -0.30, cz: -0.14, rx: 0.68, ry: 0.52, rz: 1.00 }

// Frontal lobe, carrying the orbital surface. Without it the body ellipsoid's
// underside swept up toward the frontal pole and the front of the brain looked
// sliced off from below; in a real brain the orbital surface is close to level,
// running forward some 40 mm above the floor of the temporal lobe. The step
// between the two — orbital surface above, temporal pole below and behind it — is
// the notch that reads as the front of a brain in profile.
const FRONTAL = { cx: 0, cy: 0.10, cz: 0.75, rx: 1.10, ry: 0.62, rz: 1.00 }

// Distance from the origin, along unit direction n, to the far surface of an
// ellipsoid — i.e. where a ray from the centre of the brain leaves that part.
// Negative when the ray misses the part altogether, so it loses every max().
function rayHit(nx, ny, nz, e) {
  const ax = nx / e.rx, ay = ny / e.ry, az = nz / e.rz
  const bx = e.cx / e.rx, by = e.cy / e.ry, bz = e.cz / e.rz
  const a = ax * ax + ay * ay + az * az
  const b = -2 * (ax * bx + ay * by + az * bz)
  const c = bx * bx + by * by + bz * bz - 1
  const disc = b * b - 4 * a * c
  if (disc <= 0) return -1
  return (-b + Math.sqrt(disc)) / (2 * a)
}

// Polynomial soft max: a fillet of width k where the two parts meet.
function smax(a, b, k) {
  const h = clamp01(0.5 + (0.5 * (a - b)) / k)
  return a * h + b * (1 - h) + k * h * (1 - h)
}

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
  // Union of the parts. The temporal lobe is evaluated against |x| so one
  // definition serves both hemispheres, which keeps the radius even in x — and
  // therefore keeps the result symmetric when the signed direction is scaled by it.
  const rBody = smax(rayHit(n.x, n.y, n.z, BODY), rayHit(n.x, n.y, n.z, FRONTAL), 0.22)
  const rTemp = rayHit(Math.abs(n.x), n.y, n.z, TEMPORAL)
  const r = smax(rBody, rTemp, 0.30)

  let x = n.x * r, y = n.y * r, z = n.z * r

  const front = clamp01(z / C)
  const back = clamp01(-z / C)

  // The frontal lobes converge toward the midline; the occipital pole narrows
  // harder still and tucks down over the cerebellum, so the back of the brain in
  // profile slopes rather than ending on a vertical face.
  x *= 1 - 0.14 * front ** 2.2 - 0.16 * back ** 2.2
  // The occipital lobe both narrows and shortens vertically as it runs back, so
  // the pole comes to a blunt point at about mid-height with the cerebellum
  // tucked under it. Without the vertical taper the back of the brain ended on a
  // tall convex wall, which is the one thing a lateral view makes obvious.
  y *= 1 - 0.16 * back ** 1.7
  y -= 0.22 * back ** 2.4

  // Only the lateral surfaces get the fissures — carving them across the
  // midline would slice the brain in half.
  const lat = clamp01((Math.abs(x) / 1.15) ** 1.5)

  // Sylvian fissure. Rather than positioning it by hand, read it off the union:
  // it runs exactly where the two parts trade places, because that seam is what
  // the fissure is. Windowed to fade out behind the temporal lobe, where in a
  // real brain the temporal cortex merges continuously into the parietal.
  const seam = gauss((rBody - rTemp) / 0.070)
  const sylvian = seam * lat * gauss(Math.max(0, (-0.55 - z) / 0.5))

  // Central sulcus: crosses the dorsal surface obliquely, sitting further back
  // near the vertex and running forward as it descends toward the Sylvian
  // fissure. It is the boundary between the frontal and parietal lobes.
  const zCentral = -0.20 + 0.62 * clamp01(y / B)
  const central = gauss((z - zCentral) / 0.10) * clamp01((y + 0.05) / 0.45)

  // Parieto-occipital sulcus: shallower, near-vertical, and much further back.
  const parietoOcc = gauss((z + 1.28) / 0.09) * clamp01((y + 0.1) / 0.5)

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
    gyri = 0.05 * (ridge * ridge - 0.34)
  }

  const scale = 1 + gyri - 0.075 * sylvian - 0.05 * central - 0.035 * parietoOcc - 0.10 * fissure
  out.set(x * scale, y * scale, z * scale)

  // The inferior surface of the temporal lobe is flat where it rests on the floor
  // of the middle cranial fossa, so soften the ellipsoid's rounded underside
  // there. Only there: a flat clamp across the whole base gave the brain a slab
  // for a bottom, and the orbital surface under the frontal lobe genuinely does
  // sit some 40 mm above the temporal floor.
  const floor = -0.80 + 0.30 * front ** 2.2 + 0.34 * back ** 1.8
  if (out.y < floor) out.y = floor + (out.y - floor) * 0.45
}

// Deforming a 50k-vertex icosphere is not free, and the scene unmounts every
// time the user leaves Explore — so build each variant once for the session.
const cache = new Map()
function cached(key, build) {
  if (!cache.has(key)) cache.set(key, build())
  return cache.get(key)
}

// Three levels, because the style asks three different things of the same shape:
//   'fine'   — every gyrus, for the surface itself
//   'net'    — coarse and unfolded, for the abstract polygon net drawn over it
//   'smooth' — dense but unfolded, for the glow shells. Blowing the folded mesh
//              up by 5% to make a halo turns every gyrus into its own outline and
//              the brain ends up wrapped in tangled yarn; the halo needs the
//              silhouette without the folding.
const SUBDIVISIONS = {
  cerebrum: { fine: 48, smooth: 28, net: 8 },
  cerebellum: { fine: 26, smooth: 18, net: 3 },
  brainstem: { fine: [64, 22], smooth: [40, 18], net: [12, 7] },
}

export const cerebrum = (level) => cached(`cerebrum-${level}`, () => makeCerebrum(level))
export const cerebellum = (level) => cached(`cerebellum-${level}`, () => makeCerebellum(level))
export const brainstem = (level) => cached(`brainstem-${level}`, () => makeBrainstem(level))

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

export function makeCerebrum(level = 'fine') {
  const detail = level === 'fine'
  const geo = weldSphere(new THREE.IcosahedronGeometry(1, SUBDIVISIONS.cerebrum[level]))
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
export function makeCerebellum(level = 'fine') {
  const detail = level === 'fine'
  const geo = weldSphere(new THREE.IcosahedronGeometry(1, SUBDIVISIONS.cerebellum[level]))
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
    pos.setXYZ(i, n.x * 0.84 * s, n.y * 0.40 * s * (1 - 0.22 * top), n.z * 0.52 * s)
  }
  // Tucked up under the occipital lobe rather than hung off the back of it: its
  // crown at y = −0.32 meets the tentorial surface of the reshaped cerebrum, its
  // floor at −1.10 is the lowest point of the brain (a little below the temporal
  // lobes, as in life), and its posterior surface at z = −1.54 stays inside the
  // occipital pole at −1.80, so the cerebrum overhangs it rather than the other
  // way round.
  geo.translate(0, -0.72, -1.02)
  geo.computeVertexNormals()
  return geo
}

// Midbrain, a pronounced pons bulge, then a tapering medulla. A constant-radius
// tube is the one thing a brainstem is definitely not.
export function makeBrainstem(level = 'fine') {
  const [segments, radials] = SUBDIVISIONS.brainstem[level]
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.26, -0.10),
    new THREE.Vector3(0, -0.60, -0.20),
    new THREE.Vector3(0, -1.00, -0.24),
    new THREE.Vector3(0, -1.35, -0.19),
    new THREE.Vector3(0, -1.60, -0.14),
  ])
  const geo = new THREE.TubeGeometry(curve, segments, 0.135, radials, false)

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
  const span = a.distanceTo(b)
  // The 0.18 floor is tuned for long, cross-brain hops, where the bow needs a
  // minimum to read as an arc at all. Capped to half the hop's own length so
  // a short adjacent step (hypothalamus -> pituitary) never bows out further
  // than the whole hop itself, which is what turned it into a wide loop.
  const bow = Math.min(mid.length() * lift + 0.18, span * 0.5)
  const outward = mid.clone().normalize().multiplyScalar(bow)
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
