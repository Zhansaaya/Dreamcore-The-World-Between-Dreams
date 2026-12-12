import { useMemo } from 'react'
import * as THREE from 'three'
import { Interactable } from '../../systems/Interactable'
import { useGame } from '../../store/gameStore'
import { tex } from './textures'

interface Props {
  noteId: string
  position: [number, number, number]
  rotation?: [number, number, number]
}

/** A secret note: lies on a surface, glows faintly until read. */
export function Note({ noteId, position, rotation = [-Math.PI / 2, 0, 0.3] }: Props) {
  const read = useGame((s) => s.notesRead.includes(noteId))
  const map = useMemo(() => tex('paper'), [])
  return (
    <Interactable id={'note:' + noteId} prompt="Read note" onInteract={() => useGame.getState().openNote(noteId)} position={position} rotation={rotation}>
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[0.24, 0.32]} />
        <meshStandardMaterial map={map} emissive="#fff3d0" emissiveIntensity={read ? 0.05 : 0.45} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      {/* invisible bigger hit area */}
      <mesh visible={true}>
        <boxGeometry args={[0.45, 0.5, 0.2]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </Interactable>
  )
}
