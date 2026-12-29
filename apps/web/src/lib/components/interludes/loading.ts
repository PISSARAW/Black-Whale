import { writable } from 'svelte/store'

export const surpriseDestination = writable<string | null>(null)

export function showSurprise(event: MouseEvent & { currentTarget: HTMLAnchorElement }) {
  if (
    event.defaultPrevented ||
    event.button ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return
  event.preventDefault()
  surpriseDestination.set(event.currentTarget.href)
}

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

export function nextIssue(count: number, random = false) {
  try {
    const saved = Number(sessionStorage.getItem(key))
    if (Number.isSafeInteger(saved) && saved > 0) last = saved
  } catch {
    // Private browsing can disable storage.
  }
  return random && count > 1 ? randomIssue(count) : (last % count) + 1
}

function randomIssue(count: number) {
  // Draw uniformly from the remaining cards, skipping the last visible one.
  const skip = last > 0 && last <= count ? last : 0
  const issue = 1 + Math.floor(Math.random() * (skip ? count - 1 : count))
  return skip && issue >= skip ? issue + 1 : issue
}

export function markShown(issue: number) {
  last = issue
  try {
    sessionStorage.setItem(key, String(issue))
  } catch {
    // Keep rotating in memory.
  }
}
