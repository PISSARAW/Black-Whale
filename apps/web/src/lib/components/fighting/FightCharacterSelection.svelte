<script lang="ts">
  import { page } from '$app/stores'
  import { readableRoster } from '$lib/fighting/readableRoster'
  import { fighterDefinition } from '@black-whale/clash/roster'
  import { groupedFightingRoster, randomFighter } from '$lib/fighting/rosterSelection'
  import { fightingStyle } from '@black-whale/clash/fightStyles'
  import type { FighterId, FightSide } from '@black-whale/clash/types'
  import { createFightState } from '@black-whale/clash/fightState'
  import { signatureCombosFor } from '$lib/fighting/signatureCombos'
  import { combatRoutesFor } from '@black-whale/clash/combatRoutes'
  import { admitsSignature, admitsRoute } from '$lib/fighting/academyReading'
  import { fighterAuraColour } from '@black-whale/clash/auraColours'
  import Ringside from './Ringside.svelte'
  import Icon from './ClashIcon.svelte'
  import './roster.css'
  export let onDemo: (id: string, demo: boolean) => void
  import FightRosterPortrait from './FightRosterPortrait.svelte'
  import FightPatternGuide from './FightPatternGuide.svelte'
  import FightFighterDossier from './FightFighterDossier.svelte'
  import FightSetupFooter from './FightSetupFooter.svelte'
  import FightSelectionVoice from './FightSelectionVoice.svelte'
  export let language: 'fr' | 'en'
  export let player: FighterId
  export let opponent: FighterId
  export let onPlayer: (id: FighterId) => void
  export let onOpponent: (id: FighterId) => void
  export let onContinue: () => void
  let selecting: FightSide = 'player'
  let search = ''
  let group = 'all'
  let voice: FightSelectionVoice
  $: available = readableRoster($page.data.playable?.fighters)
  $: groups = groupedFightingRoster(available)
  $: roster = groups.flatMap((entry) =>
    entry.fighters.map((fighter) => ({ ...fighter, group: entry.id })),
  )
  $: fr = language === 'fr'
  $: active = selecting === 'player' ? player : opponent
  $: other = selecting === 'player' ? opponent : player
  $: definition = fighterDefinition(active)
  $: style = fightingStyle(active)
  $: limit = {
    chapter: $page.data.spoilerFilter?.limit ?? null,
    fighters: $page.data.playable?.fighters ?? null,
  }
  $: technique =
    signatureCombosFor(active).find((combo) => admitsSignature(combo, limit)) ??
    combatRoutesFor(active).find(
      (route) => admitsRoute(route, limit) && route.moves.some((move) => /special/i.test(move)),
    )
  $: preview = createFightState(player, opponent)
  let guide: HTMLDialogElement
  let touch = false
  function openGuide() {
    touch = window.matchMedia('(pointer: coarse)').matches
    guide.showModal()
  }
  $: if (selecting) voice?.stop()
  $: filtered = roster.filter(
    (fighter) =>
      (group === 'all' || fighter.group === group) &&
      fighter.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  )
  function choose(id: FighterId) {
    if (selecting === 'player') onPlayer(id)
    else onOpponent(id)
    voice?.play(id, other)
  }
  function next() {
    if (selecting === 'opponent') return onContinue()
    selecting = 'opponent'
    search = ''
    group = 'all'
    document.querySelector('.character-grid')?.scrollTo(0, 0)
  }
</script>

