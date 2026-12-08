import type { ScreenPoint } from './hatsuInteractions'

const SCORCHABLE_ELEMENTS =
  'main p, main li, main a, main h2, main h3, main img, .group-badge, [data-hatsu-character]'

export function risingSunTargets(target: HTMLElement, center: ScreenPoint, radius: number) {
  const caught = Array.from(document.querySelectorAll<HTMLElement>(SCORCHABLE_ELEMENTS)).filter(
    (candidate) => {
      const rect = candidate.getBoundingClientRect()
      if (!rect.width || !rect.height) return false
      return (
        Math.hypot(rect.left + rect.width / 2 - center.x, rect.top + rect.height / 2 - center.y) <
        radius
      )
    },
  )
  return new Set([target, ...caught])
}
