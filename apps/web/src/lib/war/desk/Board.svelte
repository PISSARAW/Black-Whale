<script lang="ts">
  import { tick } from 'svelte'
  import { link } from '$lib/i18n'
  import type { Investigation } from './journal.svelte'
  import { clampPoint, cuttings, type Cutting } from './arrange'
  import { toggle, type Point } from './model'
  import Icon from './Icon.svelte'
  import Scene from './Scene.svelte'
  import { section } from './section'
  import './print.css'
  let { desk, fr }: { desk: Investigation; fr: boolean } = $props()
  const file = $derived(desk.file)
  const cards = $derived(cuttings(file, desk.suspects))
  const initial = $derived(['lineage', 'rights'].includes(file.key) ? 16 : 34)
  let rotation = $state(0)
  const angle = $derived((initial + rotation + 3600) % 360)
  const model = $derived(section(file.cutaway ?? file.plan, angle))
  let orbit: { x: number; y: number; angle: number; room?: string } | null = null
  function enterRoom(e: PointerEvent) {
    if (!orbit?.room || Math.hypot(e.clientX - orbit.x, e.clientY - orbit.y) > 5) return
    desk.room = orbit.room
    desk.open('plan')
  }
  function rotate(e: PointerEvent) {
    if (!orbit || Math.abs(e.clientX - orbit.x) < 4) return
    rotation = Math.round((orbit.angle + ((e.clientX - orbit.x) * 300) / board.clientWidth) % 360)
  }
  function turn(e: KeyboardEvent) {
    if (e.key === 'Home') rotation = 0
    else if (e.key === 'ArrowLeft') rotation -= 10
    else if (e.key === 'ArrowRight') rotation += 10
    else return
    e.preventDefault()
  }
  const picked = $derived([...file.people, ...file.suspects].find((c) => c.id === desk.selected))
  const pos = (key: string) => desk.work.positions[key] ?? cards.find((c) => c.id === key)!
  let board: HTMLDivElement
  let drag: { id: number; start: Point; original: Point; scale: number } | null = null
  let moved = false
  let top = $state('')
  let zoom = $state(1)
  let scroll: HTMLDivElement
  let origin: HTMLButtonElement
  let close = $state<HTMLButtonElement>()
  const hint = $derived(
    fr
      ? 'Déplacez le portrait à la souris ou avec les flèches.'
      : 'Drag a portrait or use the arrow keys.',
  )
  function begin(e: PointerEvent, card: Cutting) {
    if (!e.isPrimary || e.button !== 0) return
    const target = e.currentTarget as HTMLButtonElement
    target.setPointerCapture(e.pointerId)
    top = card.id
    moved = false
    drag = {
      id: e.pointerId,
      start: { x: e.clientX, y: e.clientY },
      original: pos(card.id),
      scale: 1000 / board.getBoundingClientRect().width,
    }
  }
  function move(e: PointerEvent, card: Cutting) {
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.start.x,
      dy = e.clientY - drag.start.y
    if (!moved && Math.hypot(dx, dy) < 5) return
    moved = true
    desk.work.positions[card.id] = clampPoint(
      card,
      drag.original.x + dx * drag.scale,
      drag.original.y + dy * drag.scale,
    )
  }
  function keys(e: KeyboardEvent, card: Cutting) {
    const map: Record<string, number[]> = {
      ArrowLeft: [-16, 0],
      ArrowRight: [16, 0],
      ArrowUp: [0, -16],
      ArrowDown: [0, 16],
    }
    if (!map[e.key]) return
    e.preventDefault()
    const [dx, dy] = map[e.key]
    const p = pos(card.id)
    top = card.id
    desk.work.positions[card.id] = clampPoint(card, p.x + dx, p.y + dy)
  }
  async function pick(e: MouseEvent, id: string) {
    if (e.detail && moved) {
      moved = false
      return
    }
    origin = e.currentTarget as HTMLButtonElement
    desk.inspect(id)
    await tick()
    if (picked) close?.focus({ preventScroll: true })
  }
  function dismiss() {
    desk.selected = ''
    origin?.focus({ preventScroll: true })
  }
  async function magnify(step: number) {
    const x = (scroll.scrollLeft + scroll.clientWidth / 2) / scroll.scrollWidth
    const y = (scroll.scrollTop + scroll.clientHeight / 2) / scroll.scrollHeight
    zoom = Math.max(1, Math.min(2, zoom + step))
    await tick()
    scroll.scrollLeft = x * scroll.scrollWidth - scroll.clientWidth / 2
    scroll.scrollTop = y * scroll.scrollHeight - scroll.clientHeight / 2
  }
  function reset() {
    rotation = 0
    zoom = 1
    desk.work.positions = {}
    top = ''
    desk.open('board')
  }
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === 'Escape') {
      if (picked) dismiss()
      else desk.open('board')
    }
  }}
