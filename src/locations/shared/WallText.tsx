import { useEffect, useMemo } from 'react'
import { textTexture } from './textures'

interface Props {
  text: string
  position: [number, number, number]
  rotationY?: number
  width?: number
  color?: string
  opacity?: number
  font?: string
}

/** Hand-written text painted on a wall. */
export function WallText({ text, position, rotationY = 0, width = 2.2, color = '#5a1020', opacity = 0.85, font }: Props) {
  const map = useMemo(() => textTexture(text, { color, font }), [text, color, font])
  useEffect(() => () => map.dispose(), [map])
  return (
    <mesh position={position} rotation={[0, rotationY, 0]}>
      <planeGeometry args={[width, width / 4]} />
      <meshStandardMaterial map={map} transparent opacity={opacity} depthWrite={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
    </mesh>
  )
}
