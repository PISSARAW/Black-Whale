<script lang="ts">
  import { tick } from 'svelte'
  import Portrait from '../../theories/workspace/Portrait.svelte'
  import Icon from '../../theories/workspace/Icon.svelte'
  import { base } from '$app/paths'
  import { type Clip, type Shot } from './score'
  import type { Desk } from './desk.svelte'
  import { passengerPhoto, isApproximatePortrait } from '$lib/photos'
  import { panning } from './gestures'
  let { desk }: { desk: Desk } = $props()
  let wrap = $state<HTMLDivElement>()
  let width = $state(0),
    inset = $state(0),
    height = $state(0),
    left = $state(0)
  const fr = $derived(desk.fr)
  const mobile = $derived(width > 0 && width < 660)
  const unit = $derived.by(() => {
    const columns = Math.max(1, Math.min(7, desk.layout.length))
    const preferred = Math.min(300, Math.max(145, (width - inset) / columns))
    return Math.round((mobile ? 116 : preferred) * desk.zoom)
  })
  const line = $derived(mobile ? 58 : height > 790 ? 76 : height > 655 ? 67 : 56)
  const layout = $derived(desk.layout)
  const rows = $derived(desk.lanes)
  const overflow = $derived(Math.max(0, unit * layout.length + inset - width))
  const active = $derived(layout.clips.find((c) => c.shot === desk.active))
  const pos = $derived(active ? (active.start + 0.5) * unit : 0)
  const focus = $derived(
    desk.paths.find((p) => p.b.shot === desk.active || p.a.shot === desk.active),
  )
  const limit = $derived(Math.max(1, layout.length * unit))
  const maxRows = $derived(height < 640 ? 2 : height < 748 || mobile ? 3 : 4)
  const windowSize = $derived(Math.max(1, width - inset))
  let over = $state.raw<Shot>()
  let seeking = $state(false)
  function focusScreen(node: HTMLElement) {
    const resize = () => {
      height = node.ownerDocument.documentElement.clientHeight
    }
    resize()
    window.addEventListener('resize', resize)
    return { destroy: () => window.removeEventListener('resize', resize) }
  }
  function centre(node: HTMLDivElement, clip: Clip) {
    const x = (clip.start + 0.5) * unit
    const top = clip.row * line
    const bottom = top + line
    const visible = node.clientHeight - 34
    if (top < node.scrollTop) node.scrollTop = top
    else if (bottom > node.scrollTop + visible) node.scrollTop = bottom - visible
    node.scrollTo({ left: Math.max(0, x - windowSize * 0.46), behavior: 'instant' })
  }
  $effect(() => {
    const node = wrap,
      c = active
    void [desk.revision, unit, line, windowSize, maxRows]
    if (!node || !c || !width || seeking) return
    void tick().then(() => centre(node, c))
  })
  function point(e: PointerEvent) {
    if (!wrap) return
    const x = e.clientX - wrap.getBoundingClientRect().left - inset + wrap.scrollLeft
    const i = Math.max(0, Math.floor(x / unit))
    const c = layout.clips.find((p) => p.start === i)
    if (c && c.shot !== desk.active) desk.go(c.shot)
  }
  function seek(e: PointerEvent) {
    if (e.button !== 0) return
    seeking = true
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    point(e)
  }
  function hover(e: PointerEvent, s?: Shot) {
    if (e.pointerType === 'mouse' && !desk.playing && !desk.inspect) over = s
  }
  $effect(() => {
    const s = over
    if (!s || s === desk.active || desk.playing || desk.inspect || desk.panel) return
    const timer = setTimeout(() => (desk.preview = s), 185)
    return () => {
      clearTimeout(timer)
      desk.preview = undefined
    }
  })
  function thumb(s: Shot) {
    const p = s.people[0]?.id
    const img = base + s.image
    const portrait = s.code === '409.1' ? 'borksen' : p
    if (portrait && portraitCut(s) && !isApproximatePortrait(portrait))
      return passengerPhoto(portrait) ?? img
    return img
  }
  function portraitCut(s: Shot) {
    return (
      s.image.includes('black-whale-at-sea') ||
      s.image.includes('globe-preview') ||
      ['408.1', '409.1', '411.3'].includes(s.code)
    )
  }
  function connector(a: Clip, b: Clip) {
    const x = (a.start + 0.23) * unit,
      y = (a.row + 0.5) * line,
      tx = (b.start + 0.23) * unit,
      ty = (b.row + 0.5) * line
    const dy = (ty - y) / 2
    if (!dy)
      return 'M' + x + ' ' + y + ' Q' + (x + tx) / 2 + ' ' + (y - line * 0.98) + ' ' + tx + ' ' + ty
    return (
      'M' +
      x +
      ' ' +
      y +
      ' C' +
      x +
      ' ' +
      (y + dy) +
      ' ' +
      tx +
      ' ' +
      (ty - dy) +
      ' ' +
      tx +
      ' ' +
      ty
    )
  }
  function zoom(delta: number) {
    desk.zoom = Math.round(Math.max(0.45, Math.min(2.2, desk.zoom + delta)) * 100) / 100
  }
</script>

<div
  use:focusScreen
  class="strip"
  style:--line={line + 'px'}
  style:--cell={unit + 'px'}
  style:--rows={Math.max(1, Math.min(rows.length, maxRows))}
  class:tight={unit < 101}
