import type { Atlas, Pin, XY } from '../types'
import { political } from '../styles/political'
import { position } from './sheet'
export function escapeText(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}
export type Project = (at: XY) => XY
export function line(points: XY[], project: Project) {
  return points
    .map((p) =>
      project(p)
        .map((n) => n.toFixed(2))
        .join(','),
    )
    .join(' ')
}
export function terrain(a: Atlas, project: Project) {
  const colors = political(a.patches)
  const palette = {
    land: '#43786f',
    isle: '#80b9a2',
    ocean: '#10344a',
    member: '#af9061',
    nation: '#39776b',
  }
  return a.patches
    .map(
      (p) =>
        '<polygon points="' +
        line(p.ring, project) +
        '" fill="' +
        (colors.get(p.id) ?? palette[p.band]) +
        '" stroke="#9ccfc3" stroke-width="1.2"/>',
    )
    .join('')
}
export function markers(pins: Pin[], project: Project, numbering = pins) {
  const boxes: { x: number; y: number; w: number }[] = []
  return pins
    .map((pin) => {
      const at = position(pin)
      if (!at) return ''
      const [x, y] = project(at),
        title = numbering.indexOf(pin) + 1 + ' · ' + pin.label
      const dot =
        '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="4" fill="#ffcf79" stroke="#092236"><title>' +
        escapeText(title) +
        '</title></circle>'
      const w = title.length * 10 + 12,
        left = x + w + 8 > 1590 ? x - w - 8 : x + 8
      if (
        left < 4 ||
        boxes.some((b) => Math.abs(b.y - y) < 24 && b.x < left + w && left < b.x + b.w)
      )
        return dot
      boxes.push({ x: left, y, w })
      return (
        dot +
        '<text x="' +
        left +
        '" y="' +
        (y + 5) +
        '" fill="white" stroke="#092236" stroke-width="4" paint-order="stroke" font-size="16">' +
        escapeText(title) +
        '</text>'
      )
    })
    .join('')
}
