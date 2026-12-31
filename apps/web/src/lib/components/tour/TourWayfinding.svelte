<script lang="ts">
  import { dialogTrigger } from '$lib/components/navigationDialog'
  import { t } from '$lib/i18n'
  import { visitName, visitWords } from '$lib/tour/visitWords'
  import { primaryDirection, walkChoices } from '$lib/tour/visitDirections'
  import type { Vec2 } from '@black-whale/scene-kit/tour/types'
  import TourGroundGuides from './TourGroundGuides.svelte'
  import { tourWords } from '$lib/tour/workspaceWords'
  import { walkWords } from '$lib/tour/walkWords'
  import { roomExits } from '$lib/tour/walkExits'
  import type { VisitWalk } from '$lib/tour/visitWalk.svelte'
  import type { TourNavigationState } from '$lib/tour/pageNavigationState.svelte'
  import type { Space } from '@black-whale/scene-kit/tour/types'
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
  const exits = $derived(room ? roomExits(ship, plan, room.id) : [])
  let stopped = $state.raw<{ entry: Vec2; at: Vec2 } | null>(null)
  // Replan once after the visitor stops, never for each frame or camera turn.
  $effect(() => {
    const entry = walk.entry,
      at = position
    if (walk.destination || !entry) {
      stopped = null
      return
    }
    if (at[0] === entry[0] && at[1] === entry[1]) {
      stopped = null
      return
    }
    const timer = setTimeout(() => (stopped = { entry, at }), 180)
    return () => clearTimeout(timer)
  })
  const origin = $derived(stopped?.entry === walk.entry ? stopped?.at : walk.entry)
  const choices = $derived(origin && !walk.destination ? walkChoices(plan, origin, exits) : [])
  const arrows = $derived(primaryDirection(choices, heading))

  let nearby: HTMLDialogElement
  const label = $derived($visitName)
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
  {#if !small && !walk.prefs.split}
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
        class="share-map"
        aria-label={$visitWords.split}
        title={$visitWords.split}
        onclick={() => (walk.prefs.split = true)}><WalkIcon name="split" /></button
      >
      <button
        class="expand"
        aria-label={$walkWords.map + ' · ' + $tourWords.plans}
        title={$tourWords.plans}
        onclick={dialogTrigger(walk.openPlan)}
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
    {#if !quiet && choices.length}
      <button
        class="nearby"
        aria-label={$visitWords.nearby}
        title={$visitWords.nearby}
        onclick={dialogTrigger(() => nearby.showModal())}><WalkIcon name="street" /></button
      >
    {/if}
    {#if !walk.prefs.split}
      <button
        aria-expanded={!small}
        aria-label={small ? $walkWords.show : $walkWords.hide}
        title={small ? $walkWords.show : $walkWords.hide}
        onclick={() => (small = !small)}><WalkIcon name={small ? 'plan' : 'minus'} /></button
      >
    {/if}
    <button
      class="mobile-arrows"
      aria-label={walk.showArrows ? $visitWords.hide : $visitWords.show}
      aria-pressed={walk.showArrows}
      onclick={() => (walk.showArrows = !walk.showArrows)}
    >
      <WalkIcon name={walk.showArrows ? 'arrows' : 'hidden'} />
    </button>
  </div>
</div>
<dialog
  bind:this={nearby}
  class="nearby-dialog"
  data-hatsu-pass
  aria-label={$visitWords.nearby}
  onkeydown={(e) => e.stopPropagation()}
  onclick={(e) => {
    if (e.target === nearby) nearby.close()
  }}
>
  <section>
    <header>
      <strong>{$visitWords.nearby}</strong><button
        aria-label={$tourWords.close}
        onclick={() => nearby.close()}><WalkIcon name="close" /></button
      >
    </header>
    {#each choices as item (item.exit)}
      <button
        class="place"
        onclick={() => {
          nearby.close()
          walk.exit(item.exit)
        }}
      >
        <span>{label(item.exit.room)}</span> <small>{Math.round(item.range)} m</small>
      </button>
    {/each}
  </section>
</dialog>
{#if !quiet && !walk.destination && !navigation.engaged}
  <TourGroundGuides {walk} {arrows} />
{/if}
{#if walk.destination}
  <button class="stop" aria-label={$walkWords.stop} onclick={() => walk.cancel()}
    ><span></span>
    {#if walk.activeExit && walk.prefs.labels}<b
        >{label(walk.activeExit.room)} · {walk.remaining} m</b
      >{/if}
    {$walkWords.stop}</button
  >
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
  .share-map {
    position: absolute;
    top: 0;
    left: 0;
    background: #101518de;
    border-radius: 0 0 13px;
  }
  .rail .mobile-arrows {
    display: none;
  }
  .mobile-arrows[aria-pressed='true'] {
    color: #ffda80;
  }
  .nearby-dialog {
    position: fixed;
    inset: 0;
    margin: auto;
    padding: 0;
    width: min(380px, calc(100vw - 24px));
    max-height: 80dvh;
    background: #101518;
    color: #faf6ec;
    border: 1px solid #ffffff2a;
    border-radius: 18px;
    overscroll-behavior: contain;
  }
  .nearby-dialog::backdrop {
    background: #05080b99;
  }
  section {
    padding: 10px 16px 16px;
  }
  header,
  .place {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .place {
    width: 100%;
    border-top: 1px solid #ffffff1a;
    text-align: start;
    padding: 10px 0;
    font-size: 14px;
  }
  .place small {
    color: #efcc7e;
    white-space: nowrap;
  }
  .stop b {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    color: #fadc89;
  }
  .stop {
    max-width: calc(100% - 24px);
    z-index: 15;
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
    .stop {
      bottom: 23%;
    }
  }
  @media (max-width: 660px), (max-height: 500px) {
    .rail .mobile-arrows {
      display: grid;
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

    .stop {
      bottom: 15%;
    }
  }
</style>
