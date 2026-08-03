import * as THREE from 'three'
import { PATHS, MOLECULE_PATHS, MOLECULE_GLYPH } from './glyphPaths'

// Canvas textures for the markers in the 3D scene, drawn from the shared glyph
// paths. Everything is drawn white and tinted by the sprite material, so one
// texture serves every colour a marker can take.

export { MOLECULE_GLYPH }

const SIZE = 256
const cache = new Map()

// Each glyph is stroked twice: a thick near-black outline, then the mark itself in
// white. The sprite material multiplies the texture by its colour, so the white
// takes the tint while the black stays black whatever the tint is — which gives
// every icon a crisp edge against the cortex without needing a backing plate
// behind it. (An unmapped sprite is a full quad, which is where the ugly squares
// came from.)
function draw(paths) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  ctx.scale(SIZE / 24, SIZE / 24)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  const compiled = paths.map((d) => new Path2D(d))

  ctx.strokeStyle = '#000'
  ctx.lineWidth = 3.4
  ctx.globalAlpha = 0.92
  for (const path of compiled) ctx.stroke(path)

  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 1.5
  ctx.globalAlpha = 1
  for (const path of compiled) ctx.stroke(path)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipmapLinearFilter
  return tex
}

function texture(key, paths) {
  if (!cache.has(key)) cache.set(key, paths ? draw(paths) : null)
  return cache.get(key)
}

export function getGlyphTexture(name) {
  if (!name || !PATHS[name]) return null
  return texture(`s:${name}`, PATHS[name])
}

export function getMoleculeGlyphTexture(moleculeId) {
  const key = MOLECULE_GLYPH[moleculeId] ?? 'cluster'
  return texture(`m:${key}`, MOLECULE_PATHS[key])
}
