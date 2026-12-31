<script lang="ts">
  import { tick } from 'svelte'
  import { page } from '$app/stores'
  import type { FightControls } from '../../../routes/fighting/fightingControls'
  import { readFightAudioSettings, DEFAULT_FIGHT_AUDIO } from '@black-whale/clash/audio/settings'
  import FightJukebox from './FightJukebox.svelte'
  import FightAudioSettings from './FightAudioSettings.svelte'
  import FightInputSettings from './FightInputSettings.svelte'
  import FightComfortSettings from './FightComfortSettings.svelte'
  import TouchOptions from './TouchOptions.svelte'
  import Icon from './ClashIcon.svelte'
  export let language: 'fr' | 'en'
  export let controls: FightControls
  let dialog: HTMLDialogElement
  let tab = 0
  let active = false
  let settings = { ...DEFAULT_FIGHT_AUDIO }
  $: fr = language === 'fr'
  $: title = fr ? 'Réglages' : 'Settings'
  $: tabs = fr ? ['Jeu', 'Commandes', 'Son'] : ['Game', 'Controls', 'Sound']
  export async function open() {
    settings = readFightAudioSettings()
    active = true
    await tick()
    dialog.showModal()
  }
</script>

<dialog bind:this={dialog} class="clash-drawer" aria-label={title} onclose={() => (active = false)}>
  <header>
    <h2>{title}</h2>
    <button type="button" aria-label={fr ? 'Fermer' : 'Close'} onclick={() => dialog.close()}
      ><Icon name="close" /></button
    >
  </header>
  {#if active}
    <nav class="clash-filter-row">
      {#each tabs as name, i (name)}<button
          type="button"
          aria-pressed={i === tab}
          onclick={() => (tab = i)}>{name}</button
        >{/each}
    </nav>
    {#if tab === 0}
      <TouchOptions {language} />
      <FightComfortSettings {language} />
    {:else if tab === 1}
      <FightInputSettings {controls} {language} inline />
    {:else}
      {#if $page.data.playable?.fighters == null}<FightJukebox {language} />{/if}
      <FightAudioSettings bind:settings {language} inline />
    {/if}
  {/if}
</dialog>
