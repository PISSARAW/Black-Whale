import { writable } from 'svelte/store'

export type RoomMembership = { code: string; player: string }
const storageKey = 'greed-island-competition'
const membership = writable<RoomMembership | undefined>(undefined)
export const competitionMember = { subscribe: membership.subscribe }

export function restoreMembership() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    if (saved && typeof saved.code === 'string' && typeof saved.player === 'string')
      membership.set(saved)
  } catch {
    /* unavailable storage */
  }
}

export function saveMembership(member?: RoomMembership) {
  membership.set(member)
  try {
    if (member) sessionStorage.setItem(storageKey, JSON.stringify(member))
    else sessionStorage.removeItem(storageKey)
  } catch {
    /* unavailable storage */
  }
}
