<script lang="ts">
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  import { dialogTrigger } from '$lib/components/navigationDialog'
  import { t } from '$lib/i18n'
  import { activeHatsu, forcedZetsuUntil, hatsuPanelOpen } from '$lib/nen/hatsuState'
  let { floating = false }: { floating?: boolean } = $props()
  const label = $derived($activeHatsu ? $t.nen.changeHatsu : $t.nen.activateAHatsu)
</script>

<button
  class="nen-toggle"
  class:launcher={floating && !$activeHatsu}
  class:compact={floating && !!$activeHatsu}
  class:active={!!$activeHatsu}
  type="button"
  disabled={!!$forcedZetsuUntil}
  aria-label={floating ? label : `NEN · ${label}`}
  title={label}
  aria-expanded={$hatsuPanelOpen}
  aria-haspopup="dialog"
  onclick={dialogTrigger(() => hatsuPanelOpen.set(true))}
>
  <VoyageIcon name={$activeHatsu ? 'hatsu' : 'aura'} />{#if !floating || !$activeHatsu}
    NEN{/if}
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
  .nen-toggle.launcher {
    background: #101c2a;
    border: 1px solid #ffffff38;
    box-shadow: 0 3px 14px #0005;
    padding-inline: 0.85rem;
    font: 500 0.875rem system-ui;
  }
  .nen-toggle.launcher:hover {
    background: #233649;
  }
  .nen-toggle.compact {
    justify-content: center;
    flex: none;
    width: 44px;
    padding: 0;
  }
  .nen-toggle:disabled {
    opacity: 0.55;
    cursor: default;
  }
</style>
