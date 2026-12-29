type Button = number
type Point = { x: number; y: number }
const targets =
  'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,[tabindex="0"]'
function visible(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>(targets)].filter(
    (el) =>
      el.getClientRects().length &&
      !el.closest('[inert],[hidden]') &&
      getComputedStyle(el).visibility !== 'hidden',
  )
}
function point(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}
function score(origin: Point, target: Point, key: Button) {
  const dx = target.x - origin.x,
    dy = target.y - origin.y
  const ahead = [-dy, dy, -dx, dx][key - 12]
  const side = Math.abs(key < 14 ? dx : dy)
  if (ahead < 4) return Infinity
  return ahead + side * 2 + (side * side) / ahead
}
function focus(el?: HTMLElement) {
  if (!el) return
  el.focus({ preventScroll: true })
  el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
function step(root: HTMLElement, key: Button) {
  const list = visible(root)
  const active = document.activeElement
  if (!(active instanceof HTMLElement) || !list.includes(active))
    return focus(root.querySelector<HTMLElement>('[aria-current=page]') ?? list[0])
  if (active instanceof HTMLSelectElement && key >= 14) {
    active.selectedIndex = Math.min(
      active.options.length - 1,
      Math.max(0, active.selectedIndex + (key === 15 ? 1 : -1)),
    )
    active.dispatchEvent(new Event('change', { bubbles: true }))
    return
  }
  const from = point(active)
  let nearest: HTMLElement | undefined,
    best = Infinity
  for (const el of list) {
    const value = score(from, point(el), key)
    if (value < best) {
      nearest = el
      best = value
    }
  }
  focus(nearest)
}
export function controls(root: HTMLElement, key: Button) {
  if (key >= 12) return step(root, key)
  if (key === 0) {
    const active = document.activeElement
    if (active instanceof HTMLElement && root.contains(active)) active.click()
    else focus(visible(root)[0])
    return
  }
  const tabs = [...root.querySelectorAll<HTMLAnchorElement>('.hub-menu nav a')]
  if (!tabs.length) return
  const index = tabs.findIndex((a) => a.hasAttribute('aria-current'))
  if (key === 1) tabs[0].click()
  if (key === 4 || key === 5) {
    const next = tabs[(index + tabs.length + (key === 5 ? 1 : -1)) % tabs.length]
    next.click()
    focus(next)
  }
}
function pressed(pad: Gamepad) {
  const key = [8, 0, 1, 4, 5, 12, 13, 14, 15].find((i) => pad.buttons[i]?.pressed)
  if (key !== undefined) return key
  if (Math.abs(pad.axes[1]) > 0.65) return pad.axes[1] < 0 ? 12 : 13
  if (Math.abs(pad.axes[0]) > 0.65) return pad.axes[0] < 0 ? 14 : 15
  return -1
}
export function controller(handle: (key: Button) => void) {
  if (!navigator.getGamepads) return () => {}
  let last = -1,
    repeat = 0,
    frame = 0
  function poll(time: number) {
    frame = requestAnimationFrame(poll)
    if (document.hidden) return
    const pad = [...navigator.getGamepads()].find((p) => p?.connected && p.mapping === 'standard')
    const key = pad ? pressed(pad) : -1
    if (key >= 0 && (key !== last || (key >= 12 && time >= repeat))) {
      handle(key)
      repeat = time + (last === key ? 145 : 420)
    }
    last = key
  }
  try {
    navigator.getGamepads()
  } catch {
    return () => {}
  }
  frame = requestAnimationFrame(poll)
  return () => cancelAnimationFrame(frame)
}
