import { readFileSync, writeFileSync } from 'node:fs'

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
    "  import { participantPosition } from '$lib/cards/effects/worldActors'\n  import './island.css'",
  )
  replace(
    '  let nearArtifact = $derived(',
    '  let auditFocus = $state<number>()\n  let nearArtifact = $derived(auditFocus !== undefined ? sceneArtifacts(book, sector?.id).find((prop) => prop.key === auditFocus) : ',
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
        cardCue = undefined
        cardMessage = ''
        const place = data.id === '102' ? '50' : data.id === '266' ? '54' : undefined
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
      enter(site: string) { visitSector(site) },
      back() { sector = undefined; destination = undefined; auditFocus = undefined },
      readyForWater() { book.field.offset += 120_500 },
      status() {
        return {
          book: $state.snapshot(book), cue: cardCue, message: cardMessage, site: liveSite, sector: sector?.id,
          props: sceneArtifacts(book, sector?.id).map(({ key, id, materialKey, actor, copyKey, station, choice, wild }) =>
            ({ key, id, materialKey, actor, copyKey, station, choice, wild })),
        }
      },
    } })
  })
  const useArtifact`,
  )
  writeFileSync(filename, page)
}
