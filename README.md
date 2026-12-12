<div align="center">

<img src="docs/screenshots/menu.jpg" alt="DREAMCORE — main menu" width="100%" />

# D R E A M C O R E
### *The World Between Dreams*

**A first-person atmospheric exploration game that runs in your browser.**
You wake up in a room you have never seen. On the wall: *YOU WERE HERE BEFORE.*

<br/>

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white&labelColor=1a1530)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=1a1530)
![Three.js](https://img.shields.io/badge/Three.js-r169-ffffff?style=for-the-badge&logo=threedotjs&logoColor=white&labelColor=1a1530)
![Vite](https://img.shields.io/badge/Vite-5-B98BFF?style=for-the-badge&logo=vite&logoColor=white&labelColor=1a1530)

![Genre](https://img.shields.io/badge/genre-dreamcore%20·%20liminal%20·%20mystery-cdb8ff?style=flat-square&labelColor=2a2050)
![Locations](https://img.shields.io/badge/locations-8-e8b0c8?style=flat-square&labelColor=2a2050)
![Endings](https://img.shields.io/badge/endings-4-b8d8f0?style=flat-square&labelColor=2a2050)
![Assets](https://img.shields.io/badge/external%20assets-0-f4ecdc?style=flat-square&labelColor=2a2050)

[About](#-about) · [Features](#-features) · [Screenshots](#-screenshots) · [Getting started](#-getting-started) · [Controls](#-controls) · [Architecture](#-architecture)

</div>

---

## 🌙 About

**DREAMCORE** is a walking simulator and psychological mystery inspired by *dreamcore*, *weirdcore*,
liminal spaces and grainy 90s VHS tapes. There are no jump scares. The unease comes from the
strangeness of the world itself: hallways that grow longer while you are not looking, swings that move
on their own, a photograph that changes every time you come back to the room.

Explore eight surreal locations, open doors that lead to impossible places, collect **Dream Fragments**,
read pieces of a story that is never fully explained — and decide whether you really want to wake up.

> Every texture, every light and every sound in the game is generated in code.
> There are **no image, model or audio files** in the project.

---

## ✨ Features

| | |
|---|---|
| 🚪 **8 handcrafted locations** | Each with its own lighting, palette, ambience and interactive objects |
| 🎲 **Procedural dreams** | Every *New Dream* reshuffles doors, items, notes, lighting and secrets — and always stays completable |
| 🔮 **Living objects** | A TV that shows who stands behind you, a clock running backwards, a mirror that is sometimes wrong, a statue that turns when you look away |
| 📜 **Story through fragments** | 11 secret notes (with alternate texts), 16 memories and a journal — the plot is never spelled out |
| 🎭 **4 endings** | Including one secret ending |
| 🎧 **Generative audio** | Room tone, wind, distant voices, footsteps with echo, eerie music — all synthesized with the Web Audio API |
| 📼 **VHS aesthetics** | Film grain, bloom, chromatic aberration, scanlines and a tape OSD — each can be switched off |
| 💾 **Persistent progress** | Autosave to `localStorage`, *Continue Dream*, and memories that carry over between playthroughs |
| 📴 **Fully offline** | No network requests at all — the game never depends on your connection |

---

## 📸 Screenshots

<table>
  <tr>
    <td><img src="docs/screenshots/bedroom.jpg" alt="The Empty Bedroom"/><p align="center"><sub><b>01</b> · The Empty Bedroom</sub></p></td>
    <td><img src="docs/screenshots/hallway.jpg" alt="Endless Hallway"/><p align="center"><sub><b>02</b> · Endless Hallway</sub></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/islands.jpg" alt="The Floating Islands"/><p align="center"><sub><b>03</b> · The Floating Islands</sub></p></td>
    <td><img src="docs/screenshots/playground.jpg" alt="The Forgotten Playground"/><p align="center"><sub><b>04</b> · The Forgotten Playground</sub></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/pool.jpg" alt="The Blue Pool"/><p align="center"><sub><b>05</b> · The Blue Pool</sub></p></td>
    <td><img src="docs/screenshots/library.jpg" alt="The Infinite Library"/><p align="center"><sub><b>06</b> · The Infinite Library</sub></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/redroom.jpg" alt="The Red Room"/><p align="center"><sub><b>07</b> · The Red Room</sub></p></td>
    <td><img src="docs/screenshots/exit.jpg" alt="The Exit"/><p align="center"><sub><b>08</b> · The Exit</sub></p></td>
  </tr>
</table>

---

## 🗺 Locations

| # | Location | What waits there |
|:-:|---|---|
| 01 | **The Empty Bedroom** | A TV, a clock without hands, a mirror, a photograph and a window onto an impossible purple sky |
| 02 | **Endless Hallway** | Eight doors with shuffled destinations. Keep walking — the corridor loops until something new appears |
| 03 | **The Floating Islands** | Jump across islands above the clouds and climb a staircase to a door that touches nothing |
| 04 | **The Forgotten Playground** | Swings that move by themselves, something buried in the sandbox and a very tall figure in the fog |
| 05 | **The Blue Pool** | Reflective water you can dive into, echoing footsteps and a locked door at the very bottom |
| 06 | **The Infinite Library** | Shelves that disappear into darkness, floating books and one shelf that is not a shelf |
| 07 | **The Red Room** | A single white door that opens only for those who carry enough of their dreams |
| 08 | **The Exit** | It looks like home. But are you really awake? |

---

## 🚀 Getting started

### Requirements
- [Node.js](https://nodejs.org) **18 or newer**
- A modern desktop browser with WebGL 2 (Chrome, Edge, Firefox)

### Run

```bash
git clone https://github.com/Zhansaaya/Dreamcore-The-World-Between-Dreams.git
cd Dreamcore-The-World-Between-Dreams
npm install
npm run play        # builds the game and opens it at http://localhost:4173
```

On **Windows** you can simply double-click **`START_WINDOWS.bat`** — it installs the dependencies once,
builds the game and opens it in the browser.

### Scripts

| Command | Description |
|---|---|
| `npm run play` | Production build + local server — **the recommended way to play** |
| `npm run dev` | Development server with hot reload (`DEV_MODE.bat` on Windows) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve an existing `dist/` build |
| `npm run typecheck` | TypeScript type check |

> 🎧 Headphones are strongly recommended. Audio starts after your first click (browser autoplay policy).

---

## 🎮 Controls

| Key | Action |
|:-:|---|
| <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | Move |
| 🖱 Mouse | Look around (click the screen to capture the cursor) |
| <kbd>Shift</kbd> | Run — needed for longer jumps |
| <kbd>Space</kbd> | Jump |
| <kbd>E</kbd> | Interact · put a note down |
| <kbd>Tab</kbd> | Inventory, secret notes and memory journal |
| <kbd>Esc</kbd> | Pause menu and settings |

The crosshair dot turns into a ring when you look at something you can interact with.

---

## 🧩 Gameplay

- **Dream Fragments** (5) — scattered across the world. The white door in the Red Room needs at least three.
- **Keys** and **Strange Objects** — open the way forward or hide parts of the story.
- **Secret Notes** — every note reveals a small piece of the story. Each dream may choose a different version of the text.
- **Memories** — recovered by interacting with meaningful objects and kept forever in the main menu's *Memories* screen.

<details>
<summary><b>🔒 Endings (spoilers)</b></summary>
<br/>

| Ending | How to reach it |
|---|---|
| **AWAKENING** | Walk into the light in the final location carrying all five Dream Fragments |
| **THE LOOP** | Walk into the light without every fragment |
| **SLEEP AGAIN** | Lie down in the bed in the final location |
| **THE WORLD BETWEEN DREAMS** *(secret)* | Find the Moon Shard and the folded letter in the library's hidden room, then look into the last mirror |

</details>

### 🎲 Procedural generation
Each *New Dream* gets its own seed. The architecture is hand-made, so the world is always completable,
but the seed decides which hallway door leads where, room numbers, where the key and the fragments lie,
which library shelf is the secret one, where notes appear and what they say, the tint of the light,
the toys on the playground and the islands on the horizon.

### 💾 Saving
Progress is stored in `localStorage`: current location, position, items, opened doors, story flags,
visited rooms, settings and play time. The game autosaves every 15 seconds, on every location change and
item pickup, and when the tab is hidden or closed.

---

## 🏗 Architecture

```
src/
├── engine/        Game engine: canvas, player & camera controllers, collision physics, input, post-processing
├── world/         World Manager (seed → variations), Scene Manager, location data
├── systems/       Interaction system, inventory, save system, Web Audio manager
├── store/         Global game state (Zustand)
├── locations/     The 8 locations
│   ├── shared/    Room, Door, Note, Pickup, sky & procedural textures
│   └── props/     TV, clock, mirror, photograph, radio, statue, furniture
├── ui/            Main menu, HUD, pause, inventory, note reader, endings, settings, VHS overlay
└── game/          Types and story content: notes, memories, items, endings
```

### Tech stack

| | |
|---|---|
| **Rendering** | [Three.js](https://threejs.org) · [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) · [Drei](https://github.com/pmndrs/drei) |
| **Post-processing** | [@react-three/postprocessing](https://github.com/pmndrs/react-postprocessing) — bloom, grain, chromatic aberration, vignette |
| **UI** | [React 18](https://react.dev) · [Framer Motion](https://www.framer.com/motion/) |
| **State** | [Zustand](https://github.com/pmndrs/zustand) |
| **Audio** | Web Audio API (fully synthesized) |
| **Tooling** | [Vite](https://vitejs.dev) · [TypeScript](https://www.typescriptlang.org) |

### Performance notes
- Procedural textures are drawn at 2× resolution once and cached — revisiting a location never re-creates them.
- Shaders of each location are compiled while the screen is faded out, so nothing pops in.
- The player's per-frame state lives outside React; the UI re-renders only when something visible changes.
- All post-processing effects and head bob can be disabled in **Settings** for slower machines.

---

<div align="center">

<sub>*You were here before.*</sub>

</div>
