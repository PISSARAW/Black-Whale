<script lang="ts">
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  import { locale, routePath, t } from '$lib/i18n'
  import { activeHatsu, hatsuPanelOpen, voyageHatsuAction } from './hatsuState'

  let { query = $bindable('') }: { query: string } = $props()
  let choosingVoyage = $state(false)
  let searchField: HTMLInputElement

  function useOnVoyage() {
    if ($activeHatsu) hatsuPanelOpen.set(false)
    else {
      choosingVoyage = true
      searchField.focus()
    }
    $voyageHatsuAction?.()
  }
</script>

<header>
  <div>
    {#if !$voyageHatsuAction}<span class="eyebrow">{$t.nen.globalAura}</span>{/if}
    <h2>
      {#if $routePath === '/'}<VoyageIcon name={$activeHatsu ? 'hatsu' : 'aura'} />{/if}
      {$t.nen.activateTechnique}
    </h2>
  </div>
  <button class="close" onclick={() => hatsuPanelOpen.set(false)} aria-label={$t.common.close}
    >×</button
  >
</header>
{#if $voyageHatsuAction}
  {#if choosingVoyage}
    <p class="voyage-hint" role="status">
      {$locale === 'fr'
        ? 'Choisis une technique pour La Traversée.'
        : 'Choose a technique for The Crossing.'}
    </p>
  {:else}
    <button type="button" class="voyage-action" onclick={useOnVoyage}>
      <MangaIcon name="aura" size="1.1rem" />
      {$locale === 'fr' ? 'Utiliser un Hatsu dans La Traversée' : 'Use a Hatsu in The Crossing'}
    </button>
  {/if}
{/if}
<input
  type="text"
  inputmode="search"
  bind:this={searchField}
  bind:value={query}
  placeholder={$t.nen.searchPlaceholder}
  aria-label={$t.nen.searchHatsu}
/>

<style>
  header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    padding: 1rem 1rem 0.7rem;
  }
  .eyebrow {
    color: color-mix(in srgb, var(--hatsu, #d8b85e) 85%, white);
    font: 600 0.55rem/1.2 var(--font-condensed);
    letter-spacing: 0.12em;
  }
  h2 {
    margin: 0.25rem 0 0;
    color: #f3f1e9;
    font-size: 1.2rem;
  }
  .close {
    border: 0;
    background: transparent;
    color: #7f8b93;
    font-size: 1.5rem;
    cursor: pointer;
  }
  .voyage-action,
  .voyage-hint {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 44px;
    margin: 0 1rem 0.75rem;
    padding: 0.5rem 0.7rem;
    border-radius: 0.45rem;
    color: var(--accent-gold-bright);
    font-size: 0.82rem;
  }
  .voyage-action {
    border: 1px solid var(--line-strong);
    background: #e2c4810d;
    cursor: pointer;
  }
  .voyage-action:hover {
    border-color: var(--accent-gold-bright);
  }
  input {
    margin: 0 1rem 0.75rem;
    border: 1px solid #2a3a49;
    border-radius: 0.45rem;
    outline: none;
    background: #070e15;
    padding: 0.65rem 0.8rem;
    color: #e8ece6;
    font-size: 0.75rem;
  }
  input:focus {
    border-color: #ad9350;
  }
</style>
