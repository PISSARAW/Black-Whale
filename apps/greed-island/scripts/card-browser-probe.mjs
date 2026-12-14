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
          book: $state.snapshot(book), position: $state.snapshot(expedition.position),
          notice, message: cardMessage, site: liveSite, sector: sector?.id, entrance: entrance?.entry,
          props: auditSceneArtifacts(book, sector?.id).map(({ key, id, actor, source, point, wild }) => ({ key, id, actor, source, point, wild })),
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
    "  import { participantPosition } from '$lib/cards/effects/worldActors'\n  import { cityArrival } from '$lib/townRoads'\n  import './island.css'",
  )
  replace(
    '<script lang="ts">',
    '<script lang="ts">\n  import { sceneArtifacts as auditSceneArtifacts } from "$lib/cards/effects/stage"',
  )
  replace(
    '  let nearArtifact = $derived(',
    '  let auditFocus = $state<number>()\n  let auditWaypoint: Point | undefined\n  let nearArtifact = $derived(auditFocus !== undefined ? auditSceneArtifacts(book, sector?.id).find((prop) => prop.key === auditFocus) : ',
  )
  replace(
    '      destination = { ...point }',
    '      auditWaypoint = { ...point }\n      destination = { ...point }',
  )
  replace(
    '  const useArtifact',
    `  $effect(() => {
    Object.assign(window, { cardAudit: {
      reset(data: { id: string; key: number; book: typeof expedition.book; site?: string }) {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
        fieldOpen = bookOpen = paused = false
        sector = undefined
        destination = undefined
        auditFocus = undefined
        auditWaypoint = undefined
        cardCue = undefined
        cardMessage = ''
        const place = data.site ?? ({ '102': '50', '266': '54', '711': '16' } as Record<string, string>)[data.id]
        const base = place ? worldSites.get(place) : participantPosition(data.book, data.id === '074' ? 'gor' : 'lat')
        expedition = { ...startExpedition(), book: data.book, bridgeOpen: true,
          position: { ...(base ?? departure) } }
        if (data.id === '102') book.rivals.mot = [1, 2, 3].map((index) => ({ id: '017', key: book.serial + index }))
        if (data.id === '017') book.field.fields.santé = 'Anomalie'
        exploring = true
      },
      openVoucherSlot() { book.rivals.mot = [] },
      setLuck(luck: typeof book.luck) { book.luck = luck },
      focus(key?: number) { auditFocus = key },
      walk(point: Point) { destination = point },
      enter(site: string) { visitSector(site) },
      arriveAtWaypoint() {
        if (!auditWaypoint) return
        const point = cityArrival(auditWaypoint) ?? auditWaypoint
        auditWaypoint = undefined
        destination = undefined
        if (scene) scene.relocateWithCard(point)
        else move(point)
      },
      back() { sector = undefined; destination = undefined; auditFocus = undefined },
      readyForWater() { book.field.offset += 120_500 },
      status() {
        return {
          book: $state.snapshot(book), position: $state.snapshot(expedition.position), notice, waypoint: auditWaypoint, cue: cardCue, message: cardMessage, site: liveSite, sector: sector?.id, entrance: entrance?.entry,
          props: auditSceneArtifacts(book, sector?.id).map(({ key, id, materialKey, actor, copyKey, station, choice, wild, source, point }) =>
            ({ key, id, materialKey, actor, copyKey, station, choice, wild, source, point })),
        }
      },
    } })
  })
  const useArtifact`,
  )
  writeFileSync(filename, page)
}
