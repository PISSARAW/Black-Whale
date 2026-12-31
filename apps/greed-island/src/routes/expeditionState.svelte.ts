import { fromStore } from 'svelte/store'
import { tick } from 'svelte'
import { storyObjective } from '$lib/mainStory'
import { competitionMember } from '$lib/cards/roomMembership'
import BookDrawer from '$lib/cards/BookDrawer.svelte'
import FieldControls from '$lib/cards/effects/FieldControls.svelte'
import { islandPlacement, type CardCue, type CardStage } from '$lib/cards/effects/stage'
import type { FieldProp } from '$lib/cards/effects/state'
import { owned } from '$lib/cards/book'
import { cities, closestCity, visit } from '$lib/cards/locations'
import { urbanWardAt } from '$lib/urbanLayout'
import { replaceState } from '$app/navigation'
import IslandScene from '$lib/IslandScene.svelte'
import IslandSound from '$lib/IslandSound.svelte'
import SectorSession from '$lib/SectorSession.svelte'
import { sectorEntry, type SectorEntry } from '$lib/sectorAtlas'
import { type IslandEffect } from '$lib/interactionEffect'
import { cards, nearbyPlace, places, startExpedition } from '$lib/island'
import { localLandmarks } from '@black-whale/island-kit/localLandmarks'
import { distance, type Point } from '$lib/terrain'
import { tourCharacters, type TourCharacterId } from '$lib/tourCharacters'
import { roomAt } from '$lib/worldBuildings'
import { visitDestination, worldSites } from '@black-whale/island-kit/worldPassages'
import { sectorEntranceAt } from '@black-whale/island-kit/sectorEntrances'
import { cityAvenues } from '$lib/cityAvenues'
import { portOffice } from '@black-whale/island-kit/civicInteriors'
import { outerCity } from '$lib/outerCities'
import { outerDistrictAt, outerGroundAt } from '$lib/outerCityWorld'
const membership = fromStore(competitionMember)
export class ExpeditionState {
  defaultCharacter = tourCharacters[0]
  departure = startExpedition().position
  rubicutaActivities = [
    ['13', visitDestination('13')!],
    ['38', visitDestination('38')!],
  ] as const
  expedition = $state(startExpedition())
  selection = $state<TourCharacterId>(this.defaultCharacter.id)
  exploring = $state(false)
  sector = $state.raw<SectorEntry>()
  ready = $state(false)
  notice = $state('')
  duelMessage = $state('')
  heading = $state(0)
  title = $state<HTMLHeadingElement>()
  playArea = $state<HTMLElement>()
  sound = $state<ReturnType<typeof IslandSound>>()
  feedback = $state.raw<IslandEffect>()
  scene = $state<IslandScene>()
  destination = $state.raw<Point>()
  drawer = $state<BookDrawer>()
  worldQuiz = $state(false)
  bookOpen = $state(false)
  fieldOpen = $state(false)
  cardCue = $state.raw<CardCue>()
  fieldPanel = $state<FieldControls>()
  paused = $state(false)
  menuInitial = $state<'pause' | 'atlas' | 'journal'>('pause')
  sectorView = $state<SectorSession>()
  sectorArtifact = $state.raw<FieldProp>()
  stage: CardStage = {
    revision: () => this.cardCue?.at,
    locate: (reach) => {
      if (this.sector)
        return (
          this.sectorView?.cardPlacement(reach) ?? {
            sector: this.sector.id,
            point: { x: 0, y: -2 },
          }
        )
      return islandPlacement(this.expedition.position, this.heading, {
        bridgeOpen: this.expedition.bridgeOpen,
        reach,
      })
    },
    emit: (kind, id, { from, variant, spell, item } = {}) => {
      if (id === '049' && item?.action.startsWith('Écouter'))
        this.sound?.playCue('mermaid-song', () => {})
      this.cardCue = {
        kind,
        id,
        at: performance.now(),
        wallAt: Date.now(),
        from: from ?? this.stage.locate(),
        variant,
        spell,
        item,
      }
    },
  }
  cardMessage = $state('')
  cardSite = $state<string>()
  clock = $state(Date.now())
  book = $derived(this.expedition.book)
  islandArtifact = $state.raw<FieldProp>()
  nearArtifact = $derived(this.sector ? this.sectorArtifact : this.islandArtifact)
  outer = $derived(outerGroundAt(this.expedition.position))
  worldCity = $derived(
    cities.find(({ board }) => board === sectorEntry(this.localVisit ?? null)?.board)?.id ??
      closestCity(this.expedition.position)?.id,
  )
  activeCity = $derived(
    this.sector ? cities.find(({ board }) => board === this.sector?.board)?.id : this.worldCity,
  )
  character = $derived(
    tourCharacters.find(({ id }) => id === this.selection) ?? this.defaultCharacter,
  )
  nearby = $derived(nearbyPlace(this.expedition.position))
  place = $derived(this.nearby ? places[this.nearby] : undefined)
  room = $derived(roomAt(this.expedition.position))
  ward = $derived(urbanWardAt(this.expedition.position))
  interior = $derived(this.room?.name)
  localVisit = $derived.by(() => {
    if (this.room) return this.room.entry
    let closest: string | undefined
    let range = 2.45
    const citySquares = cityAvenues().map(({ town, yard }) => [town, yard] as const)
    for (const [id, point] of [...worldSites, ...this.rubicutaActivities, ...citySquares]) {
      if (id === '85') continue
      const gap = distance(this.expedition.position, point)
      if (gap >= range) continue
      closest = id
      range = gap
    }
    return closest
  })
  landmark = $derived(
    localLandmarks.find(
      ({ entry, point }) =>
        entry === this.localVisit && distance(this.expedition.position, point) < 2.45,
    ),
  )
  outerName = $derived(this.outer && (outerDistrictAt(this.outer)?.name ?? this.outer.city.name))
  landmarkName = $derived(
    this.landmark?.label ?? this.ward?.name ?? this.place?.name ?? 'En exploration',
  )
  locationName = $derived(this.sector?.name ?? this.interior ?? this.outerName ?? this.landmarkName)
  region = $derived(
    !this.sector
      ? this.outer
        ? cities.find(({ id }) => id === this.outer?.city.town)?.name
        : this.ward?.plan.name
      : undefined,
  )
  story = $derived(
    storyObjective(this.book, Boolean(membership.current), {
      worldQuiz: this.worldQuiz,
      character: this.selection,
    }),
  )
  storyWaypoint = $derived(
    this.story.site === '85' && !this.expedition.bridgeOpen
      ? places.bridge
      : this.story.site
        ? visitDestination(this.story.site)
        : undefined,
  )
  waypoint = $derived(
    this.destination ??
      (this.cardSite ? visitDestination(this.cardSite) : undefined) ??
      (!this.book.outside && this.story.site !== this.localVisit ? this.storyWaypoint : undefined),
  )
  route = $derived(
    this.waypoint
      ? Math.atan2(
          this.waypoint.x - this.expedition.position.x,
          (this.expedition.position.y - this.waypoint.y) / (3 / 2),
        )
      : undefined,
  )
  liveSite = $derived(this.sector?.id ?? this.localVisit)
  hasProgress = $derived(
    this.expedition.found.length > 0 ||
      this.book.serial > 0 ||
      Object.keys(this.book.quests).length > 0 ||
      Object.values(this.book.shopPurchases).some((purchases) => purchases > 0) ||
      this.book.flags.some((flag) => flag.startsWith('histoire:')) ||
      this.book.outside ||
      this.expedition.position.x !== this.departure.x ||
      this.expedition.position.y !== this.departure.y,
  )
  card = $derived(cards.find(({ id }) => id === this.place?.card))
  availableCard = $derived(this.card && !this.expedition.found.includes(this.card.id))
  invited = $derived(
    owned(this.book).some(({ id }) => id === '110') ||
      this.book.flags.includes('souverain') ||
      Boolean(this.book.field.fields.badge),
  )
  atClosedBridge = $derived(this.nearby === 'bridge' && !this.expedition.bridgeOpen)
  canOpen = $derived(
    this.atClosedBridge && (this.invited || this.expedition.found.includes('tidal-key')),
  )
  entrance = $derived(sectorEntranceAt(this.expedition.position))
  bridgeAction = $derived(
    this.invited ? 'Présenter l’invitation du souverain' : 'Présenter la carte du Parvis',
  )
  action = $derived(
    this.entrance
      ? `Entrer · ${sectorEntry(this.entrance.entry)?.name}`
      : this.availableCard
        ? 'Fouiller le lieu'
        : this.canOpen
          ? this.bridgeAction
          : this.atClosedBridge
            ? 'Examiner le sceau'
            : '',
  )
  recordVillageDeparture = (id = this.sector?.id) => {
    if (
      id === '15' &&
      this.book.flags.includes('aide-village') &&
      !this.book.flags.includes('retour-village')
    ) {
      this.book.flags.push('retour-village')
    }
  }

