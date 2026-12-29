<script lang="ts">
  import { locale } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { move, mix, bearing } from './motion'
  import { camera, marker, pinPositions } from './chart'
  import MapPeople from './MapPeople.svelte'
  import { trail } from './mapPeople'
  import type { Stage } from './journeyReader'

  let {
    stage,
    stages,
    portrait,
    observer,
    follow,
    history = [],
    mini = false,
    yaw = 0,
    pause,
    jump,
  }: {
    stage: Stage
    stages: Stage[]
    portrait?: string
    observer?: string
    history?: Stage[]
    follow?: (id: string) => void
    mini?: boolean
    yaw?: number
    pause?: () => void
    jump?: (i: number) => void
  } = $props()
  let fr = $derived($locale === 'fr')
  let overview = $state(false)
  let deck = $derived(overview && !!stage.chart.deck)
  let { layer, at } = $derived(marker(stage, deck))
  let pins = $derived(pinPositions(stages, stage, deck))
  let full = $derived(overview || mini || layer.drawing.id.startsWith('interior-'))
  let destination = $derived({
    ...camera(layer, at, full),
    id: layer.drawing.id,
    px: at[0],
    py: at[1],
    angle: stage.lens.heading,
  })
  type Position = typeof destination
  let previous: Position | undefined
  let moving = $state.raw<Position>()
  let frame = $derived(moving ?? destination)
  $effect(() => {
    const from = previous
    const to = destination
    previous = to
    moving = undefined
    if (!from || from.id !== to.id) return
    return move(680, (t) => {
      moving =
        t === 1
          ? undefined
          : {
              id: to.id,
              x: mix(from.x, to.x, t),
              y: mix(from.y, to.y, t),
              scale: mix(from.scale, to.scale, t),
              px: mix(from.px, to.px, t),
              py: mix(from.py, to.py, t),
              angle: bearing(from.angle, to.angle, t),
            }
    })
  })
  let selected = $state('')
  let route = $derived(observer && !mini ? trail(history, observer, deck) : [])
  let zoom = $state(1)
  let width = $state(520),
    height = $state(300)
  let ratio = $derived(Math.max(0.01, Math.min(width / 520, height / 300)))
  let offset = $state({ x: 0, y: 0 })
  let drag: { x: number; y: number; k: number; start: typeof offset } | null = null
  const uid = $props.id()
  let k = $derived(zoom * frame.scale)
  let tx = $derived(260 - frame.x * k + offset.x),
    ty = $derived(148 - frame.y * k + offset.y)
  let x = $derived(tx + frame.px * k),
    y = $derived(ty + frame.py * k)
  let subject = $derived(
    !deck && stage.cast.people.find((p) => p.characterId === (observer ?? stage.people[0]?.id)),
  )
  let pinX = $derived(subject ? tx + subject.at[0] * k : x)
  let pinY = $derived(subject ? ty + subject.at[1] * k : y)
  let portraitY = $derived(pinY > 72 && (pinY < y || pinY > y + 75) ? pinY - 38 : pinY + 38)
  let drawing = $derived(layer.drawing)
  const label = $derived(fr ? 'Plan du lieu' : 'Location map')
  function reset() {
    selected = ''
    offset = { x: 0, y: 0 }
    zoom = 1
  }
  $effect(() => {
    void stage
    void overview
    reset()
  })
  function pan(e: PointerEvent) {
    if (!drag) return
    const limit = (v: number, edge: number) => Math.max(-edge, Math.min(edge, v))
    offset = {
      x: limit(drag.start.x + (e.clientX - drag.x) * drag.k, zoom * 240),
      y: limit(drag.start.y + (e.clientY - drag.y) * drag.k, zoom * 135),
    }
  }
</script>