/>
<div class="pinboard" class:connecting={desk.linking}>
  <div class="paper-viewport" bind:this={scroll}>
    <div class="zoom-sheet" style:width={zoom * 100 + '%'} style:height={zoom * 100 + '%'}>
      <div class="paper-field" bind:this={board}>
        <div
          class="turntable"
          role="slider"
          aria-label={fr ? 'Faire pivoter la scène' : 'Rotate scene'}
          aria-valuemin="0"
          aria-valuemax="359"
          aria-valuenow={angle}
          tabindex="0"
          onpointerdown={(e) => {
            if (e.isPrimary && e.button === 0) {
              orbit = {
                x: e.clientX,
                y: e.clientY,
                angle: rotation,
                room: (e.target as SVGElement).dataset.room,
              }
              e.currentTarget.setPointerCapture(e.pointerId)
            }
          }}
          onpointermove={rotate}
          onpointerup={enterRoom}
          onlostpointercapture={() => (orbit = null)}
          onkeydown={turn}
        >
          <svg class="room-targets" viewBox="0 0 1000 700" aria-hidden="true">
            <g transform={model.matrix}>
              {#each model.rooms.filter((r) => r.name) as room (room.key)}
                <path d={room.path} data-room={room.key}><title>{room.name}</title></path>
              {/each}
            </g>
          </svg>
        </div>
        <Scene {desk} {cards} {model} position={pos} {fr} />
        {#each cards as card (card.id)}
          {@const p = pos(card.id)}
          {@const crossed = desk.work.struck.includes(card.id)}
          <button
            type="button"
            class="cast-marker"
            data-piece={card.id}
            class:top={top === card.id}
            class:linked={desk.from === card.id || desk.selected === card.id}
            class:crossed
            class:faded={!card.refs.some((i) => desk.active.includes(i)) ||
              (desk.focus !== null && !card.refs.includes(desk.focus))}
            class:lit={desk.focus !== null && card.refs.includes(desk.focus)}
            style:left={p.x / 10 + '%'}
            style:top={p.y / 7 + '%'}
            style:width={card.width / 10 + '%'}
            title={card.role + ' · ' + hint}
            aria-label={card.name + (card.role ? ' · ' + card.role : '')}
            onpointerdown={(e) => begin(e, card)}
            onpointermove={(e) => move(e, card)}
            onpointercancel={() => (drag = null)}
            onpointerup={() => (drag = null)}
            onkeydown={(e) => keys(e, card)}
            onclick={(e) => pick(e, card.id)}
          >
            <img draggable="false" alt="" src={'/photos/portraits/' + card.id + '.webp'} />
            <strong>{card.name}</strong><small>{card.role}</small>
          </button>
        {/each}
      </div>
    </div>
  </div>
  <div class="legend">
    <strong>{file.key === 'rights' ? (fr ? 'Niveau 3' : 'Tier 3') : file.room}</strong>
    <span
      >{desk.suspects
        ? fr
          ? 'Théories de lecteurs'
          : 'Reader theories'
        : fr
          ? 'Reconstitution'
          : 'Reconstruction'}</span
    >
  </div>
  {#if picked}
    <section class="subject">
      <button
        type="button"
        class="dismiss"
        bind:this={close}
        aria-label={fr ? 'Fermer' : 'Close'}
        onclick={dismiss}><Icon name="close" /></button
      >
      <span class="eyebrow">{picked.role}</span>
      <h3>{picked.name}</h3>
      {#if picked.source}
        <p class="testimony">{picked.source.title} · {picked.source.test}</p>
        <a class="source-link" href={$link(picked.source.href + '&chapter=' + desk.chapter)}
          >{fr ? 'Théorie de' : 'Theory by'} {picked.source.author} ↗</a
        >
      {/if}
      {#each picked.refs as i (i)}
        {@const clue = file.clues[i]}
        <button
          class="recheck"
          onclick={() => {
            desk.focus = i
            dismiss()
          }}><b>Ch. {clue.chapter}</b> {clue.title}</button
        >
      {/each}
      <div class="person-links">
        <button onclick={() => (desk.work.struck = toggle(desk.work.struck, picked.id))}>
          {desk.work.struck.includes(picked.id)
            ? fr
              ? 'Rétablir'
              : 'Restore'
            : fr
              ? 'Écarter de ma piste'
              : 'Rule out of my theory'}
        </button>
        <a href={$link('/characters/' + picked.id)}>{fr ? 'Portrait' : 'Profile'} ↗</a>
      </div>
    </section>
  {/if}
  {#if desk.linking}
    <p class="link-hint" aria-live="polite">
      {desk.from
        ? fr
          ? 'Choisissez un second portrait. Répétez pour retirer le lien.'
          : 'Pick a second portrait. Repeat to disconnect.'
        : fr
          ? 'Sélectionnez deux portraits.'
          : 'Pick two portraits to connect.'}
    </p>
  {/if}
  {#if file.suspects.length}
    <button
      class="leads"
      aria-pressed={desk.suspects}
      onclick={() => {
        desk.open('board')
        desk.suspects = !desk.suspects
        zoom = 1
      }}
    >
      <Icon name="people" size={17} />{desk.suspects
        ? fr
          ? 'Témoins'
          : 'Witnesses'
        : fr
          ? 'Suspects'
          : 'Suspects'}
    </button>
  {/if}
  <div class="board-tools">
    <button
      aria-pressed={desk.linking}
      onclick={() => {
        desk.from = ''
        desk.selected = ''
        desk.linking = !desk.linking
      }}><Icon name="connect" />{fr ? 'Relier' : 'Link'}</button
    >
    <button
      class="rotate"
      aria-label={fr ? 'Tourner de 45 degrés' : 'Turn 45 degrees'}
      title={fr ? 'Faire pivoter' : 'Rotate'}
      onclick={() => (rotation = (rotation + 45) % 360)}><Icon name="rotate" /></button
    >
    <button
      onclick={reset}
      title={fr ? 'Recentrer la scène' : 'Reset layout'}
      aria-label={fr ? 'Recentrer la scène' : 'Reset layout'}><Icon name="centre" /></button
    >
    <button
      disabled={zoom === 1}
      onclick={() => magnify(-0.5)}
      aria-label={fr ? 'Réduire' : 'Zoom out'}><Icon name="minus" /></button
    >
    <output>{zoom * 100}%</output>
    <button
      disabled={zoom === 2}
      onclick={() => magnify(0.5)}
      aria-label={fr ? 'Agrandir' : 'Zoom in'}><Icon name="plus" /></button
    >
  </div>
</div>