>
  <div
    class="roll"
    bind:this={wrap}
    bind:clientWidth={width}
    use:panning={zoom}
    onscroll={(e) => (left = e.currentTarget.scrollLeft)}
  >
    <div class="roll-inner">
      <button
        class="track-options"
        bind:clientWidth={inset}
        onclick={() => desk.open('tracks')}
        aria-expanded={desk.panel === 'tracks'}
      >
        <Icon name="folder" size={16} />{fr ? 'Pistes' : 'Tracks'}<span>{rows.length}</span><b>+</b>
      </button>
      <div
        class="measure"
        style:width={limit + 'px'}
        role="group"
        aria-label={fr ? 'Échelle temporelle' : 'Time scale'}
        onpointerdown={seek}
        onpointermove={(e) => {
          if (seeking) point(e)
        }}
        onlostpointercapture={() => (seeking = false)}
        onpointerup={() => (seeking = false)}
      >
        {#each layout.bands as band (band.label)}
          <button
            class:at={band.shots.includes(desk.active!)}
            style:width={band.size * unit + 'px'}
            onclick={(e) => {
              if (!e.detail) desk.go(band.shots[0]!)
            }}>{band.label}</button
          >
        {/each}
        {#if active}<span class="needle" style:left={pos + 'px'}></span>{/if}
      </div>
      <div class="names">
        {#each rows as row (row.id)}
          <div class="track-name" style:--tone={row.color}>
            <button
              class="isolate"
              aria-pressed={desk.solo === row.id}
              title={row.label}
              aria-label={(desk.solo
                ? fr
                  ? 'Rétablir les pistes'
                  : 'Restore tracks'
                : fr
                  ? 'Isoler '
                  : 'Solo ') + row.label}
              onclick={() => desk.isolate(row.id)}
            >
              {#if row.actor}<Portrait actor={row.actor} size={mobile ? 25 : 34} />{:else}<span
                  class="symbol"><Icon name="ship" size={19} /></span
                >{/if}
              <span>{row.label}</span>
            </button>
            <button
              class="mute"
              aria-label={(fr ? 'Masquer ' : 'Hide ') + row.label}
              disabled={desk.selected.length === 1}
              onclick={() => desk.select(row.id)}><Icon name="show" size={16} /></button
            >
          </div>
        {/each}
      </div>
      <div class="film" style:height={rows.length * line + 'px'} style:width={limit + 'px'}>
        {#each rows as row, i (row.id)}
          <div class="track" style:top={line * i + 'px'} style:--tone={row.color}></div>
        {/each}
        {#each layout.clips as c (c.shot.id + ':' + c.row)}
          {@const s = c.shot}
          {@const on = desk.active === s}
          {@const related = focus && (focus.a.shot === s || focus.b.shot === s)}
          <button
            class="cut"
            class:on
            class:related
            class:near={desk.simultaneous.includes(s)}
            aria-current={on ? 'step' : undefined}
            aria-label={'Ch. ' + s.number + ' · ' + s.name}
            data-shot={s.code}
            title={s.name}
            style:--tone={rows[c.row]?.color}
            style:left={c.start * unit + 'px'}
            style:top={c.row * line + 'px'}
            onclick={() => {
              over = undefined
              desk.go(s)
            }}
            onpointerenter={(e) => hover(e, s)}
            onpointerleave={(e) => hover(e)}
          >
            <img draggable="false" alt="" src={thumb(s)} loading="lazy" />
            <span>{s.short}</span>
          </button>
        {/each}
        <svg class="lines" width={limit} height={line * rows.length} aria-hidden="true">
          {#each desk.paths as path (path.edge.from + path.edge.to)}
            {@const { a, b } = path}
            <g class:lit={path === focus} class:causal={path.edge.kind === 'cause'}>
              <path d={connector(a, b)} />
              {#each [a, b] as c (c.shot.id + ':' + c.row)}
                <circle cx={(c.start + 0.23) * unit} cy={(c.row + 0.5) * line} r="3" />
              {/each}
            </g>
          {/each}
        </svg>
        {#if active}<div class="playhead" style:left={pos + 'px'}></div>{/if}
      </div>
    </div>
  </div>
  <div class="overview">
    <div class="zoom">
      <button
        aria-label={fr ? 'Dézoomer' : 'Zoom out'}
        disabled={desk.zoom <= 0.45}
        onclick={() => zoom(-0.2)}>−</button
      >
      <button aria-label={fr ? 'Zoom initial' : 'Reset zoom'} onclick={() => (desk.zoom = 1)}
        >{Math.round(desk.zoom * 100)} %</button
      >
      <button
        aria-label={fr ? 'Zoomer' : 'Zoom in'}
        disabled={desk.zoom >= 2.2}
        onclick={() => zoom(0.2)}>+</button
      >
    </div>
    <div class="overview-map">
      <svg viewBox="0 0 1000 26" preserveAspectRatio="none" aria-hidden="true">
        {#each layout.clips as c (c.shot.id + ':' + c.row)}<rect
            x={(1000 * c.start) / Math.max(1, layout.length)}
            y={2 + (c.row * 22) / rows.length}
            width={Math.max(1, 955 / layout.length)}
            height={Math.max(1, 20 / rows.length - 1)}
            fill={rows[c.row]?.color}
          />{/each}
      </svg>
      <div
        class="extent"
        style:left={(left / limit) * 100 + '%'}
        style:width={Math.min(1, windowSize / limit) * 100 + '%'}
      ></div>
      <span style:left={(pos / limit) * 100 + '%'}></span>
      <input
        aria-label={fr ? 'Parcourir la frise' : 'Scroll timeline'}
        type="range"
        min="0"
        max={overflow || 1}
        disabled={!overflow}
        value={left}
        oninput={(e) => {
          if (wrap) wrap.scrollLeft = e.currentTarget.valueAsNumber
        }}
      />
    </div>
    <button
      class="locate"
      title={fr ? 'Revenir à la scène' : 'Locate scene'}
      aria-label={fr ? 'Revenir à la scène' : 'Locate scene'}
      onclick={() => desk.revision++}><Icon name="compass" /></button
    >
  </div>
</div>
