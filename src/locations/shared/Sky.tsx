import { useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { tex } from './textures'
import { RNG } from '../../world/rng'

/** Gradient sky sphere. */
export function SkyDome({ top = '#120f33', middle = '#5d4b9e', bottom = '#f0b2d2', radius = 700 }: { top?: string; middle?: string; bottom?: string; radius?: number }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: { value: new THREE.Color(top) },
          middle: { value: new THREE.Color(middle) },
          bottom: { value: new THREE.Color(bottom) },
        },
        vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 top; uniform vec3 middle; uniform vec3 bottom; varying vec3 vDir;
          void main(){ float h = vDir.y;
            vec3 c = h > 0.0 ? mix(middle, top, smoothstep(0.0, 0.65, h)) : mix(middle, bottom, smoothstep(0.0, -0.35, h));
            c = mix(c, bottom, smoothstep(0.12, -0.02, h) * 0.6);
            gl_FragColor = vec4(c, 1.0); }`,
      }),
    [top, middle, bottom],
  )
  return (
    <mesh material={mat} renderOrder={-10}>
      <sphereGeometry args={[radius, 32, 16]} />
    </mesh>
  )
}

/** The huge moon with a soft halo. */
export function Moon({ position = [0, 140, -480] as [number, number, number], radius = 70, color = '#f6f0ff', halo = '#d8c8ff', opacity = 1 }) {
  const map = useMemo(() => tex('moon'), [])
  const glow = useMemo(() => tex('glow'), [])
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[radius, 48, 32]} />
        <meshBasicMaterial map={map} color={color} fog={false} toneMapped={false} transparent={opacity < 1} opacity={opacity} />
      </mesh>
      <sprite scale={[radius * 5, radius * 5, 1]}>
        <spriteMaterial map={glow} color={halo} transparent opacity={0.35 * opacity} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  )
}

/** Drifting soft cloud sprites. */
export function CloudField({
  count = 40,
  area = 300,
  y = -20,
  spread = 10,
  scale = 60,
  color = '#f4dcf0',
  opacity = 0.55,
  speed = 1.5,
  seed = 7,
}: {
  count?: number
  area?: number
  y?: number
  spread?: number
  scale?: number
  color?: string
  opacity?: number
  speed?: number
  seed?: number
}) {
  const map = useMemo(() => tex('cloud'), [])
  const clouds = useMemo(() => {
    const r = new RNG(seed)
    return Array.from({ length: count }, () => ({
      x: r.range(-area, area),
      y: y + r.range(-spread, spread),
      z: r.range(-area, area),
      s: scale * r.range(0.6, 1.4),
      v: speed * r.range(0.5, 1.5),
    }))
  }, [count, area, y, spread, scale, speed, seed])
  const refs = useRef<(THREE.Sprite | null)[]>([])
  useFrame((_, dt) => {
    clouds.forEach((c, i) => {
      c.x += c.v * dt
      if (c.x > area) c.x = -area
      const s = refs.current[i]
      if (s) s.position.x = c.x
    })
  })
  return (
    <group>
      {clouds.map((c, i) => (
        <sprite key={i} ref={(el) => (refs.current[i] = el)} renderOrder={-5 + i * 0.001} position={[c.x, c.y, c.z]} scale={[c.s, c.s * 0.55, 1]}>
          <spriteMaterial map={map} color={color} transparent opacity={opacity} depthWrite={false} />
        </sprite>
      ))}
    </group>
  )
}

/** A floating rock island; the top surface sits at y=0 of the group. */
export function FloatingIsland({
  position,
  radius,
  top = '#8c7fb8',
  rock = '#4a3f6a',
  bob = 0,
  children,
}: {
  position: [number, number, number]
  radius: number
  top?: string
  rock?: string
  bob?: number
  children?: ReactNode
}) {
  const ref = useRef<THREE.Group>(null!)
  const phase = useMemo(() => Math.random() * 10, [])
  useFrame(({ clock }) => {
    if (bob) ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.4 + phase) * bob
  })
  const grass = useMemo(() => tex('grass', radius / 2, radius / 2), [radius])
  return (
    <group ref={ref} position={position}>
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[radius, radius * 0.92, 0.5, 28]} />
        <meshStandardMaterial map={grass} color={top} roughness={1} />
      </mesh>
      <mesh position={[0, -0.5 - radius * 0.7, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[radius * 0.92, radius * 1.4, 9, 2]} />
        <meshStandardMaterial color={rock} roughness={1} flatShading />
      </mesh>
      {children}
    </group>
  )
}

/** Background islands, doors and stairs drifting in the sky. */
export function DistantDream({ seed = 3, count = 9, radius = 160, yRange = [-30, 40] as [number, number] }) {
  const items = useMemo(() => {
    const r = new RNG(seed)
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + r.range(-0.3, 0.3)
      const d = radius * r.range(0.6, 1.2)
      return {
        pos: [Math.cos(a) * d, r.range(yRange[0], yRange[1]), Math.sin(a) * d] as [number, number, number],
        r: r.range(5, 14),
        kind: r.int(0, 3),
        rot: r.range(0, Math.PI * 2),
      }
    })
  }, [seed, count, radius, yRange[0], yRange[1]])
  return (
    <group>
      {items.map((it, i) => (
        <FloatingIsland key={i} position={it.pos} radius={it.r} bob={1.2}>
          {it.kind === 0 && (
            <mesh position={[0, it.r * 0.35, 0]} rotation={[0, it.rot, 0]}>
              <boxGeometry args={[it.r * 0.5, it.r * 0.7, it.r * 0.5]} />
              <meshStandardMaterial color="#e8dcf0" />
            </mesh>
          )}
          {it.kind === 1 && <FloatingDoor position={[0, 0, 0]} scale={it.r * 0.25} />}
          {it.kind === 2 &&
            Array.from({ length: 10 }, (_, k) => (
              <mesh key={k} position={[k * 0.8 - 4, k * 0.6 + 0.3, 0]} rotation={[0, it.rot, 0]}>
                <boxGeometry args={[0.8, 0.3, 2]} />
                <meshStandardMaterial color="#d8d0e8" />
              </mesh>
            ))}
          {it.kind === 3 && (
            <mesh position={[0, it.r * 0.6, 0]}>
              <coneGeometry args={[it.r * 0.3, it.r * 1.2, 4]} />
              <meshStandardMaterial color="#c8b8e0" flatShading />
            </mesh>
          )}
        </FloatingIsland>
      ))}
    </group>
  )
}

/** Decorative door floating in the air with a glowing inside. */
export function FloatingDoor({ position, scale = 1, spin = 0.1 }: { position: [number, number, number]; scale?: number; spin?: number }) {
  const ref = useRef<THREE.Group>(null!)
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * spin
  })
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh position={[0, 1.1, 0]}>
        <boxGeometry args={[1.2, 2.3, 0.12]} />
        <meshStandardMaterial color="#efe6f6" />
      </mesh>
      <mesh position={[0, 1.05, 0.07]}>
        <planeGeometry args={[0.9, 2]} />
        <meshBasicMaterial color="#fff4e6" toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.05, -0.07]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.9, 2]} />
        <meshBasicMaterial color="#fff4e6" toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Slowly rising dust/particles around the player. */
export function DreamParticles({ count = 160, area = 12, height = 6, color = '#ffffff', center = [0, 0, 0] as [number, number, number], size = 0.05 }) {
  const ref = useRef<THREE.Points>(null!)
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const p = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * area * 2
      p[i * 3 + 1] = Math.random() * height
      p[i * 3 + 2] = (Math.random() - 0.5) * area * 2
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    return g
  }, [count, area, height])
  useFrame((_, dt) => {
    const a = geo.getAttribute('position') as THREE.BufferAttribute
    const arr = a.array as Float32Array
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += dt * 0.12
      arr[i * 3] += Math.sin(arr[i * 3 + 1] * 2 + i) * dt * 0.05
      if (arr[i * 3 + 1] > height) arr[i * 3 + 1] = 0
    }
    a.needsUpdate = true
  })
  const map = useMemo(() => tex('glow'), [])
  return (
    <points ref={ref} geometry={geo} position={center}>
      <pointsMaterial map={map} color={color} size={size} sizeAttenuation transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}
