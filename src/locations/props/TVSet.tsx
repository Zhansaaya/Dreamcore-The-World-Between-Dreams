import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Interactable } from '../../systems/Interactable'
import { useGame } from '../../store/gameStore'
import { audio } from '../../systems/audio'

export type TVImage = 'silhouette' | 'moon' | 'eye' | 'remember' | 'pool' | 'door' | 'hallway'
const RANDOM_IMAGES: TVImage[] = ['moon', 'eye', 'remember', 'pool', 'door', 'hallway']

function drawImage(c: CanvasRenderingContext2D, w: number, h: number, img: TVImage, t: number) {
  switch (img) {
    case 'silhouette': {
      // A room seen from behind the viewer: the viewer's head, and someone taller behind it.
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#2a2240')
      g.addColorStop(1, '#4a3a60')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#8a80b0'
      c.fillRect(w * 0.42, h * 0.38, w * 0.16, h * 0.14) // the TV glow
      c.fillStyle = '#0c0814'
      c.beginPath()
      c.ellipse(w * 0.5, h * 0.95, w * 0.16, h * 0.22, 0, 0, Math.PI * 2) // your shoulders
      c.fill()
      c.beginPath()
      c.arc(w * 0.5, h * 0.72, h * 0.1, 0, Math.PI * 2) // your head
      c.fill()
      const sway = Math.sin(t * 2) * 1.5
      c.fillStyle = '#05030a'
      c.fillRect(w * 0.66 + sway, h * 0.12, w * 0.09, h * 0.9) // the tall one
      c.beginPath()
      c.arc(w * 0.705 + sway, h * 0.12, w * 0.055, 0, Math.PI * 2)
      c.fill()
      break
    }
    case 'moon':
      c.fillStyle = '#140f2a'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#f0e8ff'
      c.beginPath()
      c.arc(w / 2, h / 2, h * 0.3, 0, Math.PI * 2)
      c.fill()
      break
    case 'eye': {
      c.fillStyle = '#e8e0d8'
      c.fillRect(0, 0, w, h)
      const open = 0.5 + 0.5 * Math.abs(Math.sin(t * 0.8))
      c.fillStyle = '#ffffff'
      c.beginPath()
      c.ellipse(w / 2, h / 2, w * 0.3, h * 0.25 * open, 0, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#5a6aa0'
      c.beginPath()
      c.arc(w / 2, h / 2, h * 0.15 * open, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#000'
      c.beginPath()
      c.arc(w / 2, h / 2, h * 0.06 * open, 0, Math.PI * 2)
      c.fill()
      break
    }
    case 'remember':
      c.fillStyle = '#1a40a0'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ffffff'
      c.font = 'bold 15px "Courier New", monospace'
      c.textAlign = 'center'
      c.fillText('DO YOU REMEMBER?', w / 2, h / 2)
      if (Math.floor(t * 2) % 2) c.fillText('▶ PLAY', w * 0.2, h * 0.15)
      break
    case 'pool':
      c.fillStyle = '#e8f6fa'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#5ab8d8'
      c.fillRect(w * 0.1, h * 0.5, w * 0.8, h * 0.4)
      c.fillStyle = '#20202a'
      c.fillRect(w * 0.3, h * 0.28, 6, 22)
      break
    case 'door':
      c.fillStyle = '#6a0a14'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ffffff'
      c.fillRect(w * 0.43, h * 0.25, w * 0.14, h * 0.6)
      break
    case 'hallway': {
      c.fillStyle = '#2a2040'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#e8d8b0'
      for (let i = 1; i < 7; i++) {
        const k = i / 7
        c.strokeRect(w / 2 - (w / 2) * (1 - k), h / 2 - (h / 2) * (1 - k), w * (1 - k), h * (1 - k))
      }
      break
    }
  }
}

interface Props {
  id: string
  position: [number, number, number]
  rotationY?: number
  first?: TVImage
  onImage?: (img: TVImage) => void
}

/** Old CRT TV. Static at rest; shows strange images when switched on. */
export function TVSet({ id, position, rotationY = 0, first = 'silhouette', onImage }: Props) {
  const { canvas, texture } = useMemo(() => {
    const cv = document.createElement('canvas')
    cv.width = 160
    cv.height = 120
    const t = new THREE.CanvasTexture(cv)
    t.colorSpace = THREE.SRGBColorSpace
    t.magFilter = THREE.NearestFilter
    return { canvas: cv, texture: t }
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  const state = useRef({ img: null as TVImage | null, frame: 0, uses: 0, timer: 0 })
  useEffect(() => () => clearTimeout(state.current.timer), [])
  const ctx = useMemo(() => canvas.getContext('2d')!, [canvas])
  const imgData = useMemo(() => ctx.createImageData(160, 120), [ctx])

  useFrame(({ clock }) => {
    const s = state.current
    s.frame++
    if (s.frame % 2) return
    const t = clock.elapsedTime
    const d = imgData.data
    const bright = s.img ? 60 : 110
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.random() * bright
      d[i] = v * 0.9
      d[i + 1] = v * 0.85
      d[i + 2] = v
      d[i + 3] = 255
    }
    ctx.putImageData(imgData, 0, 0)
    if (s.img) {
      ctx.globalAlpha = 0.85
      drawImage(ctx, 160, 120, s.img, t)
      ctx.globalAlpha = 1
    }
    // rolling bar
    const bar = ((t * 40) % 160) - 20
    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    ctx.fillRect(0, bar, 160, 14)
    texture.needsUpdate = true
  })

  const interact = () => {
    const s = state.current
    const st = useGame.getState()
    const img: TVImage = s.uses === 0 ? first : RANDOM_IMAGES[Math.floor(Math.random() * RANDOM_IMAGES.length)]
    s.uses++
    s.img = img
    clearTimeout(s.timer)
    s.timer = window.setTimeout(() => (state.current.img = null), img === 'silhouette' ? 3200 : 2600)
    audio.play('tv')
    onImage?.(img)
    if (img === 'silhouette') {
      st.showMessage("Someone is standing behind you on the screen. Don't turn around.", 4200)
      st.addMemory('m_tv')
    } else if (img === 'remember') st.showMessage('Do you remember?')
    else st.showMessage(['The picture flickers.', 'You have seen this before.', 'It was a different channel last time.'][s.uses % 3])
  }

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Interactable id={id} prompt="Turn on the TV" onInteract={interact}>
        <mesh position={[0, 0.3, -0.05]}>
          <boxGeometry args={[0.78, 0.6, 0.6]} />
          <meshStandardMaterial color="#3a3440" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.32, 0.256]}>
          <planeGeometry args={[0.56, 0.42]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
        {[-0.3, 0.3].map((x) => (
          <mesh key={x} position={[x * 0.25, 0.68, -0.1]} rotation={[0, 0, x]}>
            <cylinderGeometry args={[0.006, 0.006, 0.4]} />
            <meshStandardMaterial color="#888" metalness={0.8} />
          </mesh>
        ))}
      </Interactable>
    </group>
  )
}