<section class="clash-page roster-page" aria-labelledby="character-title">
  <h1 id="character-title">{fr ? 'Choix des combattants' : 'Select fighters'}</h1>
  <div
    class="character-showcase"
    style:--aura-one={fighterAuraColour(player)}
    style:--aura-two={fighterAuraColour(opponent)}
  >
    {#key player + ':' + opponent}
      <Ringside compact state={preview} />
    {/key}
    <div class="character-slots" aria-label={fr ? 'Combattant à modifier' : 'Fighter to edit'}>
      {#each [player, opponent] as id, index (index)}
        {@const side = index === 0 ? 'player' : 'opponent'}
        {@const fighterStyle = fightingStyle(id)}
        <button
          type="button"
          class:active={selecting === side}
          aria-pressed={selecting === side}
          onclick={() => (selecting = side)}
        >
          <small>P{index + 1}</small>
          <strong>{fighterDefinition(id).name}</strong>
          <span>{fr ? fighterStyle.nameFr : fighterStyle.nameEn}</span>
        </button>
      {/each}
    </div>
  </div>
  <div class="character-browser">
    <div class="roster-tools">
      <label class="clash-search"
        ><Icon name="search" /><input
          type="search"
          bind:value={search}
          aria-label={fr ? 'Rechercher un combattant' : 'Search fighters'}
          placeholder={fr ? 'Rechercher' : 'Search'}
        /></label
      ><button
        class="clash-secondary"
        type="button"
        onclick={() => choose(randomFighter(available, active))}
        ><Icon name="swap" /> {fr ? 'Aléatoire' : 'Random'}</button
      >
      <button class="clash-secondary" type="button" onclick={openGuide} aria-haspopup="dialog"
        >{fr ? 'Techniques' : 'Moves'}</button
      >
    </div>
    <div class="clash-filter-row" aria-label={fr ? 'Filtrer par faction' : 'Filter by faction'}>
      <button type="button" aria-pressed={group === 'all'} onclick={() => (group = 'all')}
        >{fr ? 'Tous' : 'All'}</button
      >
      {#each groups as entry (entry.id)}<button
          type="button"
          aria-pressed={group === entry.id}
          onclick={() => (group = entry.id)}>{fr ? entry.nameFr : entry.nameEn}</button
        >{/each}
    </div>

    <div class="character-grid" aria-label={fr ? 'Liste des combattants' : 'Fighter roster'}>
      {#each filtered as fighter (fighter.id)}
        <button
          type="button"
          style={`--tile-accent:${fighter.accent}`}
          aria-pressed={active === fighter.id}
          aria-label={`${fighter.name}, ${fr ? fighter.affiliationFr : fighter.affiliationEn}`}
          onclick={() => choose(fighter.id)}
          class:is-player={player === fighter.id}
          class:is-opponent={opponent === fighter.id}
        >
          <FightRosterPortrait id={fighter.id} />
          <span class="tile-marks"
            >{#if player === fighter.id}<b>P1</b>{/if}{#if opponent === fighter.id}<b>P2</b
              >{/if}</span
          >
          <strong>{fighter.name}</strong>
        </button>
      {:else}<div class="clash-empty">
          {fr ? 'Aucun combattant trouvé.' : 'No fighters found.'}<button
            class="clash-secondary"
            type="button"
            onclick={() => {
              search = ''
              group = 'all'
            }}>{fr ? 'Effacer les filtres' : 'Clear filters'}</button
          >
        </div>{/each}
    </div>
  </div>
  <dialog
    class="roster-guide"
    bind:this={guide}
    aria-label={definition.name}
    onclose={() => voice?.stop()}
  >
    <button
      class="close-guide"
      aria-label={fr ? 'Fermer' : 'Close'}
      onclick={() => guide.close()}
      type="button">×</button
    >
    <h2>{definition.name}</h2>
    <p>{fr ? style.descriptionFr : style.descriptionEn}</p>
    <FightPatternGuide fighter={active} side={selecting} {language} {touch} />
    {#if technique}
      {@const choice = technique}
      <h3>{choice.title[fr ? 0 : 1]}</h3>
      <div class="demonstration">
        <button
          type="button"
          class="clash-primary"
          onclick={() => {
            guide.close()
            onDemo(choice.id, true)
          }}><Icon name="play" />{fr ? 'Démonstration' : 'Watch demo'}</button
        >
        <button
          type="button"
          class="clash-secondary"
          onclick={() => {
            guide.close()
            onDemo(choice.id, false)
          }}>{fr ? 'S’exercer' : 'Practice'}</button
        >
      </div>
    {/if}
    <details class="voices">
      <summary>{fr ? 'Répliques' : 'Voice lines'}</summary>
      <FightSelectionVoice fighter={active} {other} {language} bind:this={voice} />
    </details>
    <FightFighterDossier fighterId={active} {language} />
  </dialog>
  <FightSetupFooter
    {language}
    {player}
    {opponent}
    back="/fighting"
    nextLabel={selecting === 'player'
      ? fr
        ? 'Confirmer P1'
        : 'Confirm P1'
      : fr
        ? 'Choisir le terrain'
        : 'Choose stage'}
    onNext={next}
  />
</section>
