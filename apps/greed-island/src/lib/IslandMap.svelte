<script lang="ts">
  import { onDestroy } from 'svelte'
  import { SvelteSet } from 'svelte/reactivity'
  import LocationMap from './LocationMap.svelte'
  import { guidedMapArrival, planIslandWalk, walkingPace, walkingPlace } from './islandWalk'
  import { islandWidth, islandDepth } from '@black-whale/island-kit/geography'
  import { bridgeIsClear, type IslandEffect } from './interactionEffect'
  import { places, type PlaceId } from './island'
  import { distance, stepToward, walk, walkable, type Point } from './terrain'

  let {
    position,
    bridgeOpen,
    effect: interactionEffect,
    onMove,
    onInteract,
    onBlocked,
    onSector,
    walkingOnly = false,
    paused = false,
  }: {
    position: Point
    bridgeOpen: boolean
    effect: IslandEffect | undefined
    onMove: (point: Point) => void
    onInteract: () => void
    onBlocked: (message: string) => void
    walkingOnly?: boolean
    paused?: boolean
    onSector?: (id: string) => void
  } = $props()

  const directions: Record<string, Point> = {
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    KeyA: { x: -1, y: 0 },
    KeyD: { x: 1, y: 0 },
    KeyW: { x: 0, y: -1 },
    KeyS: { x: 0, y: 1 },
  }

  const heldKeys = new SvelteSet<string>()
  let path: Point[] = []
  let guidedArrival = $state.raw<ReturnType<typeof guidedMapArrival>>()
  let frame = 0
  let previousTime: number | undefined

  function direction() {
    let x = 0
    let y = 0
    for (const key of heldKeys) {
      x += directions[key].x
      y += directions[key].y
    }
    return { x: Math.sign(x), y: Math.sign(y) }
  }

  function advance(seconds: number, time: number) {
    const bridgeClear = bridgeIsClear(bridgeOpen, interactionEffect, time)
    const pace = seconds * walkingPace(position)
    const input = direction()
    if (input.x || input.y) {
      const target = { x: position.x + input.x, y: position.y + input.y * (3 / 2) }
      return walk(position, stepToward(position, target, pace), bridgeClear)
    }

    const target = path[0]
    if (!target) return position

    const next = stepToward(position, target, pace)
    if (bridgeOpen && !bridgeClear && !walkable(next, false)) return position
    if (next === target) path.shift()
    return next
  }

  function tick(time: number) {
    frame = 0
    const elapsed = Math.min((time - (previousTime ?? time)) / 1000, 0.04)
    const next = advance(elapsed, time)
    if (distance(position, next) > 0.001) onMove(next)

    if (heldKeys.size || path.length) {
      previousTime = time
      wake()
    } else {
      previousTime = undefined
      guidedArrival = undefined
    }
  }

  function wake() {
    if (!frame) frame = requestAnimationFrame(tick)
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    previousTime = undefined
    heldKeys.clear()
    path = []
    guidedArrival = undefined
  }

  $effect(() => {
    if (paused) stop()
  })
  onDestroy(stop)

  function isMapInput(event: KeyboardEvent) {
    return event.target instanceof Element && Boolean(event.target.closest('[data-map-controls]'))
  }

  function keydown(event: KeyboardEvent) {
    if (paused || isMapInput(event)) return
    const hasModifier = () => event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
    if (hasModifier()) return
    if (event.key.toLowerCase() === 'e' && !event.repeat) onInteract()
    if (!Object.hasOwn(directions, event.code)) return

    event.preventDefault()
    if (!event.repeat) {
      path = []
      guidedArrival = undefined
      heldKeys.add(event.code)
      wake()
    }
  }

  function keyup(event: KeyboardEvent) {
    heldKeys.delete(event.code)
  }

  export function walkTo(point: Point) {
    if (paused) return false
    const route = planIslandWalk({
      from: position,
      to: point,
      bridgeOpen: bridgeIsClear(bridgeOpen, interactionEffect, performance.now()),
    })
    heldKeys.clear()
    path = route ?? []
    guidedArrival = route ? guidedMapArrival(position, point) : undefined
    if (route) wake()
    else onBlocked('Ce terrain est impraticable.')
  }

  function terrainClick(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
    if (event.detail === 0) return
    const rect = event.currentTarget.getBoundingClientRect()
    walkTo({
      x: ((event.clientX - rect.left) / rect.width) * islandWidth,
      y: ((event.clientY - rect.top) / rect.height) * islandDepth,
    })
  }

  function choosePlace(id: PlaceId) {
    walkTo(walkingPlace(position, places[id]))
  }

  function travelTo(id: PlaceId) {
    const { x, y } = places[id]
    if (!walkable({ x, y }, bridgeIsClear(bridgeOpen, interactionEffect, performance.now()))) {
      onBlocked('La destination est inaccessible.')
      return
    }
    stop()
    onMove({ x, y })
  }
</script>

<svelte:window onkeydown={keydown} onkeyup={keyup} onblur={stop} />

<LocationMap
  {position}
  {bridgeOpen}
  {guidedArrival}
  onWalk={choosePlace}
  onLocalWalk={walkTo}
  onTravel={walkingOnly ? undefined : travelTo}
  {onSector}
  onTerrain={terrainClick}
/>
