// The pin marks the character's head. Move only the name when projections intersect.
export function placeLabels(canvas: HTMLCanvasElement) {
  const buttons = canvas.parentElement?.querySelectorAll<HTMLButtonElement>('.kw-name')
  if (!buttons?.length) return
  const span = canvas.clientWidth
  const stem = parseFloat(getComputedStyle(buttons[0]).getPropertyValue('--stem'))
  const labels = Array.from(buttons, (button) => {
    const half = button.offsetWidth / 2
    const x = Math.max(half + 4, Math.min(span - half - 4, button.offsetLeft))
    const base = button.offsetTop - stem
    return { button, half, x, shift: x - button.offsetLeft, base, height: button.offsetHeight }
  }).sort((a, b) => b.base - a.base)
  const placed: { x: number; top: number; half: number }[] = []
  for (const { button, half, x, shift, base, height } of labels) {
    let bottom = base
    for (const other of placed) {
      if (Math.abs(other.x - x) < half + other.half + 5) bottom = Math.min(bottom, other.top - 5)
    }
    placed.push({ x, top: bottom - height, half })
    button.style.setProperty('--shift', `${shift}px`)
    button.style.setProperty('--lift', `${base - bottom}px`)
  }
}
