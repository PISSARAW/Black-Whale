import { exchanges, type Exchange } from './exchanges'
import { distance, type ChildId } from './roaming'
import type { Point } from './walking'
import type { Motion } from './childMotion'

export interface Caption {
  speaker: ChildId | 'you'
  lines: Exchange
  index: 0 | 1 | 2 | 3
}
export interface Context {
  time: number
  place: string
  position: Point
  motion: Motion
  fast: boolean
  speakers: ChildId[]
}
const priority = ['walk', 'run', 'jump', 'climb', 'heap']
function activity(v: Context, previous: Point) {
  if (v.motion.grip) return v.place === 'decharge' ? 'heap' : 'climb'
  if (v.motion.airborne && v.motion.velocity > 0) return 'jump'
  if (distance(v.position, previous) < 0.001) return ''
  return v.fast ? 'run' : 'walk'
}

export function createChatter(publish: (caption: Caption | null) => void, busy = () => false) {
  let place = '',
    lastAction = '',
    pending = '',
    previous: Point = { x: 0, z: 0 }
  let deadline = 0
  let expires = 0,
    ready = 0,
    turn = 0,
    arriving = true
  let active: Caption | null = null
  let opener: ChildId | undefined, other: ChildId | undefined
  const used = new Map<string, number>()
  const recent = new Map<string, number>()
  function clear() {
    if (active) publish(null)
    active = null
    pending = ''
    lastAction = ''
    opener = other = undefined
  }
  function show(line: Caption, until: number) {
    active = line
    expires = until
    publish(line)
  }
  function answer(time: number) {
    if (active?.index !== 0 || time >= expires) return
    show({ ...active, speaker: 'you', index: 2 }, time + 2300)
  }
  function finish(time: number) {
    if (active) publish(null)
    active = null
    ready = time + (pending ? 500 : 9000)
  }
  function waiting(time: number) {
    return time < expires || (time < expires + 4000 && busy())
  }
  function progress(v: Context, line: Caption) {
    if (!opener || !v.speakers.includes(opener)) return finish(v.time)
    if (line.speaker !== 'you' && !v.speakers.includes(line.speaker)) return finish(v.time)
    if (waiting(v.time)) return
    if (line.index === 2) return show({ ...line, index: 3, speaker: opener }, v.time + 3300)
    if (line.index === 0 && other && v.speakers.includes(other))
      return show({ ...line, index: 1, speaker: other }, v.time + 3400)
    finish(v.time)
  }
  function observe(v: Context) {
    const action = activity(v, previous)
    previous = { x: v.position.x, z: v.position.z }
    if (action === lastAction) return
    lastAction = action
    if (priority.indexOf(action) < 1 || !v.speakers.length) return
    if ((recent.get(action) ?? -Infinity) + 22000 > v.time) return
    if (priority.indexOf(action) < priority.indexOf(pending)) return
    deadline = v.time + 9000
    pending = action
    ready = Math.min(ready, v.time + 450)
  }
  function begin(v: Context, topic: string) {
    const options = exchanges[topic]
    const n = used.get(topic) ?? 0
    used.set(topic, n + 1)
    recent.set(topic, v.time)
    const ids = v.speakers
    opener = ids[turn % ids.length]
    other = ids.length > 1 ? ids[(turn + 1) % ids.length] : undefined
    turn++
    if (topic === place) arriving = false
    pending = ''
    show({ speaker: opener, index: 0, lines: options[n % options.length] }, v.time + 4900)
  }
  function topic(v: Context) {
    if (pending && v.time <= deadline) return pending
    pending = ''
    if (!arriving && lastAction === 'walk' && turn % 2 === 1) return 'walk'
    return arriving || lastAction ? place : ''
  }
  function tick(v: Context) {
    if (place !== v.place) {
      clear()
      place = v.place
      arriving = true
      ready = v.time + 1000
      previous = { x: v.position.x, z: v.position.z }
    }
    observe(v)
    if (active) return progress(v, active)
    if (!v.speakers.length || v.time < ready) return
    const next = topic(v)
    if (next) begin(v, next)
  }
  return {
    tick,
    answer,
    participating: (id: ChildId) => !!active && (id === opener || id === other),
    reset() {
      clear()
      place = ''
    },
  }
}
