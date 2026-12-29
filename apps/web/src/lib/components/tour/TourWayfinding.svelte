<script lang="ts">
  import { t, locale, portugueseWalk, spanishWalk, arabicWalk } from '$lib/i18n'
  import { portugueseName } from '$lib/i18n/tour/portugueseNames'
  import { spanishName } from '$lib/i18n/tour/spanishNames'
  import { arabicName } from '$lib/i18n/tour/names'
  import { tourWords } from '$lib/tour/workspaceWords'
  import { walkWords } from '$lib/tour/walkWords'
  import { exitDirections, roomExits, reachableExits } from '$lib/tour/walkExits'
  import type { VisitWalk } from '$lib/tour/visitWalk.svelte'
  import type { TourNavigationState } from '$lib/tour/pageNavigationState.svelte'
  import type { Space } from '$lib/tour/types'
  import type { Ship } from '$lib/tour/blueprint'
  import WalkIcon from './WalkIcon.svelte'

  let {
    walk,
    navigation,
    ship,
    quiet,
    route,
  }: {
    walk: VisitWalk
    navigation: TourNavigationState
    ship: Ship
    quiet: boolean
    route: unknown
  } = $props()
  let small = $state(false)
  const plan = $derived(walk.plan ?? ship.plans.get(navigation.tierId)!)
  const room = $derived(navigation.currentSpace)
  const position = $derived(navigation.position)
  const heading = $derived(navigation.heading)
  const mapWidth = $derived(plan.tier.kind === 'interior' ? 40 : 100)
  const mapHeight = $derived(mapWidth * 0.68)
  const box = $derived(
    [position[0] - mapWidth / 2, position[1] - mapHeight / 2, mapWidth, mapHeight].join(' '),
  )
  const rooms = $derived(
    plan.spaces.map((space) => ({
      space,
      points: space.footprint.map((p) => p.join(',')).join(' '),
    })),
  )
  const exits = $derived(
    room && walk.entry ? reachableExits(plan, walk.entry, roomExits(ship, plan, room.id)) : [],
  )
  const arrows = $derived(exitDirections(exits, position, heading))

  function label(space: Space) {
    if ($portugueseWalk) return portugueseName(space.name)
    if ($spanishWalk) return spanishName(space.name)
    if ($arabicWalk) return arabicName(space.name)
    return $locale === 'fr' ? space.nameFr : space.name
  }
  function visit(space: Space) {
    walk.cancel()
    navigation.goToSpace(space)
  }
  function interrupt(e: KeyboardEvent) {
    if (e.key === 'Escape' && walk.destination) {
      e.preventDefault()
      walk.cancel()
    }
  }
  function stopOnOverlay(e: Event) {
    if (
      e.target instanceof Element &&
      e.target.closest('button,summary,select,a,input') &&
      !e.target.closest('.exit, .stop')
    )
      walk.cancel()
  }
</script>

<svelte:document onkeydown={interrupt} onpointerdown={stopOnOverlay} />

