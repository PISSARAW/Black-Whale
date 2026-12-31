<script lang="ts">
  import { onMount } from 'svelte'
  import { page } from '$app/stores'
  import { link } from '$lib/i18n'
  import { menuNavigation } from '$lib/fighting/menuNavigation'
  import type { FightScreen } from '$lib/fighting/fightNavigation'
  import type { FightControls } from '../../../routes/fighting/fightingControls'
  import {
    readFightAudioSettings,
    saveFightAudioSettings,
    fightAudioChanges,
  } from '@black-whale/clash/audio/settings'
  import {
    enterFightFullscreen,
    exitFightFullscreen,
    isFightFullscreen,
  } from '$lib/fighting/fightFullscreen'
  import Icon from './ClashIcon.svelte'
  import Preferences from './ClashPreferences.svelte'
  import './clashShell.css'
  export let language: 'fr' | 'en'
  export let screen: FightScreen
  export let controls: FightControls
  export let playing = false
  let root: HTMLDivElement
  let preferences: Preferences
  let muted = false,
    full = false,
    fallback = false
  $: fr = language === 'fr'
  $: steps = [
    { id: 'characters', label: fr ? 'Combattants' : 'Fighters' },
    { id: 'stage', label: fr ? 'Terrain' : 'Stage' },
    { id: 'options', label: fr ? 'Règles' : 'Rules' },
  ]
  $: step = steps.findIndex((s) => s.id === screen)
  $: sound = muted ? (fr ? 'Activer le son' : 'Enable sound') : fr ? 'Couper le son' : 'Mute'
  $: expand =
    full || fallback
      ? fr
        ? 'Quitter le plein écran'
        : 'Exit fullscreen'
      : fr
        ? 'Plein écran'
        : 'Fullscreen'
  function update() {
    full = isFightFullscreen()
  }
  function toggleSound() {
    const settings = readFightAudioSettings()
    saveFightAudioSettings({ ...settings, muted: !settings.muted })
  }
  async function toggle() {
    if (fallback) {
      fallback = false
      return
    }
    if (isFightFullscreen()) await exitFightFullscreen().catch(() => {})
    else fallback = (await enterFightFullscreen(root)) === 'viewport'
    update()
  }
  onMount(() => {
    update()
    const stop = fightAudioChanges.subscribe(() => {
      muted = readFightAudioSettings().muted
    })
    document.addEventListener('webkitfullscreenchange', update)
    return () => {
      stop()
      document.removeEventListener('webkitfullscreenchange', update)
    }
  })
</script>

<svelte:document onfullscreenchange={update} />
<div
  class="clash-game"
  class:clash-game--playing={playing}
  class:cinemascope={full || fallback}
  data-screen={screen}
  use:menuNavigation
  bind:this={root}
>
  <div class="clash-frame">
    {#if !playing}
      <header class="clash-topbar">
        <nav aria-label={fr ? 'Navigation Clash' : 'Clash navigation'}>
          <a
            class="clash-home"
            href={$link('/fighting')}
            aria-current={screen === 'menu' ? 'page' : undefined}>{fr ? 'Jouer' : 'Play'}</a
          >
          <a
            href={$link('/fighting/academy')}
            aria-current={screen === 'academy' ? 'page' : undefined}
            >{fr ? 'Académie' : 'Academy'}</a
          >
          <a
            href={$link('/fighting/replays')}
            aria-current={screen === 'replays' ? 'page' : undefined}>Replays</a
          >
          {#if $page.data.playable?.fighters == null}<a href={$link('/fighting/profile')}
              >{fr ? 'Carrière' : 'Career'}</a
            >{/if}
        </nav>
        <div>
          <button type="button" aria-label={sound} title={sound} onclick={toggleSound}
            ><Icon name={muted ? 'mute' : 'sound'} /></button
          >
          <button
            type="button"
            aria-label={fr ? 'Réglages' : 'Settings'}
            title={fr ? 'Réglages' : 'Settings'}
            onclick={() => preferences.open()}><Icon name="settings" /></button
          >
          <button type="button" aria-label={expand} title={expand} onclick={toggle}
            ><Icon name={full || fallback ? 'exit' : 'expand'} /></button
          >
        </div>
      </header>
      <Preferences bind:this={preferences} {controls} {language} />
      {#if step >= 0}
        <nav class="clash-steps" aria-label={fr ? 'Préparation du combat' : 'Fight setup'}>
          {#each steps as item, i (item.id)}
            {#if i > 0}<Icon name="arrow" />{/if}
            <a href={$link('/fighting/' + item.id)} aria-current={i === step ? 'step' : undefined}
              >{item.label}</a
            >
          {/each}
        </nav>
      {/if}
    {/if}
    <slot />
  </div>
</div>
