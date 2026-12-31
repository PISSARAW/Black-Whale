import { dirname, join } from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'

// The fresh-expedition suite only observes state. Every change goes through the game.
export function installFreshProbe(filename) {
  const page = readFileSync(filename, 'utf8')
  const anchor = '  const useArtifact'
  const movement = '  function move(position: Point) {'
  if (!page.includes(anchor) || !page.includes(movement))
    throw new Error('Insertion de la sonde de terrain impossible.')
  const withImport = page.replace(
    '<script lang="ts">',
    '<script lang="ts">\n  import { sceneArtifacts as auditSceneArtifacts } from "$lib/cards/effects/stage"',
  )
  const withTrail = withImport.replace(
    movement,
    movement + '\n    auditTrail.push({ ...position })',
  )
  writeFileSync(
    filename,
    withTrail.replace(
      anchor,
      `  const auditTrail: Point[] = []
  $effect(() => {
    Object.assign(window, { cardAudit: {
      walked(start?: number) { return start === undefined ? auditTrail.length : auditTrail.slice(start) },
      status() {
        return {
          book: $state.snapshot(game.book), position: $state.snapshot(game.expedition.position),
          notice: game.notice, message: game.cardMessage, site: game.liveSite, sector: game.sector?.id, entrance: game.entrance?.entry,
          props: auditSceneArtifacts(game.book, game.sector?.id).map(({ key, id, actor, source, point, wild }) => ({ key, id, actor, source, point, wild })),
        }
      },
    } })
  })
  const useArtifact`,
    ),
  )
}

// Install only in a disposable copy. The probe positions the camera and prepares prerequisites.
// Card actions run through the tree rendered by the actual game.
export function installProbe(filename) {
  let page = readFileSync(filename, 'utf8')
  function replace(anchor, next) {
    if (!page.includes(anchor)) throw new Error(`Point d’insertion absent · ${anchor}`)
    page = page.replace(anchor, next)
  }
  replace(
    "  import './island.css'",
    "  import { worldSites } from '@black-whale/island-kit/worldPassages'\n  import { participantPosition } from '$lib/cards/effects/worldActors'\n  import { cityArrival } from '$lib/townRoads'\n  import './island.css'",
  )
  replace(
    '<script lang="ts">',
    '<script lang="ts">\n  import { sceneArtifacts as auditSceneArtifacts } from "$lib/cards/effects/stage"',
  )
  const stateFile = join(dirname(filename), 'expeditionState.svelte.ts')
  const state = readFileSync(stateFile, 'utf8')
  const waypoint = 'this.destination = { ...point }'
  if (!state.includes(waypoint)) throw new Error('Insertion de la sonde de destination impossible.')
  writeFileSync(
    stateFile,
    state
      .replace(
        'export class ExpeditionState {',
        'export class ExpeditionState {\n  auditWaypoint: Point | undefined',
      )
      .replace(waypoint, 'this.auditWaypoint = { ...point }\n        ' + waypoint),
  )
  replace(
    'nearby={game.nearArtifact}',
    'nearby={auditFocus === undefined ? game.nearArtifact : auditSceneArtifacts(game.book, game.sector?.id).find((prop) => prop.key === auditFocus)}',
  )
  replace(
    '  const useArtifact',
    `  let auditFocus = $state<number>()
  $effect(() => {
    Object.assign(window, { cardAudit: {
      reset(data: { id: string; key: number; book: typeof game.expedition.book; site?: string }) {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
        game.fieldOpen = game.bookOpen = game.paused = false
        game.sector = undefined
        game.destination = undefined
        auditFocus = undefined
        game.auditWaypoint = undefined
        game.cardCue = undefined
        game.cardMessage = ''
        const place = data.site ?? ({ '102': '50', '266': '54', '711': '16' } as Record<string, string>)[data.id]
        const base = place ? worldSites.get(place) : participantPosition(data.book, data.id === '074' ? 'gor' : 'lat')
        game.expedition = { ...startExpedition(), book: data.book, bridgeOpen: true,
          position: { ...(base ?? game.departure) } }
        if (data.id === '102') game.book.rivals.mot = [1, 2, 3].map((index) => ({ id: '017', key: game.book.serial + index }))
        if (data.id === '017') game.book.field.fields.santé = 'Anomalie'
        game.exploring = true
      },
      openVoucherSlot() { game.book.rivals.mot = [] },
      setLuck(luck: typeof game.book.luck) { game.book.luck = luck },
      focus(key?: number) { auditFocus = key },
      walk(point: Point) { game.destination = point },
      enter(site: string) { visitSector(site) },
      arriveAtWaypoint() {
        if (!game.auditWaypoint) return
        const point = cityArrival(game.auditWaypoint) ?? game.auditWaypoint
        game.auditWaypoint = undefined
        game.destination = undefined
        if (game.scene) game.scene.relocateWithCard(point)
        else move(point)
      },
      back() { game.sector = undefined; game.destination = undefined; auditFocus = undefined },
      readyForWater() { game.book.field.offset += 120_500 },
      status() {
        return {
          book: $state.snapshot(game.book), position: $state.snapshot(game.expedition.position), notice: game.notice, waypoint: game.auditWaypoint, cue: game.cardCue, message: game.cardMessage, site: game.liveSite, sector: game.sector?.id, entrance: game.entrance?.entry,
          props: auditSceneArtifacts(game.book, game.sector?.id).map(({ key, id, materialKey, actor, copyKey, station, choice, wild, source, point }) =>
            ({ key, id, materialKey, actor, copyKey, station, choice, wild, source, point })),
        }
      },
    } })
  })
  const useArtifact`,
  )
  writeFileSync(filename, page)
}
