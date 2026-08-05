import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { cerebrum, cerebellum, brainstem } from './geometry'

// The brain is drawn the way the reference is drawn: not as a lit solid but as
// light escaping a dark shape. Four passes, each doing one job.
//
//   1. a dark, unlit-ish fill that gives the volume its body
//   2. a fresnel pass on the DETAILED mesh — every gyrus that turns away from the
//      camera lights up, which is what draws the contour lines across the cortex
//   3. a coarse polygonal net and its vertices, floating just outside the surface
//   4. two back-side fresnel shells for the halo bleeding off the silhouette
//
// Nothing writes depth, so the far side of the net shows through the near side.
// That x-ray reading is the whole point of the style — and it is also what lets
// the deep structures inside the brain stay visible without being cut out.

const fresnelVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

const fresnelFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uPower;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float f = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), uPower);
    gl_FragColor = vec4(uColor * f * uIntensity, f);
  }
`

// Vertices of the coarse net, brightest where the net grazes the silhouette —
// which is where the reference's specks cluster, because that is where a real
// polygonal shell shows its edges.
const pointVertex = /* glsl */ `
  uniform float uSize;
  varying float vRim;
  void main() {
    vec3 n = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vRim = pow(1.0 - abs(dot(n, normalize(-mv.xyz))), 1.6);
    gl_Position = projectionMatrix * mv;
    // uSize is a world size, converted to pixels the usual way. Getting this
    // wrong is spectacular: a point sized in the tens of pixels turns the whole
    // brain into one additive white blob.
    gl_PointSize = clamp(uSize * (1200.0 / max(0.001, -mv.z)), 1.0, 7.0);
  }
`

const pointFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha;
  varying float vRim;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    if (r > 1.0) discard;
    float a = exp(-r * r * 3.2) * (0.14 + 0.86 * vRim) * uAlpha;
    gl_FragColor = vec4(uColor, a);
  }
`

function useFresnel(tint, intensity, power) {
  return useMemo(
    () => ({
      uColor: { value: new THREE.Color(tint) },
      uIntensity: { value: intensity },
      uPower: { value: power },
    }),
    // Intentionally built once: the colour is pushed per frame below, and
    // rebuilding the uniforms would drop the material's compiled program.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
}

function Shell({ geometry, netGeometry, smoothGeometry, tint, glow = 1 }) {
  const contour = useFresnel(tint, 0.30, 3.0)
  const rim = useFresnel(tint, 0.55 * glow, 3.2)
  const halo = useFresnel(tint, 0.22 * glow, 2.2)
  const points = useMemo(
    () => ({
      uColor: { value: new THREE.Color(tint) },
      uSize: { value: 0.045 },
      uAlpha: { value: glow },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  // The journey tint changes as the user moves through the app; the uniforms are
  // built once (see above), so the colour is pushed rather than re-created.
  useFrame(() => {
    for (const u of [contour, rim, halo, points]) u.uColor.value.set(tint)
  })

  return (
    <group>
      {/* 1 — body. Dark and barely there, so the net behind reads through it. */}
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color="#071a33"
          emissive="#0a2f5c"
          emissiveIntensity={0.35}
          roughness={1}
          metalness={0}
          transparent
          opacity={0.42}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 2 — the cortical contours, straight off the folded surface. */}
      <mesh geometry={geometry}>
        <shaderMaterial
          vertexShader={fresnelVertex}
          fragmentShader={fresnelFragment}
          uniforms={contour}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* 3 — the polygonal net and its vertices, held just clear of the folds. */}
      <mesh geometry={netGeometry} scale={1.022}>
        <meshBasicMaterial
          wireframe
          color={tint}
          transparent
          opacity={0.10 * glow}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <points geometry={netGeometry} scale={1.022}>
        <shaderMaterial
          vertexShader={pointVertex}
          fragmentShader={pointFragment}
          uniforms={points}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* 4 — silhouette bloom: a tight rim and a wide soft halo outside it. Both
          ride the smooth copy — off the net the halo inherits its facets and the
          crown grows spikes; off the folded mesh every gyrus draws its own
          outline and the brain ends up wrapped in yarn. */}
      <mesh geometry={smoothGeometry} scale={1.05}>
        <shaderMaterial
          vertexShader={fresnelVertex}
          fragmentShader={fresnelFragment}
          uniforms={rim}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>

      <mesh geometry={smoothGeometry} scale={1 + 0.11 * glow}>
        <shaderMaterial
          vertexShader={fresnelVertex}
          fragmentShader={fresnelFragment}
          uniforms={halo}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  )
}

// The cerebellum and brainstem glow less than the cerebrum. Given equal weight
// each part draws its own complete halo and the brain reads as three balls stuck
// together rather than one organ with parts.
export default function Brain({ tint = '#7fd7ff' }) {
  return (
    <group>
      <Shell
        geometry={cerebrum('fine')}
        netGeometry={cerebrum('net')}
        smoothGeometry={cerebrum('smooth')}
        tint={tint}
      />
      <Shell
        geometry={cerebellum('fine')}
        netGeometry={cerebellum('net')}
        smoothGeometry={cerebellum('smooth')}
        tint={tint}
        glow={0.55}
      />
      <Shell
        geometry={brainstem('fine')}
        netGeometry={brainstem('net')}
        smoothGeometry={brainstem('smooth')}
        tint={tint}
        glow={0.45}
      />
    </group>
  )
}
