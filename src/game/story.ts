import type { EndingId, ItemCategory } from './types'

export interface NoteDef {
  id: string
  title: string
  variants: string[]
}

/** Secret notes. Each run picks one variant per note (procedural content). */
export const NOTES: NoteDef[] = [
  {
    id: 'n_bedroom',
    title: 'A note on the nightstand',
    variants: [
      "If you're reading this, you woke up again.\n\nDon't trust the window. The sky was never purple.\n\nGo through the hallway. Count the doors.\nThen stop counting.",
      "Day ?\n\nI keep leaving these for myself.\nI never remember writing them.\n\nThe hallway is longer when you aren't looking.",
      "Good morning.\n\nIt is not morning.\n\nTake what glows. Leave what watches.",
    ],
  },
  {
    id: 'n_hallway',
    title: 'Paper on the carpet',
    variants: [
      "Some doors lead back here.\nThat's how you know you're still asleep.",
      "Every time I walk to the end,\nthe end walks away.\n\nKeep walking. It gets tired before you do.",
      "Room numbers change when you blink.\nThe carpet doesn't. Follow the carpet.",
    ],
  },
  {
    id: 'n_playground',
    title: 'Note under the bench',
    variants: [
      "We used to come here after school.\nM. always wanted the left swing.\n\nI buried something in the sand\nso I would have a reason to come back.",
      "The swings move when nobody is sitting on them.\n\nI think someone is still sitting on them.",
    ],
  },
  {
    id: 'n_pool',
    title: 'Wet note',
    variants: [
      "The water is warm. That's the first wrong thing.\n\nThere is a door at the bottom.\nIt wants the key that was buried in the sand.",
      "M. said: hold your breath and count to ten.\n\nI counted to ten.\nI'm still counting.\n\n(the door at the bottom only opens for a sandy key)",
    ],
  },
  {
    id: 'n_library_1',
    title: 'Bookmark',
    variants: [
      "This library has every book I never finished.\n\nOne shelf is not a shelf.\nLook for the book that remembers your hands.",
      "The books float because nobody is holding them anymore.\n\nOne of them sticks out on the far wall. It is warmer than the others.",
    ],
  },
  {
    id: 'n_library_2',
    title: 'Torn page',
    variants: [
      "There's a beeping sound that isn't in any room.\nWhen I stand still I can hear it under the music.",
      "Someone reads to me every evening.\nI can't see them.\nI can only see the moon.",
    ],
  },
  {
    id: 'n_library_3',
    title: 'Index card',
    variants: [
      "DREAM FRAGMENTS:\nthe pieces you lose when you wake up.\n\nCollect three and the white door will let you through.\nCollect all of them and maybe you'll remember why you left.",
      "I found three pieces of something.\nThey hum when I hold them together.\nThe red room hums back.\n\nThe white door listens for them.",
    ],
  },
  {
    id: 'n_islands',
    title: 'Paper pinned by a stone',
    variants: [
      "From up here you can see every room at once.\nThey are all the same room.\n\nThe stairs go up as far as you believe they do.",
      "Run before you jump. Dreams forgive long steps.\n\nAt the top of the stairs there is a door that doesn't touch anything.",
    ],
  },
  {
    id: 'n_redroom',
    title: 'Note on the red floor',
    variants: [
      "Don't open the white door\nunless you're sure you want to wake up.",
      "The red room isn't a room.\nIt's the inside of your eyelids.",
    ],
  },
  {
    id: 'n_secret',
    title: 'A letter, folded many times',
    variants: [
      "M. —\n\nI'm sorry I let go of your hand.\n\nIf you are in here too, follow the moon.\nIt's the only thing that doesn't move.\nLook for it in a mirror.",
      "You were here before.\nYou will be here again.\nThat's not a threat. It's a promise.\n\nCarry the moon to the last mirror.\n\n— M.",
    ],
  },
  {
    id: 'n_exit',
    title: 'Note on the table',
    variants: [
      "Welcome home.\nEverything is where you left it.\n\nDid you lock the door behind you?",
      "You're back. Finally.\n\nThe bed is made. The light is on outside.\nTake your time. You always do.",
    ],
  },
]

export const NOTE_BY_ID: Record<string, NoteDef> = Object.fromEntries(NOTES.map((n) => [n.id, n]))

export interface MemoryDef {
  title: string
  text: string
}

