import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Interactable } from '../../systems/Interactable'
import { useGame } from '../../store/gameStore'
import { player } from '../../engine/playerState'
import { boxOn, useColliders } from '../../engine/physics'

interface Props {
  id: string
  position: [number, number, number]
  color?: string
  height?: number
  item?: string
  lines?: string[]
}

/** A pale statue that turns to face you whenever you are not looking at it. */
export function Statue({ id, position, color = '#e8e4ee', height = 1.9, item, lines }: Props) {
  const ref = useRef<THREE.Group>(null!)
  const camera = useThree((s) => s.camera)
  const tmp = useMemo(() => ({ dir: new THREE.Vector3(), fwd: new THREE.Vector3() }), [])
  const col = useMemo(() => [boxOn(position[0], position[1], position[2], 0.8, height, 0.8)], [position[0], position[1], position[2], height])
  useColliders(col, [col])

  useFrame(() => {
    tmp.dir.set(position[0] - camera.position.x, 0, position[2] - camera.position.z).normalize()
    camera.getWorldDirection(tmp.fwd)
    tmp.fwd.y = 0
    tmp.fwd.normalize()
    const looking = tmp.dir.dot(tmp.fwd) > 0.35
    if (!looking) {
      const target = Math.atan2(player.pos.x - position[0], player.pos.z - position[2])
      ref.current.rotation.y = target
    }
  })

  const interact = () => {
    const st = useGame.getState()
    const n = st.incFlag('statue:' + id)
    st.addMemory('m_statue')
    if (item && n >= 2 && !st.hasItem(item)) {
      st.showMessage('Its hand opens. Something was waiting there for you.')
      st.addItem(item)
      return
    }
    const l = lines ?? ['It is warm, like skin.', 'Did it just move?', 'It is facing you. It was facing the wall a moment ago.']
    st.showMessage(l[(n - 1) % l.length])
  }

  const mat = <meshStandardMaterial color={color} roughness={0.85} />
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[0.8, 0.3, 0.8]} />
        <meshStandardMaterial color="#9a94a8" roughness={1} />
      </mesh>
      <group ref={ref}>
        <Interactable id={id} prompt="Touch the statue" onInteract={interact}>
          <mesh position={[0, 0.3 + height * 0.35, 0]}>
            <cylinderGeometry args={[0.16, 0.28, height * 0.65, 12]} />
            {mat}
          </mesh>
          <mesh position={[0, 0.3 + height * 0.75, 0]}>
            <sphereGeometry args={[0.16, 16, 12]} />
            {mat}
          </mesh>
          <mesh position={[0, 0.3 + height * 0.76, 0.14]}>
            <boxGeometry args={[0.18, 0.03, 0.03]} />
            <meshStandardMaterial color="#5a5060" />
          </mesh>
          <mesh position={[0.24, 0.3 + height * 0.42, 0.12]} rotation={[-0.9, 0, 0]}>
            <capsuleGeometry args={[0.04, 0.4, 4, 8]} />
            {mat}
          </mesh>
        </Interactable>
      </group>
    </group>
  )
}
