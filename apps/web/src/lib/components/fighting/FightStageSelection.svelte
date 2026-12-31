<script lang="ts">
  import { base } from '$app/paths'
  import { roomPhoto } from '$lib/photos'
  import './stagePicker.css'
  import { FIGHT_STAGES, fightStage, type FightStageId } from '@black-whale/clash/stages'
  import { createFightState } from '@black-whale/clash/fightState'
  import { preloadFightStage } from '$lib/fighting/stageScenery'
  import type { FightEnvironment } from '@black-whale/clash/fightEnvironment'
  import type { FighterId } from '@black-whale/clash/types'
  import { link } from '$lib/i18n'
  import Icon from './ClashIcon.svelte'
  import FightScene from './FightScene.svelte'
  import FightLsdfSetup from './FightLsdfSetup.svelte'
  import FightSetupFooter from './FightSetupFooter.svelte'
  export let language: 'fr' | 'en'
  export let player: FighterId
  export let opponent: FighterId
  export let environment: FightEnvironment
  export let onEnvironment: (next: FightEnvironment) => void
  export let onContinue: () => void
  let search = ''
  let category = 'all'
  $: fr = language === 'fr'
  $: stage = fightStage(environment.stageId)
  $: preview = createFightState(player, opponent, { environment })
  $: filtered = FIGHT_STAGES.filter(
    (entry) =>
      matchesCategory(entry.id, category) &&
      (fr ? entry.nameFr : entry.nameEn)
        .toLocaleLowerCase()
        .includes(search.trim().toLocaleLowerCase()),
  )
  function poster(entry: typeof stage) {
    return entry.kind === 'heavens-arena'
      ? base + '/nen-academy/clash/arena.webp'
      : roomPhoto(entry.spaceId)
  }
  function matchesCategory(id: string, selected: string) {
    if (selected === 'royal') return id.endsWith('-salon')
    if (selected === 'ship') return !id.endsWith('-salon') && id !== 'heavens-arena'
    return true
  }
  function choose(id: FightStageId) {
    preloadFightStage(id)
    onEnvironment({ ...environment, stageId: id })
  }
  function random() {
    const choices = FIGHT_STAGES.filter((entry) => entry.id !== stage.id)
    choose(choices[Math.floor(Math.random() * choices.length)].id)
  }
</script>

<section class="clash-page stage-page" aria-labelledby="stage-title">
  <h1 id="stage-title">{fr ? 'Terrain' : 'Stage'}</h1>
  <div class="stage-selection-layout">
    <div class="stage-preview-panel">
      <div class="stage-preview" style={`--stage-light:${stage.swatch[1]}`}>
        {#if poster(stage)}<img class="stage-poster" src={poster(stage)} alt="" />{/if}
        {#key stage.id}<FightScene state={preview} stageId={stage.id} {language} />{/key}
      </div>
      <div class="stage-preview-copy" aria-live="polite">
        <span
          >{stage.kind === 'heavens-arena'
            ? fr
              ? 'TOUR CÉLESTE'
              : 'HEAVENS ARENA'
            : 'BLACK WHALE'}</span
        >
        <h2>{fr ? stage.nameFr : stage.nameEn}</h2>
        <p>{fr ? stage.noteFr : stage.noteEn}</p>
        <a href={$link(stage.kind === 'heavens-arena' ? '/earth' : '/ship')}
          >{stage.kind === 'heavens-arena' ? 'Hunter Earth' : fr ? 'Plan du navire' : 'Ship map'}
          <Icon name="arrow" /></a
        >
      </div>
    </div>
    <div class="stage-browser">
      <div class="stage-tools">
        <label class="clash-search"
          ><Icon name="search" /><input
            type="search"
            bind:value={search}
            aria-label={fr ? 'Rechercher un terrain' : 'Search stages'}
            placeholder={fr ? 'Rechercher un terrain…' : 'Search stages…'}
          /></label
        >
        <button class="clash-secondary" type="button" onclick={random}
          ><Icon name="swap" /> {fr ? 'Terrain aléatoire' : 'Random stage'}</button
        >
      </div>
      <div class="clash-filter-row" aria-label={fr ? 'Catégorie de terrain' : 'Stage category'}>
        <button type="button" aria-pressed={category === 'all'} onclick={() => (category = 'all')}
          >{fr ? 'Tous' : 'All'} · {FIGHT_STAGES.length}</button
        ><button
          type="button"
          aria-pressed={category === 'ship'}
          onclick={() => (category = 'ship')}>{fr ? 'Le navire' : 'The ship'}</button
        ><button
          type="button"
          aria-pressed={category === 'royal'}
          onclick={() => (category = 'royal')}>{fr ? 'Salons royaux' : 'Royal salons'}</button
        >
      </div>
      <div class="stage-choice-grid" aria-label={fr ? 'Choix du terrain' : 'Stage selection'}>
        {#each filtered as entry (entry.id)}
          {@const photo = poster(entry)}
          <button
            type="button"
            aria-pressed={stage.id === entry.id}
            onclick={() => choose(entry.id)}
            style={`--stage-floor:${entry.swatch[0]};--stage-light:${entry.swatch[1]}`}
          >
            {#if photo}<img src={photo} alt="" draggable="false" />{:else}<span
                class="stage-miniature"
                aria-hidden="true"
              ></span>{/if}<strong>{fr ? entry.nameFr : entry.nameEn}</strong>
          </button>
        {:else}<div class="clash-empty">
            {fr ? 'Aucun terrain trouvé.' : 'No stages found.'}<button
              class="clash-secondary"
              type="button"
              onclick={() => {
                search = ''
                category = 'all'
              }}>{fr ? 'Effacer les filtres' : 'Clear filters'}</button
            >
          </div>{/each}
      </div>
    </div>
  </div>
  {#if stage.id === 'heilly-hideout'}<FightLsdfSetup
      {environment}
      {language}
      onChange={onEnvironment}
    />{/if}
  <FightSetupFooter
    {language}
    {player}
    {opponent}
    back="/fighting/characters"
    nextLabel={fr ? 'Règles du combat' : 'Fight rules'}
    onNext={onContinue}
  />
</section>