<div class="sea" class:mini bind:clientWidth={width} bind:clientHeight={height}>
  <svg
    class="plan"
    viewBox="0 0 520 300"
    preserveAspectRatio="xMidYMid meet"
    role="img"
    aria-label={label + ' · ' + layer.label}
    onpointerdown={(e) => {
      if (mini) return
      pause?.()
      selected = ''
      const rect = e.currentTarget.getBoundingClientRect()
      drag = {
        x: e.clientX,
        y: e.clientY,
        k: Math.max(520 / rect.width, 300 / rect.height),
        start: offset,
      }
      e.currentTarget.setPointerCapture(e.pointerId)
    }}
    onpointermove={pan}
    onlostpointercapture={() => (drag = null)}
  >
    <defs>
      <pattern id={uid + 'grid'} width="28" height="28" patternUnits="userSpaceOnUse" x={tx} y={ty}>
        <path d="M28 0H0V28" stroke="#487280" stroke-opacity=".27" stroke-width="1" fill="none" />
      </pattern>
      <clipPath id={uid + 'portrait'}><circle r="19" /></clipPath>
    </defs>
    <rect width="520" height="300" fill={'url(#' + uid + 'grid)'} />
    <g transform={'translate(' + tx + ' ' + ty + ') scale(' + k + ')'} stroke-linejoin="round">
      <polygon
        points={drawing.hull.join(' ')}
        fill="#122d37"
        stroke="#799ca5"
        stroke-width={(mini ? 4 : 1.55) / k}
      />
      <path
        d={drawing.rooms}
        stroke="#608796"
        stroke-width={(mini ? 2.5 : 0.74) / k}
        fill="#20434d"
        fill-rule="evenodd"
      />
      <polygon
        points={layer.shape.join(' ')}
        stroke="#f3cb73"
        fill="#806537"
        fill-opacity=".72"
        stroke-width={(mini ? 5 : 1.6) / k}
      />
      {#if !mini}
        <path
          d={drawing.fixtures}
          stroke="#a2c2bf"
          fill="#bacdc2"
          fill-opacity=".17"
          stroke-opacity=".66"
          stroke-width={0.75 / k}
        />
        <path d={drawing.doors} stroke="#c9ded6" stroke-width={2 / k} fill="none" />
      {/if}
    </g>
    {#if !deck && !mini}
      {#if stage.cast.line}
        <path
          d={'M' + (tx - 2.52 * k) + ',' + (ty + 0.35 * k) + 'v' + 5 * k}
          stroke="white"
          opacity=".8"
          stroke-width="1.5"
        />
      {/if}
    {/if}
    {#if route.length > 1}
      <polyline
        points={route.map((p) => tx + p.x * k + ',' + (ty + p.y * k)).join(' ')}
        stroke="#f4cf77"
        stroke-dasharray="4 4"
        stroke-width="1.7"
        fill="none"
      />
      {#each route.slice(0, -1) as spot (spot)}
        <circle cx={tx + spot.x * k} cy={ty + spot.y * k} r="4" fill="#192d34" stroke="#f4cf77" />
      {/each}
    {/if}
    {#if !deck}
      <path
        transform={'translate(' +
          x +
          ' ' +
          y +
          ') rotate(' +
          (-(frame.angle + yaw) * 180) / Math.PI +
          ')'}
        d="M0 0 -29 -69 Q0 -83 29 -69Z"
        fill="#ffe49c"
        fill-opacity=".28"
      />
    {/if}
    <circle
      cx={x}
      cy={y}
      r={mini ? 28 : 11}
      fill="#efc45d"
      fill-opacity=".25"
      stroke="#f3cf79"
      stroke-width={mini ? 4 : 1}
    />
    <circle
      cx={x}
      cy={y}
      r={mini ? 15 : 5}
      fill="#ffcf63"
      stroke="#19282d"
      stroke-width={mini ? 4 : 1.5}
    />
    {#if !mini && portrait && !stage.masked}
      <g transform={'translate(' + pinX + ' ' + portraitY + ')'}>
        <path d={portraitY < pinY ? 'M-8 17 L0 30 8 17' : 'M-8 -17 L0 -30 8 -17'} fill="#f3cb73" />
        <circle r="21.5" fill="#091115" stroke="#f3cb73" stroke-width="2" />
        <image
          href={portrait}
          x="-19"
          y="-19"
          width="38"
          height="38"
          clip-path={'url(#' + uid + 'portrait)'}
          preserveAspectRatio="xMidYMid slice"
        />
      </g>
    {/if}
  </svg>
  {#if !mini}
    {#each pins as pin (pin.step)}
      {@const px = tx + pin.x * k}
      {@const py = ty + pin.y * k}
      {#if Math.hypot(px - x, py - y) > 32 && (!portrait || Math.hypot(px - pinX, py - portraitY) > 48) && px > 24 && px < 454 && py > 36 && py < 239}
        <button
          class="pin"
          style:left={width / 2 + (px - 260) * ratio + 'px'}
          style:top={height / 2 + (py - 150) * ratio + 'px'}
          aria-label={pin.title}
          title={pin.title}
          onclick={() => jump?.(pin.step)}>{pin.step + 1}</button
        >
      {/if}
    {/each}
    {#if !deck && !stage.masked}
      <MapPeople
        {stage}
        {observer}
        {pause}
        {follow}
        geometry={{ width, height, ratio, k, tx, ty }}
        bind:active={selected}
      />
    {/if}
    <div class="map-label">
      {stage.masked
        ? fr
          ? 'Dernier repère connu · Chambre 3101'
          : 'Last known location · Room 3101'
        : layer.label}
      {#if route.length > 1}<small
          >{fr ? ' · Positions successives' : ' · Previous positions'}</small
        >{/if}
    </div>
    {#if stage.chart.deck || !drawing.id.startsWith('interior-')}
      <button
        class="level"
        aria-pressed={overview}
        onclick={() => {
          pause?.()
          overview = !overview
        }}
      >
        <ShipIcon name="layers" />{overview
          ? fr
            ? 'Recentrer'
            : 'Recenter'
          : fr
            ? 'Vue d’ensemble'
            : 'Overview'}
      </button>
    {/if}
    <div class="map-zoom">
      <button
        aria-label={fr ? 'Zoom avant' : 'Zoom in'}
        disabled={zoom >= 3}
        onclick={() => {
          pause?.()
          zoom = Math.min(3, zoom * 1.4)
        }}>+</button
      >
      <button
        aria-label={fr ? 'Zoom arrière' : 'Zoom out'}
        disabled={zoom <= 0.42}
        onclick={() => {
          pause?.()
          zoom = Math.max(0.42, zoom / 1.4)
        }}>−</button
      >
      <button aria-label={fr ? 'Recentrer la carte' : 'Recenter map'} onclick={reset}
        ><ShipIcon name="place" /></button
      >
    </div>
  {/if}
</div>

<style>
  .sea,
  .plan {
    display: block;
    width: 100%;
    height: 100%;
    position: relative;
    overflow: hidden;
  }
  .sea {
    background: radial-gradient(ellipse at 42% 52%, #153744, #091923);
    isolation: isolate;
  }
  .plan {
    cursor: grab;
    touch-action: none;
    user-select: none;
  }
  .plan:active {
    cursor: grabbing;
  }
  .mini .plan {
    cursor: pointer;
    touch-action: auto;
    pointer-events: none;
  }
  .sea .pin,
  .sea .level,
  .map-zoom,
  .map-label {
    color: #f4f2e9;
    background: #0a191fef;
    position: absolute;
    box-shadow: 0 1px 5px #0005;
    font: 520 0.8rem/1.3 var(--font-sans);
    border-radius: 5px;
  }
  .sea .pin {
    transform: translate(-50%, -50%);
    border: 1px solid #afc8c8;
    width: 27px;
    height: 27px;
    border-radius: 50%;
  }
  .sea .level,
  .map-zoom button {
    min-height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
  }
  .sea .level {
    top: 10px;
    left: 10px;
    padding: 0 0.72rem;
  }
  .map-zoom {
    top: 10px;
    right: 10px;
  }
  .map-zoom button {
    width: 37px;
    font-size: 1.15rem;
  }
  .map-zoom button + button {
    border-top: 1px solid #c9e6f02e;
  }
  .map-label {
    bottom: 10px;
    left: 10px;
    max-width: calc(100% - 72px);
    padding: 0.5rem 0.68rem;
    pointer-events: none;
  }
</style>
