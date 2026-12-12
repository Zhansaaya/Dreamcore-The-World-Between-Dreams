import { create } from 'zustand'
import type { EndingId, LocationId, Settings, UIState } from '../game/types'
import { ITEMS, MEMORIES, NOTE_BY_ID } from '../game/story'
import { generateWorld, type WorldConfig } from '../world/WorldManager'
import { getSpawn, LOCATIONS } from '../world/locations'
import { randomSeed } from '../world/rng'
import { player, setPlayer } from '../engine/playerState'
import { exitLock } from '../engine/pointerLock'
import { audio } from '../systems/audio'
import {
  addToProfile,
  clearSave,
  hasSave,
  loadSettings,
  readSave,
  saveSettings,
  updateProfile,
  writeSave,
} from '../systems/save'

interface Message {
  text: string
  id: number
}

export interface GameState {
  ui: UIState
  location: LocationId
  world: WorldConfig
  inventory: string[]
  notesRead: string[]
  memories: string[]
  flags: Record<string, number>
  visits: Record<string, number>
  focused: string | null
  prompt: string
  message: Message | null
  readingNote: string | null
  fade: boolean
  locationCard: { id: LocationId; key: number } | null
  ending: EndingId | null
  settings: Settings
  locked: boolean
  underwater: boolean
  saveExists: boolean
  /** true while a freshly started/loaded dream is compiling behind the fade */
  booting: boolean

  newDream: () => void
  continueDream: () => boolean
  toMenu: () => void
  setUI: (ui: UIState) => void
  travel: (to: LocationId, spawn?: string, after?: string) => void
  respawn: (text?: string) => void
  showMessage: (text: string, ms?: number) => void
  addItem: (id: string, silent?: boolean) => void
  hasItem: (id: string) => boolean
  addMemory: (id: string) => void
  setFlag: (k: string, v: number) => void
  incFlag: (k: string) => number
  openNote: (id: string) => void
  closeNote: () => void
  triggerEnding: (id: EndingId) => void
  updateSettings: (p: Partial<Settings>) => void
  setFocused: (id: string | null, prompt: string) => void
  setLocked: (b: boolean) => void
  setUnderwater: (b: boolean) => void
  saveGame: () => void
}

let msgId = 0
let transitionTimer = 0
let bootTimer = 0

/** Safety net: the scene normally lifts the boot fade itself once shaders are compiled. */
function bootFallback() {
  clearTimeout(bootTimer)
  bootTimer = window.setTimeout(() => {
    if (useGame.getState().booting) useGame.setState({ booting: false, fade: false })
  }, 2500)
}

