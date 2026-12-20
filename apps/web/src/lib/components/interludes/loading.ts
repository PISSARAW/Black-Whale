import { writable } from 'svelte/store'

export const interludeActive = writable(false)
let pending = 0
let finish: number | undefined

// Bridge the handoff from the router to a lazy module and then its 3D canvas.
export function loadingInterlude(_node?: HTMLElement) {
  if (finish !== undefined) cancelAnimationFrame(finish)
  finish = undefined
  pending++
  interludeActive.set(true)
  return {
    destroy() {
      if (--pending) return
      finish = requestAnimationFrame(() => {
        finish = undefined
        interludeActive.set(false)
      })
    },
  }
}

const key = 'black-whale:interlude'
let last = 0

export function nextIssue(count: number) {
  try {
    const saved = Number(sessionStorage.getItem(key))
    if (Number.isSafeInteger(saved) && saved > 0) last = saved
  } catch {
    // Private browsing can disable storage.
  }
  return (last % count) + 1
}

export function markShown(issue: number) {
  last = issue
  try {
    sessionStorage.setItem(key, String(issue))
  } catch {
    // Keep rotating in memory.
  }
}
