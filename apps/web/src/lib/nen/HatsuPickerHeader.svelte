<script lang="ts">
  import { t } from '$lib/i18n'
  import { hatsuPanelOpen } from './hatsuState'
  let { query = $bindable('') }: { query: string } = $props()
</script>

<header>
  <div>
    <span class="eyebrow">{$t.nen.globalAura}</span>
    <h2>{$t.nen.activateTechnique}</h2>
  </div>
  <button class="close" onclick={() => hatsuPanelOpen.set(false)} aria-label={$t.common.close}
    >×</button
  >
</header>
<input
  type="text"
  inputmode="search"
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