export const useGame = create<GameState>()((set, get) => ({
  ui: 'menu',
  location: 'bedroom',
  world: generateWorld(1),
  inventory: [],
  notesRead: [],
  memories: [],
  flags: {},
  visits: {},
  focused: null,
  prompt: '',
  message: null,
  readingNote: null,
  fade: false,
  locationCard: null,
  ending: null,
  settings: loadSettings(),
  locked: false,
  underwater: false,
  saveExists: hasSave(),
  booting: false,

  newDream: () => {
    clearTimeout(transitionTimer)
    const seed = randomSeed()
    const sp = getSpawn('bedroom', 'default')
    setPlayer(sp.pos, sp.yaw)
    player.playTime = 0
    updateProfile((p) => {
      p.dreams += 1
    })
    set({
      ui: 'playing',
      location: 'bedroom',
      world: generateWorld(seed),
      inventory: [],
      notesRead: [],
      memories: [],
      flags: {},
      visits: { bedroom: 1 },
      focused: null,
      prompt: '',
      message: null,
      readingNote: null,
      fade: true,
      booting: true,
      ending: null,
      underwater: false,
      locationCard: { id: 'bedroom', key: Date.now() },
    })
    bootFallback()
    audio.setLocation('bedroom')
    window.setTimeout(() => get().showMessage('You wake up in a room you have never seen.', 4200), 1800)
    window.setTimeout(() => get().showMessage('You were here before.', 3500), 6400)
    get().saveGame()
  },

  continueDream: () => {
    const d = readSave()
    if (!d) return false
    setPlayer(d.pos, d.yaw, d.pitch)
    player.playTime = d.playTime
    set({
      ui: 'playing',
      location: d.location,
      world: generateWorld(d.seed),
      inventory: d.inventory,
      notesRead: d.notesRead,
      memories: d.memories,
      flags: d.flags,
      visits: d.visits,
      focused: null,
      prompt: '',
      message: null,
      readingNote: null,
      fade: true,
      booting: true,
      ending: null,
      underwater: false,
      locationCard: { id: d.location, key: Date.now() },
    })
    bootFallback()
    audio.setLocation(d.location)
    window.setTimeout(() => get().showMessage('The dream remembers you.'), 1200)
    return true
  },

  toMenu: () => {
    const s = get()
    if (s.ui !== 'ending') s.saveGame()
    clearTimeout(transitionTimer)
    set({ ui: 'menu', focused: null, readingNote: null, underwater: false, fade: false, booting: false, saveExists: hasSave() })
    audio.setUnderwater(false)
    audio.setLocation('menu')
    exitLock()
  },

  setUI: (ui) => set({ ui }),

  travel: (to, spawn = 'default', after) => {
    if (get().fade || get().ui === 'menu') return
    set({ fade: true, focused: null })
    audio.play('whoosh')
    clearTimeout(transitionTimer)
    transitionTimer = window.setTimeout(() => {
      const sp = getSpawn(to, spawn)
      setPlayer(sp.pos, sp.yaw)
      set((s) => ({
        location: to,
        visits: { ...s.visits, [to]: (s.visits[to] || 0) + 1 },
        locationCard: s.location !== to ? { id: to, key: Date.now() } : s.locationCard,
        underwater: false,
      }))
      audio.setUnderwater(false)
      audio.setLocation(to)
      transitionTimer = window.setTimeout(() => {
        set({ fade: false })
        get().saveGame()
        if (after) get().showMessage(after)
      }, 300)
    }, 750)
  },

  respawn: (text) => {
    const s = get()
    const name = s.location === 'islands' && s.flags.islandsCheckpoint ? 'far' : 'default'
    set({ fade: true })
    window.setTimeout(() => {
      const sp = getSpawn(s.location, name)
      setPlayer(sp.pos, sp.yaw)
      set({ fade: false })
      get().showMessage(text ?? 'You fall... and wake up somewhere you have already been.')
    }, 700)
  },

  showMessage: (text, ms = 3800) => {
    const id = ++msgId
    set({ message: { text, id } })
    audio.play('chime')
    window.setTimeout(() => {
      if (get().message?.id === id) set({ message: null })
    }, ms)
  },

  addItem: (id, silent) => {
    if (get().inventory.includes(id)) return
    set((s) => ({ inventory: [...s.inventory, id] }))
    audio.play('pickup')
    if (!silent) get().showMessage(`Found: ${ITEMS[id]?.name ?? id}`)
    get().saveGame()
  },

  hasItem: (id) => get().inventory.includes(id),

  addMemory: (id) => {
    if (get().memories.includes(id) || !MEMORIES[id]) return
    set((s) => ({ memories: [...s.memories, id] }))
    addToProfile('memories', id)
    window.setTimeout(() => get().showMessage(`Memory recovered — ${MEMORIES[id].title}`, 3200), 2600)
  },

  setFlag: (k, v) => set((s) => ({ flags: { ...s.flags, [k]: v } })),

  incFlag: (k) => {
    const v = (get().flags[k] || 0) + 1
    set((s) => ({ flags: { ...s.flags, [k]: v } }))
    return v
  },

  openNote: (id) => {
    if (!NOTE_BY_ID[id]) return
    audio.play('paper')
    set((s) => ({
      ui: 'reading',
      readingNote: id,
      notesRead: s.notesRead.includes(id) ? s.notesRead : [...s.notesRead, id],
    }))
    addToProfile('notes', id)
  },

  closeNote: () => {
    const id = get().readingNote
    set({ ui: 'playing', readingNote: null })
    if (id === 'n_secret') {
      get().setFlag('secretMemory', 1)
      get().addMemory('m_secret')
    }
    get().saveGame()
  },

  triggerEnding: (id) => {
    set({ ui: 'ending', ending: id, focused: null, fade: false })
    addToProfile('endings', id)
    clearSave()
    set({ saveExists: false })
    audio.play('ending')
    exitLock()
  },

  updateSettings: (p) => {
    const settings = { ...get().settings, ...p }
    saveSettings(settings)
    set({ settings })
  },

  setFocused: (id, prompt) => set({ focused: id, prompt }),
  setLocked: (b) => set({ locked: b }),
  setUnderwater: (b) => {
    if (get().underwater === b) return
    set({ underwater: b })
    audio.setUnderwater(b)
  },

  saveGame: () => {
    const s = get()
    if (s.ui === 'menu' || s.ui === 'ending') return
    // Never save mid-fall: store the location's spawn instead.
    const falling = player.pos.y < LOCATIONS[s.location].killY + 5
    const pos: [number, number, number] = falling
      ? getSpawn(s.location, 'default').pos
      : [player.pos.x, player.pos.y, player.pos.z]
    writeSave({
      version: 1,
      seed: s.world.seed,
      location: s.location,
      pos,
      yaw: player.yaw,
      pitch: player.pitch,
      inventory: s.inventory,
      notesRead: s.notesRead,
      memories: s.memories,
      flags: s.flags,
      visits: s.visits,
      playTime: player.playTime,
      savedAt: Date.now(),
    })
    // only notify subscribers when something visible actually changed
    if (!s.saveExists) set({ saveExists: true })
  },
}))
