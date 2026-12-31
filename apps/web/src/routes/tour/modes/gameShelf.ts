import type { GameId } from '$lib/games/library'

export function move(shelf: HTMLUListElement | undefined, direction: number) {
  if (!shelf) return
  const gap = parseFloat(getComputedStyle(shelf).columnGap)
  const pitch = (shelf.firstElementChild?.getBoundingClientRect().width ?? 0) + gap
  const count = Math.max(1, Math.floor(shelf.clientWidth / pitch) - 1)
  shelf.scrollBy({
    left: direction * count * pitch,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}
export function reveal(shelf: HTMLUListElement | undefined, id: GameId, expanded: boolean) {
  const button = shelf?.querySelector<HTMLButtonElement>('[data-cover="' + id + '"]')
  if (!button || !shelf || expanded) return
  const outer = shelf.getBoundingClientRect()
  const item = button.getBoundingClientRect()
  const gutter = parseFloat(getComputedStyle(shelf).paddingLeft)
  if (item.left < outer.left + gutter - 1) shelf.scrollLeft += item.left - outer.left - gutter
  else if (item.right > outer.right - gutter + 1)
    shelf.scrollLeft += item.right - outer.right + gutter
}

export function revealSelection(shelf: HTMLUListElement | undefined) {
  shelf?.querySelector('[aria-pressed="true"]')?.scrollIntoView({
    block: 'nearest',
    inline: 'nearest',
    behavior: 'instant',
  })
}