export const MEMORIES: Record<string, MemoryDef> = {
  m_window: { title: 'The Window', text: "There's no street outside. There never was." },
  m_tv: { title: 'The Television', text: 'Static, then a shape. Someone standing just behind you, watching the same screen.' },
  m_clock: { title: 'The Clock', text: 'The hands came back the moment you looked. They only know how to move backwards.' },
  m_mirror: { title: 'The Mirror', text: 'Your reflection was a second late. Or you were a second early.' },
  m_photo: { title: 'The Photograph', text: 'Two children by a blue pool. Each time you look, one of them is further away.' },
  m_swing: { title: 'The Left Swing', text: 'It still moves. It never asked anyone to push it.' },
  m_musicbox: { title: 'The Music Box', text: 'A melody you knew before you knew words.' },
  m_radio: { title: 'The Radio', text: "A voice under the static: '...still dreaming? ...come back... we're right here...'" },
  m_pool: { title: 'Ten Seconds', text: 'Hold your breath and count to ten. Somebody let go.' },
  m_giant: { title: 'The Tall Child', text: 'Far beyond the fence, it waits. It is not looking at you. It is looking at where you used to stand.' },
  m_book: { title: 'The Floating Book', text: 'Every page is the same sentence: You were here before.' },
  m_statue: { title: 'The Statue', text: "It turns when you're not looking. Not to scare you. To keep you company." },
  m_moon: { title: 'The Moon', text: "It never moves. It's the only thing in this world that waits." },
  m_redroom: { title: 'The Hum', text: 'The red room breathes slower than you do.' },
  m_secret: { title: 'M.', text: 'A name you are not allowed to finish. A hand you let go of.' },
  m_home: { title: 'Home', text: 'Everything is exactly where you left it. That is the strangest part.' },
}

export interface ItemDef {
  name: string
  category: ItemCategory
  description: string
}

export const ITEMS: Record<string, ItemDef> = {
  rusted_key: {
    name: 'Rusted Key',
    category: 'key',
    description: "It smells of wet sand. Someone buried it so you'd come back for it.",
  },
  fragment_clock: {
    name: 'Dream Fragment · Clock',
    category: 'fragment',
    description: 'A sliver of a morning that never came. It ticks very quietly.',
  },
  fragment_radio: {
    name: 'Dream Fragment · Voice',
    category: 'fragment',
    description: "Warm, like a hand on your forehead. It whispers when it's dark.",
  },
  fragment_islands: {
    name: 'Dream Fragment · Sky',
    category: 'fragment',
    description: 'It weighs nothing. If you let go of it, it would fall upward.',
  },
  fragment_pool: {
    name: 'Dream Fragment · Water',
    category: 'fragment',
    description: 'Cold and blue. When you hold it you can hear someone counting to ten.',
  },
  fragment_library: {
    name: 'Dream Fragment · Page',
    category: 'fragment',
    description: 'The last page of a story you never finished reading.',
  },
  moon_shard: {
    name: 'Moon Shard',
    category: 'strange',
    description: 'A cold sliver of light. It hums whenever you face a mirror.',
  },
  music_box: {
    name: 'Music Box',
    category: 'strange',
    description: 'Plays four notes, then stops, as if waiting for someone to sing the rest.',
  },
  glass_eye: {
    name: 'Glass Eye',
    category: 'strange',
    description: "It's warm. It blinks when you don't.",
  },
  paper_crane: {
    name: 'Paper Crane',
    category: 'strange',
    description: "Folded from a hospital wristband. The name on it has been rubbed away.",
  },
}

export const TOTAL_FRAGMENTS = Object.values(ITEMS).filter((i) => i.category === 'fragment').length

export interface EndingDef {
  title: string
  text: string
}

export const ENDINGS: Record<EndingId, EndingDef> = {
  awakening: {
    title: 'AWAKENING',
    text: "You step into the light.\n\nA ceiling. A window. A beeping sound that slows, then softens.\nSomeone is holding your hand and saying your name, over and over, as if it were new.\n\nOn the ceiling, very faintly, someone has written:\n\nYOU WERE HERE BEFORE.",
  },
  loop: {
    title: 'THE LOOP',
    text: "The light folds around you like a blanket.\n\nYou wake up in an empty room.\nThe sky outside is purple.\nThe clock has no hands.\n\nYou don't remember falling asleep.",
  },
  sleep: {
    title: 'SLEEP AGAIN',
    text: "The bed is warm. The house is quiet.\n\nYou decide that this dream is kind enough.\nSomewhere far away a voice keeps reading to you.\n\nYou stop listening.",
  },
  between: {
    title: 'THE WORLD BETWEEN DREAMS',
    text: "The moon in the mirror opens like a door.\n\nOn the other side, M. is sitting on the left swing, waiting.\n'You came back,' M. says. 'You always do.'\n\nYou are neither asleep nor awake.\nYou are exactly where you were supposed to be.",
  },
}

export const AMBIENT_LINES = [
  'This place feels familiar.',
  'Someone was here.',
  'Do you remember?',
  'The door was never locked.',
  'You have been here before.',
  "It's quieter than it should be.",
]
