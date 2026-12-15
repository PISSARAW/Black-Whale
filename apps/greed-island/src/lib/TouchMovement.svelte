<script lang="ts">
  import { SvelteSet } from 'svelte/reactivity'
  import { onMount } from 'svelte'
  import type { Control } from './three/fieldMovement'

  let {
    press,
    release,
    disabled = false,
  }: {
    press: (source: string, control: Control) => void
    release: (source: string) => void
    disabled?: boolean
  } = $props()

  let gesture: number | undefined
  let knob = $state({ x: 0, y: 0 })
  let sprint = $state(false)
  let held = new SvelteSet<Control>()

  $effect(() => {
    if (disabled) reset()
  })

  function apply(next: SvelteSet<Control>) {
    for (const control of held) if (!next.has(control)) release('touch-stick:' + control)
    for (const control of next) if (!held.has(control)) press('touch-stick:' + control, control)
    held = next
  }

  function steer(event: PointerEvent & { currentTarget: HTMLButtonElement }) {
    if (gesture !== event.pointerId) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - bounds.left - bounds.width / 2
    const y = event.clientY - bounds.top - bounds.height / 2
    const length = Math.hypot(x, y)
    const radius = bounds.width * 0.28
    const ratio = Math.min(1, radius / (length || 1))
    knob = { x: x * ratio, y: y * ratio }
    const next = new SvelteSet<Control>()
    if (length > 8) {
      if (Math.abs(x) > length * 0.35) next.add(x < 0 ? 'left' : 'right')
      if (Math.abs(y) > length * 0.35) next.add(y < 0 ? 'forward' : 'back')
    }
    if (sprint && next.size) next.add('run')
    apply(next)
  }

  function grab(event: PointerEvent & { currentTarget: HTMLButtonElement }) {
    if (gesture !== undefined || event.button !== 0) return
    gesture = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    steer(event)
  }

  function reset() {
    gesture = undefined
    knob = { x: 0, y: 0 }
    apply(new SvelteSet())
  }

  function end(event: PointerEvent) {
    if (gesture === event.pointerId) reset()
  }

  function toggleSprint() {
    sprint = !sprint
    if (!held.size) return
    const next = new SvelteSet(held)
    if (sprint) next.add('run')
    else next.delete('run')
    apply(next)
  }

  onMount(() => {
    window.addEventListener('blur', reset)
    return () => {
      window.removeEventListener('blur', reset)
      reset()
    }
  })
</script>

<div class="touch-movement" role="group" aria-label="Déplacement tactile">
  <button
    type="button"
    class="touch-stick"
    {disabled}
    aria-label="Glisser pour se déplacer"
    onpointerdown={grab}
    onpointermove={steer}
    onpointerup={end}
    onpointercancel={end}
    onlostpointercapture={end}
    oncontextmenu={(event) => event.preventDefault()}
  >
    <span class="touch-directions" aria-hidden="true"><i>↑</i><i>←</i><i>→</i><i>↓</i></span>
    <span class="touch-knob" style:translate={knob.x + 'px ' + knob.y + 'px'} aria-hidden="true"
    ></span>
  </button>
  <button type="button" class="touch-sprint" {disabled} aria-pressed={sprint} onclick={toggleSprint}
    >Courir</button
  >
</div>

<style>
  .touch-movement {
    position: absolute;
    left: var(--hud-gap, 12px);
    bottom: var(--touch-bottom, 12px);
    z-index: 3;
    display: none;
    align-items: flex-end;
    gap: 0.45rem;
  }
  .touch-stick,
  .touch-sprint {
    padding: 0;
    color: #fff2d6;
    border: 1px solid #e6e3c772;
    background: #172421df;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
  .touch-stick {
    position: relative;
    width: var(--touch-stick-size, 108px);
    aspect-ratio: 1;
    border-radius: 50%;
  }
  .touch-directions {
    position: absolute;
    inset: 5px;
    display: grid;
    grid-template: '. up .' 1fr 'left . right' 1fr '. down .' 1fr / 1fr 1fr 1fr;
    place-items: center;
    pointer-events: none;
  }
  .touch-directions i {
    font-style: normal;
  }
  .touch-directions i:nth-child(1) {
    grid-area: up;
  }
  .touch-directions i:nth-child(2) {
    grid-area: left;
  }
  .touch-directions i:nth-child(3) {
    grid-area: right;
  }
  .touch-directions i:nth-child(4) {
    grid-area: down;
  }
  .touch-knob {
    position: absolute;
    inset: 32%;
    border-radius: 50%;
    background: #6b796b;
    border: 1px solid #f1efdf7d;
    pointer-events: none;
  }
  .touch-sprint {
    min-height: 44px;
    padding: 0 0.48rem;
    border-radius: 0.45rem;
    font-size: 0.75rem;
  }
  .touch-sprint[aria-pressed='true'] {
    background: #edcc9d;
    color: #24281f;
  }
  @media (pointer: coarse), (max-width: 760px) {
    .touch-movement {
      display: flex;
    }
  }
</style>
