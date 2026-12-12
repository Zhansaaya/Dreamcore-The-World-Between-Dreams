import { useEffect, useMemo } from 'react'
import { Interactable } from '../../systems/Interactable'
import { useGame } from '../../store/gameStore'
import { makeCanvasTexture } from '../shared/textures'

function drawPhoto(variant: number) {
  return makeCanvasTexture(200, 160, (c, w, h) => {
    c.fillStyle = '#f2ecdc'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#cfe6ee'
    c.fillRect(10, 10, w - 20, h - 40)
    c.fillStyle = '#5aaed0'
    c.fillRect(10, 70, w - 20, h - 100)
    c.fillStyle = '#2a2430'
    const kid = (x: number, s = 1) => {
      c.beginPath()
      c.arc(x, 46, 6 * s, 0, Math.PI * 2)
      c.fill()
      c.fillRect(x - 5 * s, 52, 10 * s, 20 * s)
    }
    if (variant === 0) {
      kid(80)
      kid(104, 0.85)
    } else if (variant === 1) {
      kid(80)
      kid(150, 0.6)
    } else if (variant === 2) kid(80)
    c.fillStyle = 'rgba(120,90,60,0.25)'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#6a5a50'
    c.font = 'italic 13px Georgia'
    c.fillText(variant < 2 ? 'me & M. — summer' : 'me — summer', 14, h - 12)
  })
}

const LINES = [
  'Two children by a blue pool. You are one of them.',
  'The other child is standing further away than before.',
  'There is only one child in the photo now.',
]

/** A photograph that changes every time you come back to the room. */
export function Photo({ position, rotationY = 0, visitsKey = 'bedroom' }: { position: [number, number, number]; rotationY?: number; visitsKey?: string }) {
  const visits = useGame((s) => s.visits[visitsKey] || 1)
  const variant = Math.min(2, visits - 1)
  const map = useMemo(() => drawPhoto(variant), [variant])
  useEffect(() => () => map.dispose(), [map])
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Interactable
        id={'photo-' + visitsKey}
        prompt="Look at the photograph"
        onInteract={() => {
          const st = useGame.getState()
          st.showMessage(LINES[variant], 4200)
          st.addMemory('m_photo')
        }}
      >
        <mesh rotation={[-0.25, 0, 0]} position={[0, 0.11, 0]}>
          <boxGeometry args={[0.26, 0.21, 0.02]} />
          <meshStandardMaterial color="#4a3a40" />
        </mesh>
        <mesh rotation={[-0.25, 0, 0]} position={[0, 0.11, 0.012]}>
          <planeGeometry args={[0.22, 0.17]} />
          <meshStandardMaterial map={map} />
        </mesh>
      </Interactable>
    </group>
  )
}
