<script lang="ts">
  import { locale } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { move, mix, bearing } from './motion'
  import { camera, marker, pinPositions } from './chart'
  import MapPeople from './MapPeople.svelte'
  import { trail, visibleCast } from './mapPeople'
  import type { Track } from './track'
  import { passengerPhoto } from '$lib/photos'
  import { fitScene, markerLabel, project, spacedPins } from './mapFrame'
  import type { Stage } from './journeyReader'

  let {
    stage,
    stages,
    choices = [],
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
    choices?: Track['choices']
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
  let width = $state(520),
    height = $state(300)
  let area = $derived(mini ? { width: 520, height: 300 } : { width, height })
  let actors = $derived(visibleCast(stage, observer))
  let pins = $derived(observer || mini || stage.masked ? [] : pinPositions(stages, stage, deck))
  let route = $derived(observer && !mini && !deck ? trail(history, observer, false) : [])
  let showHistory = $state(false)
  let extra = $derived(showHistory ? [...route, ...pins] : [])
  let destination = $derived({
    ...(mini
      ? camera(layer, at, true)
      : fitScene(
          stage,
          actors.map((a) => a.at),
          { ...area, overview, extra },
        )),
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
    if (!from || mini || from.id !== to.id) return
    if (Object.entries(from).every(([key, value]) => to[key as keyof Position] === value)) return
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
  let zoom = $state(1)
  let offset = $state({ x: 0, y: 0 })
  let drag: { x: number; y: number; start: typeof offset } | null = null
  const uid = $props.id()
  let k = $derived(zoom * frame.scale)
  let tx = $derived(area.width / 2 - frame.x * k + offset.x),
    ty = $derived(area.height / 2 - frame.y * k + offset.y)
  let geometry = $derived({ ...area, k, tx, ty })
  let x = $derived(tx + frame.px * k),
    y = $derived(ty + frame.py * k)
  let focus = $derived(observer ?? stage.people[0]?.id)
  let subject = $derived(!deck && !mini && actors.find((a) => a.characterId === focus))
  let portrait = $derived(subject && passengerPhoto(subject.characterId))
  let pin = $derived(subject && project(geometry, subject.at))
  let occupied = $derived([{ x, y }, ...actors.map((a) => project(geometry, a.at))])
  let badge = $derived(pin && markerLabel(pin, occupied, area))
  let buttons = $derived(
    showHistory
      ? spacedPins(
          pins.map((p) => ({ ...p, ...project(geometry, [p.x, p.y]) })),
          badge ? [...occupied, badge] : occupied,
          area,
        )
      : [],
  )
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
    void observer
    showHistory = false
  })
  $effect(() => {
    void stage
    void overview
    void observer
    void showHistory
    reset()
  })
  function pan(e: PointerEvent) {
    if (!drag) return
    const limit = (v: number, edge: number) => Math.max(-edge, Math.min(edge, v))
    offset = {
      x: limit(drag.start.x + e.clientX - drag.x, zoom * width),
      y: limit(drag.start.y + e.clientY - drag.y, zoom * height),
    }
  }
</script>

<div class="sea" class:mini bind:clientWidth={width} bind:clientHeight={height}>
  <svg
    class="plan"
    viewBox={'0 0 ' + area.width + ' ' + area.height}
    preserveAspectRatio="xMidYMid meet"
    role="img"
    aria-label={label + ' · ' + layer.label}
    onpointerdown={(e) => {
      if (mini) return
      pause?.()
      selected = ''
      drag = {
        x: e.clientX,
        y: e.clientY,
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
    <rect width="100%" height="100%" fill={'url(#' + uid + 'grid)'} />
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
    {#if showHistory && route.length > 1}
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
    {#each buttons as button (button.step)}
      {#if button.x !== button.anchor.x || button.y !== button.anchor.y}
        <line
          x1={button.anchor.x}
          y1={button.anchor.y}
          x2={button.x}
          y2={button.y}
          stroke="#c6dddd"
          stroke-width="1.25"
        />
        <circle cx={button.anchor.x} cy={button.anchor.y} r="3" fill="#c6dddd" />
      {/if}
    {/each}
    {#if portrait && pin && badge}
      <line x1={pin.x} y1={pin.y} x2={badge.x} y2={badge.y} stroke="#f3cb73" stroke-width="2" />
      <g transform={'translate(' + badge.x + ' ' + badge.y + ')'}>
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
    {#each buttons as button (button.step)}
      <button
        class="pin"
        style:left={button.x + 'px'}
        style:top={button.y + 'px'}
        aria-label={button.title}
        title={button.title}
        onclick={() => jump?.(button.step)}>{button.step + 1}</button
      >
    {/each}
    {#if !deck && !stage.masked}
      <MapPeople {stage} {observer} {pause} {follow} {geometry} {choices} bind:active={selected} />
    {/if}
    <div class="map-label">
      {#if stage.masked}
        {fr ? 'Dernier repère connu · Chambre 3101' : 'Last known location · Room 3101'}
      {:else}
        {#if !deck}<ShipIcon name="eye" />{/if}{layer.label}
      {/if}
    </div>
    <div class="layers">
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
      {#if pins.length || route.length > 1}
        {@const layerName = observer
          ? fr
            ? 'Positions précédentes'
            : 'Previous positions'
          : fr
            ? 'Étapes du parcours'
            : 'Journey steps'}
        <button
          class="level"
          aria-pressed={showHistory}
          aria-label={layerName}
          title={layerName}
          onclick={() => {
            pause?.()
            showHistory = !showHistory
          }}
        >
          <ShipIcon name="route" />
          {observer ? (fr ? 'Trajet' : 'Trail') : fr ? 'Étapes' : 'Steps'}
        </button>
      {/if}
    </div>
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
    width: 32px;
    height: 32px;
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
  .layers,
  .map-zoom,
  .map-label {
    z-index: 2;
  }
  .layers {
    display: flex;
    gap: 6px;
    position: absolute;
    top: 10px;
    left: 10px;
    max-width: calc(100% - 68px);
  }
  .sea .level {
    position: static;
    padding: 0 0.62rem;
    white-space: nowrap;
  }
  .sea .level[aria-pressed='true'] {
    background: #19333c;
    color: #ffda84;
    box-shadow: inset 0 0 0 1px #e6c46e80;
  }
  @container (max-width: 325px) {
    .sea .level {
      padding: 0 0.4rem;
      gap: 0.25rem;
      font-size: 0.74rem;
    }
    .level :global(svg) {
      width: 16px;
    }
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
    display: flex;
    align-items: center;
    gap: 0.38rem;
    bottom: 10px;
    left: 10px;
    max-width: calc(100% - 72px);
    padding: 0.5rem 0.68rem;
    pointer-events: none;
  }
</style>
