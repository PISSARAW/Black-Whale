<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import NenButton from './NenButton.svelte'
  import HatsuIcon from './HatsuIcon.svelte'
  import type { HatsuProfile } from './hatsuRegistry'
  import { deactivateHatsu, hatsuPanelOpen, hatsuGate, hatsuIsBlocked } from './hatsuState'
  let {
    profile,
    inspect,
    train,
    floating,
  }: {
    profile: HatsuProfile
    inspect: () => void
    train?: (() => void) | null
    floating: boolean
  } = $props()
  const blocked = $derived(hatsuIsBlocked(profile, $hatsuGate))
</script>

<section class="active-card" class:floating class:concealed={$hatsuPanelOpen} aria-live="polite">
  {#if floating}<NenButton floating />{/if}
  <button
    type="button"
    class="active-copy"
    onclick={(event) => {
      event.currentTarget.focus({ preventScroll: true })
      inspect()
    }}
    title={blocked ? $hatsuGate?.reason : profile.name}
  >
    <HatsuIcon kind={profile.kind} size={31} />
    <span
      ><small
        >{blocked ? $t.nen.gateBadge : $locale === 'fr' ? 'Hatsu actif' : 'Active Hatsu'}</small
      ><strong>{profile.name}</strong></span
    >
  </button>
  {#if train}
    <button type="button" class="train" onclick={train}>
      {$locale === 'fr' ? 'S’entraîner' : 'Train'}
    </button>
  {/if}
  <button
    type="button"
    class="release"
    data-hatsu-release
    onclick={deactivateHatsu}
    aria-label={$t.nen.release}
    title={$t.nen.release}>×</button
  >
</section>

<style>
  .concealed {
    opacity: 0;
    pointer-events: none;
  }
  .active-card {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    width: min(24rem, calc(100vw - 2rem));
    padding: 0.4rem 0.25rem 0.4rem 0.5rem;
    background: #eef4fc;
    color: #1b2c44;
    border-radius: 1.55rem;
    box-shadow: 0 4px 20px #0003;
    font: 500 0.9rem/1.3 system-ui;
  }
  button {
    min-height: 44px;
    background: transparent;
    color: inherit;
    border: 0;
    border-radius: 1.5rem;
    cursor: pointer;
  }
  .active-copy {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 0.55rem;
    flex: 1;
    text-align: left;
    padding: 0.15rem 0.4rem;
  }
  span {
    display: grid;
    min-width: 0;
  }
  strong {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-weight: 600;
  }
  small {
    font-size: 0.75rem;
    color: #4b617d;
  }
  .release {
    flex: none;
    width: 44px;
    font-size: 1.4rem;
  }
  .train {
    padding-inline: 0.85rem;
    background: #d2e3ff;
    color: #154eaa;
    font-weight: 600;
  }
  button:hover {
    background: #c1d9fa;
  }
  @media (max-width: 390px) {
    .floating .active-copy :global(svg) {
      display: none;
    }
  }
  @media (max-width: 370px) {
    .floating .active-copy {
      padding-inline: 0.1rem;
    }
    .active-copy {
      gap: 0.3rem;
    }
    .train {
      padding-inline: 0.55rem;
      font-size: 0.8rem;
    }
    strong {
      font-size: 0.83rem;
    }
  }
</style>
