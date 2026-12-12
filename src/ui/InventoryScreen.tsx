import { useState } from 'react'
import { motion } from 'framer-motion'
import { useGame } from '../store/gameStore'
import { ITEMS, MEMORIES, NOTE_BY_ID, TOTAL_FRAGMENTS } from '../game/story'
import { itemsByCategory } from '../systems/inventory'
import { requestLock } from '../engine/pointerLock'

type Tab = 'items' | 'notes' | 'memories'

const ICON: Record<string, string> = { key: '⚷', fragment: '◇', strange: '✧' }

export function InventoryScreen() {
  const [tab, setTab] = useState<Tab>('items')
  const inventory = useGame((s) => s.inventory)
  const notesRead = useGame((s) => s.notesRead)
  const memories = useGame((s) => s.memories)
  const world = useGame((s) => s.world)
  const [selected, setSelected] = useState<string | null>(inventory[0] ?? null)
  const cats = itemsByCategory(inventory)

  const close = () => {
    useGame.getState().setUI('playing')
    requestLock()
  }

  const group = (title: string, ids: string[]) => (
    <div className="inv-group">
      <h4>{title}</h4>
      {ids.length === 0 ? (
        <p className="dim">nothing yet</p>
      ) : (
        <div className="inv-grid">
          {ids.map((id) => (
            <button key={id} type="button" className={`inv-slot ${selected === id ? 'sel' : ''} cat-${ITEMS[id].category}`} onClick={() => setSelected(id)}>
              <span className="icon">{ICON[ITEMS[id].category]}</span>
              <span>{ITEMS[id].name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <motion.div className="overlay inventory" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="panel wide">
        <div className="tabs">
          {(['items', 'notes', 'memories'] as Tab[]).map((t) => (
            <button key={t} type="button" className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {t === 'items' ? 'Inventory' : t === 'notes' ? `Secret Notes (${notesRead.length})` : `Memory Journal (${memories.length})`}
            </button>
          ))}
        </div>

        {tab === 'items' && (
          <div className="inv-layout">
            <div>
              <p className="dim">
                Dream Fragments: {cats.fragments.length}/{TOTAL_FRAGMENTS}
              </p>
              {group('Keys', cats.keys)}
              {group('Dream Fragments', cats.fragments)}
              {group('Strange Objects', cats.strange)}
            </div>
            <div className="inv-detail">
              {selected && ITEMS[selected] ? (
                <>
                  <h3>{ITEMS[selected].name}</h3>
                  <p>{ITEMS[selected].description}</p>
                </>
              ) : (
                <p className="dim">Your pockets feel lighter than they should.</p>
              )}
            </div>
          </div>
        )}

        {tab === 'notes' && (
          <div className="journal">
            {notesRead.length === 0 && <p className="dim">You haven't found any notes yet.</p>}
            {notesRead.map((id) => {
              const n = NOTE_BY_ID[id]
              return (
                <article key={id} className="journal-note">
                  <h4>{n.title}</h4>
                  <p>{n.variants[world.noteVariant[id] ?? 0]}</p>
                </article>
              )
            })}
          </div>
        )}

        {tab === 'memories' && (
          <div className="journal">
            {memories.length === 0 && <p className="dim">Nothing is coming back yet.</p>}
            {memories.map((id) => (
              <article key={id} className="journal-note memory">
                <h4>{MEMORIES[id].title}</h4>
                <p>{MEMORIES[id].text}</p>
              </article>
            ))}
          </div>
        )}

        <button type="button" className="close" onClick={close}>
          Close (TAB)
        </button>
      </div>
    </motion.div>
  )
}
