<script lang="ts">
  import ExpeditionHeader from './ExpeditionHeader.svelte'
  import ExpeditionCollection from './ExpeditionCollection.svelte'
  import GameMenu from './GameMenu.svelte'
  import IslandSound from './IslandSound.svelte'
  import WorldNotices from './WorldNotices.svelte'
  import { describePlace, type Expedition, type nearbyPlace } from './island'
  import { distance, type Point } from './terrain'
  import type { IslandEffect } from './interactionEffect'
  import { localLandmarks } from '@black-whale/island-kit/localLandmarks'
  import { urbanWardAt } from './urbanLayout'
  import { worldSites } from '@black-whale/island-kit/worldPassages'
  import type { SectorEntry } from './sectorAtlas'

  let {
    expedition,
    heading,
    sector,
    localVisit,
    interior,
    placeName,
    destination,
    nearby,
    feedback,
    menuInitial,
    playArea,
    fieldOpen,
    cardMessage,
    notice,
    title = $bindable(),
    paused = $bindable(false),
    sound = $bindable(),
    cardSite = $bindable(),
    openMenu,
    toggleMap,
    openBook,
    chooseCharacter,
    restart,
  }: {
    expedition: Expedition
    heading: number
    sector?: SectorEntry
    localVisit?: string
    interior?: string
    placeName?: string
    destination?: Point
    nearby: ReturnType<typeof nearbyPlace>
    feedback?: IslandEffect
    menuInitial: 'pause' | 'atlas'
    playArea?: HTMLElement
    fieldOpen: boolean
    cardMessage: string
    notice: string
    title?: HTMLHeadingElement
    paused?: boolean
    sound?: ReturnType<typeof IslandSound>
    cardSite?: string
    openMenu: () => void
    toggleMap: () => void
    openBook: () => void
    chooseCharacter: () => void
    restart: () => void
  } = $props()

  let book = $derived(expedition.book)
  let ward = $derived(urbanWardAt(expedition.position))
  let landmark = $derived(
    localLandmarks.find(
      ({ entry, point }) => entry === localVisit && distance(expedition.position, point) < 2.45,
    ),
  )
  let locationName = $derived(
    sector?.name ?? interior ?? landmark?.label ?? ward?.name ?? placeName ?? 'En exploration',
  )
  let region = $derived(!sector ? ward?.plan.name : undefined)
  let waypoint = $derived(destination ?? (cardSite ? worldSites.get(cardSite) : undefined))
  let route = $derived(
    waypoint
      ? Math.atan2(
          waypoint.x - expedition.position.x,
          (expedition.position.y - waypoint.y) / (3 / 2),
        )
      : undefined,
  )
</script>

<h1 class="game-title" bind:this={title} tabindex="-1">Greed Island</h1>
<ExpeditionHeader
  location={book.outside ? 'Hors de Greed Island' : locationName}
  {region}
  heading={!sector && !book.outside ? Math.PI - heading : undefined}
  {route}
  pending={book.pending.length}
  onPause={() => openMenu()}
  onMap={toggleMap}
  onBook={openBook}
>
  {#if !book.outside && !sector}
    <IslandSound bind:this={sound} position={expedition.position} {heading} {playArea} />
  {/if}
</ExpeditionHeader>
<GameMenu
  bind:open={paused}
  initial={menuInitial}
  onCharacter={chooseCharacter}
  onRestart={restart}
  onBook={openBook}
  resumeFocus={() => playArea?.querySelector('canvas')?.focus()}
>
  {#snippet journal()}
    {#if !sector}<p>{describePlace(nearby, expedition)}</p>{/if}
    <ExpeditionCollection
      {expedition}
      {feedback}
      onOpenBook={() => {
        paused = false
        openBook()
      }}
    />
  {/snippet}
  {#snippet map()}
    {#if sector}<a
        class="world-button"
        href="./cartographie/secteurs.html?lieu={sector.id}"
        target="_blank"
        rel="noreferrer">Plan · {sector.name}</a
      >{/if}
  {/snippet}
</GameMenu>
{#if !fieldOpen}
  <WorldNotices
    message={cardMessage}
    warning={notice}
    bind:site={cardSite}
    onClear={() => delete book.field.fields['repère-sort']}
  />
{/if}
