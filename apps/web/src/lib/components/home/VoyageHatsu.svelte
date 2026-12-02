<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { HatsuProfile } from '$lib/nen/hatsuRegistry'
  import { voyageHatsuExercise } from '$lib/voyage/hatsu/catalogue'
  import VoyageBungeeGum from './VoyageBungeeGum.svelte'
  import VoyageHatsuBay from './VoyageHatsuBay.svelte'
  import { voyageCopy } from './voyageCopy'

  let { profile, change }: { profile: HatsuProfile; change: () => void } = $props()
  const copy = $derived(voyageCopy[$locale])
  const exercise = $derived(voyageHatsuExercise(profile.id))
</script>

<div class="choice">
  <button type="button" onclick={change}>{copy.change}</button>
</div>

{#if profile.id === 'bungee-gum'}
  <VoyageBungeeGum />
{:else if exercise}
  <VoyageHatsuBay {exercise} color={profile.color} />
{:else}
  <p role="status">{copy.unavailable}</p>
{/if}

<style>
  .choice {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 0.5rem;
  }
  button {
    min-height: 44px;
    padding: 0.45rem 0.7rem;
    border: 1px solid var(--line-default);
    color: var(--text-primary);
    background: transparent;
    cursor: pointer;
    font: inherit;
  }
</style>
