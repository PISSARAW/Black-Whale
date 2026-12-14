<script lang="ts">
  import { admitsFighters } from '$lib/fighting/readingLimit'
  import { islandDuelReturn } from '$lib/fighting/islandDuel'
  import FightingGame from '../FightingGame.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  let duel = $derived(data.islandDuel)
  let fighters = $derived(data.playable?.fighters ?? null)
  let duelFighters = $derived(
    fighters && duel?.player === 'gon' ? [...fighters, 'gon' as const] : fighters,
  )
</script>

<svelte:head>
  <title>Clash · Entraînement à Shiso</title>
  <meta name="robots" content="noindex" />
</svelte:head>

{#if duel && admitsFighters(duelFighters, [duel.player, 'hanzo'])}
  {#key duel.returnTo}
    <FightingGame
      visibleFighters={duelFighters}
      readerChapter={data.spoilerFilter?.limit ?? null}
      islandDuel={duel}
    />
  {/key}
{:else}
  <section class="island-duel-unavailable" lang="fr">
    <h1>Duel contre Hanzo indisponible</h1>
    {#if duel}
      <p>Les combattants de ce duel dépassent ta limite de lecture.</p>
      <a href={islandDuelReturn(duel, null)}>Retour à Greed Island</a>
    {:else}
      <p>Lance le duel depuis la prairie de Shiso.</p>
    {/if}
  </section>
{/if}

<style>
  .island-duel-unavailable {
    max-width: 38rem;
    margin: 3rem auto;
    padding: 1.5rem;
  }
</style>
