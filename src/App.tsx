import { useGame } from './store/gameStore'
import { useGlobalControls } from './engine/useGlobalControls'
import { GameCanvas } from './engine/GameCanvas'
import { MainMenu } from './ui/MainMenu'
import { HUD } from './ui/HUD'
import { PauseMenu } from './ui/PauseMenu'
import { InventoryScreen } from './ui/InventoryScreen'
import { NoteReader } from './ui/NoteReader'
import { EndingScreen } from './ui/EndingScreen'
import { VHSOverlay } from './ui/VHSOverlay'
import { FadeOverlay } from './ui/FadeOverlay'

export default function App() {
  useGlobalControls()
  const ui = useGame((s) => s.ui)
  return (
    <div className="app">
      {ui === 'menu' ? (
        <MainMenu />
      ) : (
        <>
          <GameCanvas />
          <HUD />
          {ui === 'paused' && <PauseMenu />}
          {ui === 'inventory' && <InventoryScreen />}
          {ui === 'reading' && <NoteReader />}
          {ui === 'ending' && <EndingScreen />}
        </>
      )}
      <FadeOverlay />
      <VHSOverlay />
    </div>
  )
}