  openSector = (id: string) => {
    const city = outerCity(id)
    if (id !== portOffice.visit && !sectorEntry(id) && !city) return
    if ((id === '85' || id === '87') && !this.expedition.bridgeOpen) {
      if (this.sector) void this.leaveSector()
      this.destination = { ...places.bridge }
      this.notice = 'Le passage vers le château est scellé.'
      return
    }
    const enterSector = () => {
      const point = city?.gate ?? visitDestination(id)
      if (point) {
        if (this.sector) void this.leaveSector()
        this.destination = { ...point }
        return
      }

      this.visitSector(id)
    }
    enterSector()
  }

  visitSector = (id: string) => {
    this.sectorArtifact = undefined
    const next = sectorEntry(id)
    if (
      !next ||
      ((id === '85' || id === '87') &&
        !this.expedition.bridgeOpen &&
        !this.invited &&
        this.book.field.fields.passage !== id)
    )
      return
    if (this.sector?.id !== id) this.recordVillageDeparture()
    visit(this.book, cities.find(({ board }) => board === next.board)?.id)
    this.sector = next
    this.destination = undefined
    this.feedback = undefined
  }

  leaveSector = async () => {
    this.sectorArtifact = undefined
    this.recordVillageDeparture()
    this.sector = undefined
    const url = new URL(window.location.href)
    if (url.searchParams.has('secteur')) {
      url.searchParams.delete('secteur')
      replaceState(url, {})
    }
    await tick()
    this.title?.focus()
  }
}
