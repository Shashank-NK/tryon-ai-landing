import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// A sheet of dark silk rippling in 3D. The folds lean toward the pointer.
// Built with our own shader, so it costs nothing and has no licence strings.

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec2 vUv;
  float height(vec2 q) {
    float t = uTime * 0.35;
    float w = sin(q.x * 0.9 + t * 1.3) * 0.38
            + sin(q.y * 1.6 + t + q.x * 0.6) * 0.22
            + sin((q.x + q.y) * 2.4 - t * 1.7) * 0.08;
    float d = distance(q, uMouse * vec2(6.0, 3.5));
    return w + 0.35 * exp(-d * d * 0.18);
  }
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += height(p.xy);
    // smooth normal from neighbouring heights (no faceting)
    float e = 0.02;
    vec3 n = normalize(vec3(height(p.xy - vec2(e, 0.0)) - height(p.xy + vec2(e, 0.0)),
                            height(p.xy - vec2(0.0, e)) - height(p.xy + vec2(0.0, e)),
                            2.0 * e));
    vNormal = normalize(mat3(modelMatrix) * n);
    vPos = (modelMatrix * vec4(p, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
  }
`

const fragment = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uSheen;
  uniform vec3 uAccent;
  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec2 vUv;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 light = normalize(vec3(-0.4, 0.7, 0.9));
    vec3 view = normalize(cameraPosition - vPos);
    float diff = clamp(dot(n, light), 0.0, 1.0);
    float spec = pow(clamp(dot(reflect(-light, n), view), 0.0, 1.0), 28.0);
    float rim = pow(1.0 - clamp(dot(n, view), 0.0, 1.0), 3.0);
    vec3 col = uBase * (0.35 + 0.65 * diff);
    col += uSheen * spec * 0.9;
    col += uAccent * rim * 0.35 * smoothstep(0.2, 1.0, vUv.x);
    // fade to the page colour at the edges
    float edge = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
    col = mix(uBase * 0.25, col, edge);
    gl_FragColor = vec4(col, 1.0);
  }
`

function Silk({ base, sheen, accent, still }) {
  const mat = useRef()
  const mouse = useRef(new THREE.Vector2(0.3, 0.1))
  const { viewport } = useThree()

  const uniforms = useMemo(() => ({
    uTime: { value: 6 },
    uMouse: { value: new THREE.Vector2(0.3, 0.1) },
    uBase: { value: new THREE.Color(base) },
    uSheen: { value: new THREE.Color(sheen) },
    uAccent: { value: new THREE.Color(accent) },
  }), [base, sheen, accent])

  useFrame((state, dt) => {
    if (!mat.current) return
    if (!still) mat.current.uniforms.uTime.value += dt
    mouse.current.lerp(state.pointer, 0.04)
    mat.current.uniforms.uMouse.value.copy(mouse.current)
  })

  const w = Math.max(viewport.width * 1.6, 14)
  return (
    <mesh rotation={[-0.55, 0.12, -0.18]} position={[0, -0.2, 0]}>
      <planeGeometry args={[w, 9, 220, 140]} />
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  )
}

export default function SilkBackground({ base = '#2a2420', sheen = '#f3e2cf', accent = '#ff5a1f', className = '' }) {
  const still = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <div className={`absolute inset-0 ${className}`} aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => gl.setClearColor('#0b0a09')}
      >
        <Silk base={base} sheen={sheen} accent={accent} still={still} />
      </Canvas>
    </div>
  )
}
