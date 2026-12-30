import { controller, controls } from '$lib/games/gamepad'

const arrows = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']

function shortcut(root: HTMLElement, key: number, panel: HTMLDialogElement | null) {
  if (key === 1) {
    if (panel) panel.close()
    else root.querySelector<HTMLElement>('.clash-back, .clash-home')?.click()
    return true
  }
  if (key !== 4 && key !== 5) return false
  if (!panel) {
    const action = key === 5 ? '.clash-setup-footer .clash-primary, .quick' : '.clash-back'
    root.querySelector<HTMLElement>(action)?.click()
  }
  return true
}

function select(root: HTMLElement, key: number) {
  const panel = document.querySelector<HTMLDialogElement>('dialog[open]')
  if (panel && !root.contains(panel)) return
  const area = panel ?? root
  const current = document.activeElement
  if (key === 8 || shortcut(root, key, panel)) return
  if (!area.contains(current)) {
    const first = area.querySelector<HTMLElement>(
      '[data-first],.character-grid [aria-pressed=true],.stage-choice-grid [aria-pressed=true],.clash-setup-footer .clash-primary',
    )
    if (first) {
      first.focus()
      return
    }
  }
  controls(area, key)
}

function nativeInput(event: KeyboardEvent) {
  if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return true
  return Boolean(
    (event.target as Element)?.closest('select,textarea,input,video,[contenteditable]'),
  )
}

export function menuNavigation(root: HTMLElement) {
  const playing = () => root.classList.contains('clash-game--playing')
  const stop = controller((key) => {
    if (playing()) return
    root.dataset.device = 'pad'
    select(root, key)
  })
  function keys(event: KeyboardEvent) {
    if (playing() || nativeInput(event)) return
    if (document.querySelector('dialog[open]')) return
    const key = arrows.indexOf(event.key)
    if (key < 0 && event.key !== 'Escape') return
    if (!root.contains(document.activeElement) && document.activeElement !== document.body) return
    event.preventDefault()
    root.dataset.device = 'keys'
    select(root, key < 0 ? 1 : key + 12)
  }
  function pointer() {
    delete root.dataset.device
  }
  root.addEventListener('pointerdown', pointer)
  window.addEventListener('keydown', keys)
  return {
    destroy() {
      stop()
      root.removeEventListener('pointerdown', pointer)
      window.removeEventListener('keydown', keys)
    },
  }
}
