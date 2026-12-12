import { useGame } from '../store/gameStore'
import type { Settings } from '../game/types'
import { DEFAULT_SETTINGS } from '../game/types'

function Slider({ label, k, min = 0, max = 1, step = 0.01 }: { label: string; k: keyof Settings; min?: number; max?: number; step?: number }) {
  const value = useGame((s) => s.settings[k]) as number
  const update = useGame((s) => s.updateSettings)
  return (
    <label className="setting-row">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => update({ [k]: Number(e.target.value) } as Partial<Settings>)} />
      <em>{k === 'fov' ? Math.round(value) : k === 'sensitivity' ? value.toFixed(2) : Math.round(value * 100) + '%'}</em>
    </label>
  )
}

function Toggle({ label, k }: { label: string; k: keyof Settings }) {
  const value = useGame((s) => s.settings[k]) as boolean
  const update = useGame((s) => s.updateSettings)
  return (
    <label className="setting-row toggle">
      <span>{label}</span>
      <button type="button" className={value ? 'on' : ''} onClick={() => update({ [k]: !value } as Partial<Settings>)}>
        {value ? 'ON' : 'OFF'}
      </button>
    </label>
  )
}

export function SettingsPanel() {
  const update = useGame((s) => s.updateSettings)
  return (
    <div className="settings">
      <h3>Sound</h3>
      <Slider label="Master volume" k="master" />
      <Slider label="Music" k="music" />
      <Slider label="Ambience" k="ambience" />
      <Slider label="Effects" k="sfx" />
      <h3>Controls & view</h3>
      <Slider label="Mouse sensitivity" k="sensitivity" min={0.2} max={2.5} />
      <Slider label="Field of view" k="fov" min={55} max={95} step={1} />
      <Toggle label="Head bob" k="headBob" />
      <h3>Effects</h3>
      <Toggle label="VHS distortion & glitches" k="vhs" />
      <Toggle label="Film grain" k="grain" />
      <Toggle label="Bloom" k="bloom" />
      <Toggle label="Chromatic aberration" k="chromatic" />
      <button type="button" className="link" onClick={() => update(DEFAULT_SETTINGS)}>
        Reset to defaults
      </button>
    </div>
  )
}
