<script lang="ts">
  import { page } from '$app/stores'
  import { link } from '$lib/i18n'
  import { onMount } from 'svelte'
  import { readableRoster } from '$lib/fighting/readableRoster'
  import { fighterDefinition } from '@black-whale/clash/roster'
  import { createFightState } from '@black-whale/clash/fightState'
  import type { FightSelectionMode } from '$lib/fighting/fightSetupDraft'
  import type { FightEnvironment } from '@black-whale/clash/fightEnvironment'
  import { FIGHT_STAGES, fightStage } from '@black-whale/clash/stages'
  import type { FighterId } from '@black-whale/clash/types'
  import Icon from './ClashIcon.svelte'
  import ClashMark from './ClashMark.svelte'
  import Ringside from './Ringside.svelte'
  import Extras from './ClashExtras.svelte'
  import FaceOff from './FaceOff.svelte'
  import './ringside.css'
  import './duelArt.css'
  export let language: 'fr' | 'en'
  export let player: FighterId
  export let opponent: FighterId
  export let environment: FightEnvironment
  export let onMode: (mode: FightSelectionMode) => void
  export let onHistorical: () => void
  export let onPlayer: (id: FighterId) => void
  export let onOpponent: (id: FighterId) => void
  export let onEnvironment: (next: FightEnvironment) => void
  export let quick: () => void
  let extras: Extras
  let ready = false
  $: fr = language === 'fr'
  $: available = readableRoster($page.data.playable?.fighters)
  $: capped = $page.data.playable?.fighters != null
  $: historical =
    !capped ||
    (($page.data.spoilerFilter?.limit ?? 0) >= 357 &&
      available.some((f) => f.id === 'hisoka') &&
      available.some((f) => f.id === 'chrollo'))
  $: stage = fightStage(environment.stageId)
  $: preview = createFightState(player, opponent, { environment })
  $: names = [fighterDefinition(player).name, fighterDefinition(opponent).name]
  function rotate(step: number) {
    const pool = FIGHT_STAGES.filter((s) => s.id !== 'heilly-hideout')
    const index = pool.findIndex((s) => s.id === stage.id)
    const next = pool[(index + step + pool.length) % pool.length]
    onEnvironment({ ...environment, stageId: next.id })
  }
  function shuffle() {
    const choices = available.filter((f) => f.id !== player)
    if (!choices.length) return
    const one = choices[Math.floor(Math.random() * choices.length)].id
    const rivals = available.filter((f) => f.id !== one)
    onPlayer(one)
    onOpponent(rivals[Math.floor(Math.random() * rivals.length)].id)
  }
  onMount(() => {
    ready = true
  })
</script>

<section class="clash-menu" data-ready={ready} aria-label="Black Whale Clash">
  <div class="duel-window">
    {#key player + ':' + opponent + ':' + stage.id}
      <Ringside state={preview} /><FaceOff />
    {/key}
  </div>
  <div class="duel-index">
    <h1 aria-label="Black Whale Clash"><span>Black Whale</span><ClashMark /></h1>
    <div class="duel-modes">
      <button class="quick" type="button" disabled={!ready} onclick={quick} data-first>
        <Icon name="fight" />{fr ? 'Combat rapide' : 'Quick match'}<Icon name="arrow" />
      </button>
      <button type="button" disabled={!ready} onclick={() => onMode('versus-ai')}
        ><Icon name="solo" />{fr ? 'Contre l’IA' : 'Versus AI'}</button
      >
      <button type="button" disabled={!ready} onclick={() => onMode('versus-local')}
        ><Icon name="pair" />{fr ? 'Versus local' : 'Local versus'}</button
      >
      <a href={$link('/fighting/pvp')}
        ><Icon name="online" />{fr ? 'Duel privé en ligne' : 'Private online duel'}</a
      >
      <button type="button" disabled={!ready} onclick={() => onMode('training')}
        ><Icon name="target" />{fr ? 'Entraînement' : 'Training'}</button
      >
      <button
        type="button"
        disabled={!ready}
        onclick={() => extras.show('modes')}
        aria-haspopup="dialog"><Icon name="dots" />{fr ? 'Autres modes' : 'More modes'}</button
      >
    </div>
  </div>
  <div class="duel-bill">
    <div class="pairing" aria-live="polite">
      <button
        type="button"
        onclick={() => onMode('versus-ai')}
        aria-label={fr ? 'Choisir les combattants' : 'Choose fighters'}
      >
        <span>{names[0]}</span><span>{names[1]}</span>
      </button>
      {#if available.length > 1}<button
          type="button"
          class="change"
          onclick={shuffle}
          title={fr ? 'Duel aléatoire' : 'Random matchup'}
          aria-label={fr ? 'Duel aléatoire' : 'Random matchup'}><Icon name="swap" /></button
        >{/if}
    </div>
    <div class="venue">
      <button
        type="button"
        onclick={() => rotate(-1)}
        aria-label={fr ? 'Terrain précédent' : 'Previous stage'}><Icon name="back" /></button
      >
      <a href={$link('/fighting/stage')} aria-live="polite">{fr ? stage.nameFr : stage.nameEn}</a>
      <button
        type="button"
        onclick={() => rotate(1)}
        aria-label={fr ? 'Terrain suivant' : 'Next stage'}><Icon name="arrow" /></button
      >
    </div>
  </div>
  <div class="duel-strip">
    {#if historical}
      <button type="button" class="story" onclick={() => extras.show('film')}>
        <span class="reel-still"><Icon name="play" /></span>
        <span
          ><small>{fr ? 'Combat historique' : 'Historical fight'}</small>Hisoka <i>×</i> Chrollo</span
        ><Icon name="arrow" />
      </button>
    {:else}
      <a href={$link('/clash')}
        ><Icon name="fight" />{available.length} {fr ? 'combattants' : 'fighters'}</a
      >
    {/if}
    <nav aria-label={fr ? 'Autour du combat' : 'Beyond the ring'}>
      <a href={$link('/clash')}>{fr ? 'Combattants' : 'Fighters'}</a>
      <a href={$link('/fighting/pvp/online')}>{fr ? 'Match en ligne' : 'Online match'}</a>
      {#if !capped}<a href={$link('/fighting/tournament')}>{fr ? 'Tournoi' : 'Tournament'}</a>{/if}
      <button type="button" disabled={!ready} onclick={() => extras.show('world')}
        >{fr ? 'Explorer' : 'Explore'}<Icon name="arrow" /></button
      >
    </nav>
  </div>
  <Extras bind:this={extras} {language} {capped} {historical} {onHistorical} {onMode} {player} />
</section>