<div class="locator" class:small class:touch={navigation.touch} class:guided={!!route}>
  {#if !small}
    <div class="map">
      <svg viewBox={box} aria-label={$walkWords.map} role="group">
        {#each rooms as { space, points } (space.id)}
          <polygon
            {points}
            class:here={space.id === room?.id}
            class:corridor={space.category === 'corridor'}
            tabindex="-1"
            role="button"
            aria-label={$t.tour.goTo(label(space))}
            onclick={() => visit(space)}
            onkeydown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') visit(space)
            }}
          >
            <title>{label(space)}</title>
          </polygon>
        {/each}
        <g pointer-events="none">
          {#each plan.doorways as door (door)}
            <line x1={door.start[0]} y1={door.start[1]} x2={door.end[0]} y2={door.end[1]} />
          {/each}
          <g
            transform={'translate(' +
              position.join(' ') +
              ') scale(' +
              mapWidth / 160 +
              ') rotate(' +
              (-heading * 180) / Math.PI +
              ')'}
          >
            <path d="M0 0 -19 -32 Q0 -42 19 -32Z" fill="#ffda774d" />
            <path
              d="M0 -10 8 8 0 5 -8 8Z"
              fill="#ffdb70"
              stroke="#181710"
              stroke-width="1.7"
              stroke-linejoin="round"
            />
          </g>
          {#if walk.destination}
            <circle
              cx={walk.destination[0]}
              cy={walk.destination[1]}
              r={mapWidth * 0.023}
              fill="#fff"
              stroke="#161616"
            />
          {/if}
        </g>
      </svg>
      <button
        class="expand"
        aria-label={$walkWords.map + ' · ' + $tourWords.plans}
        title={$tourWords.plans}
        onclick={walk.openPlan}
      >
        <WalkIcon name="expand" />
      </button>
    </div>
  {/if}
  <div class="rail">
    <button
      class="compass"
      aria-label={$walkWords.north}
      title={$walkWords.north}
      onclick={() => walk.recenter()}
    >
      <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
        <g transform={'rotate(' + (heading * 180) / Math.PI + ' 20 20)'}>
          <path d="M20 6 26 21 20 18 14 21Z" fill="#ff826b" />
          <path d="M20 34 14 21 20 18 26 21Z" fill="#fffaf0" />
        </g>
      </svg>
    </button>
    <button
      aria-expanded={!small}
      aria-label={small ? $walkWords.show : $walkWords.hide}
      title={small ? $walkWords.show : $walkWords.hide}
      onclick={() => (small = !small)}><WalkIcon name={small ? 'plan' : 'minus'} /></button
    >
  </div>
</div>

{#if !quiet && walk.showArrows && !walk.destination && !navigation.engaged}
  <div role="group" aria-label={$walkWords.exits} class="directions">
    {#each arrows as item (item.exit)}
      {@const name = $t.tour.goTo(label(item.exit.room))}
      <button
        class="exit"
        style:left={item.left + '%'}
        style:top={item.top + '%'}
        title={name}
        aria-label={name}
        onclick={() => walk.exit(item.exit)}
      >
        <span style:transform={'rotate(' + item.angle + 'rad)'}><WalkIcon name="arrow" /></span>
        <b>{label(item.exit.room)}</b>
      </button>
    {/each}
  </div>
{/if}
{#if walk.destination}
  <button class="stop" onclick={() => walk.cancel()}><span></span>{$walkWords.stop}</button>
{:else if walk.blocked}
  <output class="stop">{$walkWords.blocked}</output>
{/if}

<style>
  .locator {
    position: absolute;
    z-index: 12;
    display: flex;
    align-items: end;
    gap: 8px;
    left: 16px;
    bottom: 16px;
  }
  .map,
  .rail button,
  .stop {
    background: #101518ed;
    border: 1px solid #ffffff30;
    color: #fff9ed;
    box-shadow: 0 3px 14px #0005;
    border-radius: 15px;
  }
  .map {
    position: relative;
    width: clamp(168px, 16vw, 236px);
    overflow: hidden;
  }
  .map svg {
    width: 100%;
    display: block;
  }
  polygon {
    fill: #303d46;
    stroke: #94a3ac;
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
    cursor: pointer;
  }
  polygon.corridor {
    fill: #1e272d;
  }
  polygon.here {
    fill: #795c32;
    stroke: #efca79;
  }
  polygon:hover,
  polygon:focus-visible {
    fill: #947746;
  }
  line {
    stroke: #faf0cd;
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
  }
  .rail {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  button {
    display: grid;
    place-items: center;
    cursor: pointer;
    min-width: 44px;
    min-height: 44px;
  }
  .rail button {
    border-radius: 50%;
  }
  button:hover,
  button:focus-visible {
    color: #ffdc81;
    border-color: #efca79;
  }
  button:focus-visible {
    outline: 2px solid #efca79;
  }
  .expand {
    position: absolute;
    bottom: 0;
    right: 0;
    background: #101518de;
    border-radius: 13px 0 0;
  }
  .directions {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .exit {
    position: absolute;
    pointer-events: auto;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    width: 48px;
    height: 48px;
  }
  .exit span {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #1418178c;
    color: #fffbe8;
    border: 1px solid #fff7;
    box-shadow: 0 2px 6px #0003;
  }
  .exit span :global(svg) {
    width: 29px;
    height: 29px;
    stroke-width: 2.6;
  }
  .exit b {
    position: absolute;
    bottom: 100%;
    white-space: nowrap;
    display: none;
    background: #101518ef;
    padding: 6px 10px;
    border-radius: 9px;
    color: #ffe7a4;
    font-size: 12px;
    max-width: 180px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .exit:is(:hover, :focus-visible) span {
    background: #ffdf8d;
    color: #181608;
  }
  .exit:is(:hover, :focus-visible) b {
    display: block;
  }
  .stop {
    position: absolute;
    bottom: 15%;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    font-size: 13px;
    padding: 12px;
    white-space: nowrap;
  }
  .stop span {
    background: #fadc89;
    width: 10px;
    height: 10px;
    border-radius: 2px;
  }
  .locator.touch {
    left: auto;
    right: 12px;
    top: calc(var(--tool-top, 12px) + 52px);
    bottom: auto;
    flex-direction: column;
    align-items: end;
  }
  .touch .map {
    width: 128px;
  }
  .touch .rail {
    flex-direction: row;
  }
  @media (max-width: 760px) {
    .locator {
      left: auto;
      right: 12px;
      top: calc(var(--tool-top, 12px) + 52px);
      bottom: auto;
      flex-direction: column;
      align-items: end;
    }
    .map,
    .touch .map {
      width: 118px;
    }
    .rail {
      flex-direction: row;
    }
    .locator.guided {
      right: 12px;
      top: calc(var(--tool-top, 12px) + 52px);
    }
    .directions {
      inset: 9% 0 10%;
    }
    .exit b {
      display: none !important;
    }
    .stop {
      bottom: 23%;
    }
  }
  @media (max-height: 520px) {
    .locator,
    .locator.touch,
    .locator.guided {
      flex-direction: row;
      right: 68px;
      top: var(--tool-top, 12px);
      bottom: auto;
      left: auto;
      align-items: start;
    }
    .locator .map {
      width: 105px;
    }
    .locator .rail {
      flex-direction: row;
    }
    .directions {
      inset: 8% 14% 11%;
    }
    .stop {
      bottom: 15%;
    }
  }
</style>
