<script lang="ts">
  import VoyageIcon from './VoyageIcon.svelte'
  import { t } from '$lib/i18n'
  import { activeHatsu, forcedZetsuUntil, hatsuPanelOpen } from '$lib/nen/hatsuState'
</script>

<button
  class="nen-toggle"
  class:active={!!$activeHatsu}
  type="button"
  disabled={!!$forcedZetsuUntil}
  aria-label={`NEN · ${$activeHatsu ? $t.nen.changeHatsu : $t.nen.activateAHatsu}`}
  aria-expanded={$hatsuPanelOpen}
  aria-haspopup="dialog"
  onclick={() => hatsuPanelOpen.set(true)}
>
  <VoyageIcon name={$activeHatsu ? 'hatsu' : 'aura'} /> NEN
</button>

<style>
  .nen-toggle {
    display: flex;
    align-items: center;
    min-height: 44px;
    background: none;
    border: 0;
    cursor: pointer;
    color: var(--text-primary);
    font-weight: 500;
    gap: 0.35rem;
    padding-inline: 0.65rem;
    border-radius: 2rem;
  }
  .nen-toggle:is(:hover, :focus-visible, [aria-expanded='true']) {
    background: #ffffff20;
  }
  .nen-toggle.active {
    color: #f0e8ff;
    background: #352957;
  }
  .nen-toggle.active:is(:hover, :focus-visible, [aria-expanded='true']) {
    background: #4b3978;
  }
  @media (max-width: 370px) {
    .nen-toggle {
      padding-inline: 0.3rem;
      font-size: 0.8125rem;
    }
  }
  .nen-toggle:disabled {
    opacity: 0.55;
    cursor: default;
  }
</style>
