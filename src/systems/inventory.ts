import { ITEMS } from '../game/story'

/** Inventory helpers. The inventory itself is a list of item ids in the store. */
export function fragmentCount(inv: string[]) {
  return inv.filter((id) => ITEMS[id]?.category === 'fragment').length
}

export function itemsByCategory(inv: string[]) {
  return {
    keys: inv.filter((id) => ITEMS[id]?.category === 'key'),
    fragments: inv.filter((id) => ITEMS[id]?.category === 'fragment'),
    strange: inv.filter((id) => ITEMS[id]?.category === 'strange'),
  }
}
