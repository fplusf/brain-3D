import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { cerebrum, cerebellum, brainstem } from './geometry'

const rimVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

const rimFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 3.4);
    gl_FragColor = vec4(uColor * fresnel * uIntensity, fresnel);
  }
`

function Shell({ geometry, wireGeometry, tint }) {
  const rim = useRef()
  useFrame(() => {
    if (rim.current) rim.current.uniforms.uColor.value.set(tint)
  })

  return (
    <group>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color="#8ea6ff"
          roughness={0.32}
          metalness={0}
          transmission={0.82}
          thickness={0.9}
          ior={1.34}
          transparent
          opacity={0.42}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh geometry={wireGeometry} scale={1.012}>
        <meshBasicMaterial
          wireframe
          color="#8fd9ff"
          transparent
          opacity={0.09}
          depthWrite={false}
        />
      </mesh>

      <mesh geometry={geometry} scale={1.03}>
        <shaderMaterial
          ref={rim}
          vertexShader={rimVertex}
          fragmentShader={rimFragment}
          uniforms={useMemo(
            () => ({
              uColor: { value: new THREE.Color(tint) },
              uIntensity: { value: 1.0 },
            }),
            [],
          )}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  )
}

export default function Brain({ tint = '#7fd7ff' }) {
  return (
    <group>
      <Shell geometry={cerebrum(true)} wireGeometry={cerebrum(false)} tint={tint} />
      <Shell geometry={cerebellum(true)} wireGeometry={cerebellum(false)} tint={tint} />
      <Shell geometry={brainstem(true)} wireGeometry={brainstem(false)} tint={tint} />
    </group>
  )
}
