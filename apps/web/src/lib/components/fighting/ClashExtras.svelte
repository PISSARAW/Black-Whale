<script lang="ts">
  import { link } from '$lib/i18n'
  import { base } from '$app/paths'
  import type { FighterId } from '@black-whale/clash/types'
  import type { FightSelectionMode } from '$lib/fighting/fightSetupDraft'
  import { fighterDefinition } from '@black-whale/clash/roster'
  import Icon from './ClashIcon.svelte'
  export let language: 'fr' | 'en'
  export let historical: boolean
  export let capped: boolean
  export let onMode: (mode: FightSelectionMode) => void
  export let onHistorical: () => void
  export let player: FighterId
  let panel: HTMLDialogElement
  let tab: 'modes' | 'film' | 'world' = 'modes'
  $: fr = language === 'fr'
  $: title =
    tab === 'film'
      ? 'Hisoka × Chrollo'
      : tab === 'modes'
        ? fr
          ? 'Autres modes'
          : 'More modes'
        : fr
          ? 'Explorer Black Whale'
          : 'Explore Black Whale'
  export function show(which: typeof tab) {
    tab = which
    panel.showModal()
  }
  function stopWhenClosed(video: HTMLVideoElement) {
    const owner = video.closest('dialog')
    const stop = () => video.pause()
    owner?.addEventListener('close', stop)
    return { destroy: () => owner?.removeEventListener('close', stop) }
  }
  function history() {
    panel.close()
    onHistorical()
  }
</script>

<dialog bind:this={panel} class="clash-drawer" aria-label={title}>
  <header>
    <h2>{title}</h2>
    <button type="button" aria-label={fr ? 'Fermer' : 'Close'} onclick={() => panel.close()}
      ><Icon name="close" /></button
    >
  </header>
  {#if tab === 'film' && historical}
    <video
      src="{base}/cinema-media/hisoka-vs-chrollo.mp4"
      poster="{base}/cinema-media/salle/hisoka-vs-chrollo.jpg"
      controls
      playsinline
      preload="none"
      use:stopWhenClosed
    >
      <track
        kind="captions"
        src="{base}/cinema-media/hisoka-vs-chrollo.{language}.vtt"
        srclang={language}
        default
      />
    </video>
    <p>{fr ? 'Tour Céleste · Chapitres 351 à 357' : 'Heavens Arena · Chapters 351–357'}</p>
    <button class="clash-primary" type="button" onclick={history}
      >{fr ? 'Jouer le combat' : 'Play the fight'} <Icon name="fight" /></button
    >
    <a href={$link('/cinema/hisoka-vs-chrollo')}
      >{fr ? 'Ouvrir dans Black Whale Cinema' : 'Open in Black Whale Cinema'}<Icon name="film" /></a
    >
    <a href={$link('/timeline?chapter=357')}
      >{fr ? 'Revoir la chronologie' : 'View the timeline'}<Icon name="arrow" /></a
    >
  {:else if tab === 'modes'}
    <button type="button" onclick={() => onMode('versus-rayxie')}
      >{fr ? 'Affronter Rayxie' : 'Challenge Rayxie'}<Icon name="arrow" /></button
    >
    {#if historical}<button type="button" onclick={history}
        >{fr ? 'Combat historique' : 'Historical fight'}<Icon name="arrow" /></button
      >{/if}
    <a href={$link('/fighting/pvp/online')}
      >{fr ? 'Chercher un adversaire' : 'Find an opponent'}<Icon name="online" /></a
    >
    {#if !capped}
      <a href={$link('/fighting/profile#ranking')}
        >{fr ? 'Classement' : 'Leaderboard'}<Icon name="cup" /></a
      >
      <a href={$link('/fighting/teams')}
        >{fr ? 'Équipes et relais' : 'Teams and relay'}<Icon name="pair" /></a
      >
      <a href={$link('/fighting/tournament')}
        >{fr ? 'Organiser un tournoi' : 'Host a tournament'}<Icon name="cup" /></a
      >
      <a href={$link('/fighting/profile/solo')}
        >{fr ? 'Parcours solo' : 'Solo routes'}<Icon name="solo" /></a
      >
    {/if}
  {:else}
    <a href={$link('/clash/' + player)}
      >{fighterDefinition(player).name} · {fr ? 'Techniques' : 'Moves'}<Icon name="arrow" /></a
    >
    <a href={$link('/clash')}>{fr ? 'Tous les combattants' : 'All fighters'}<Icon name="arrow" /></a
    >
    <a href={$link('/ship')}>Ship<Icon name="arrow" /></a>
    <a href={$link('/earth')}>Hunter Earth<Icon name="arrow" /></a>
    <a href={$link('/timeline')}>Timeline<Icon name="arrow" /></a>
    <a href={$link('/cinema')}>Black Whale Cinema<Icon name="arrow" /></a>
    {#if !capped}<a href={$link('/expressions')}
        >{fr ? 'Expressions des personnages' : 'Character expressions'}<Icon name="arrow" /></a
      >{/if}
  {/if}
</dialog>
