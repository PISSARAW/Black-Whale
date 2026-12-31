<script lang="ts">
  import { page } from '$app/stores'
  import { link, locale } from '$lib/i18n'
  import { FIGHTING_ROSTER, fighterDefinition } from '@black-whale/clash/roster'
  import type { FighterId } from '@black-whale/clash/types'
  import { fightPicks } from '$lib/cinema/social'
  import SocialPicks from '../SocialPicks.svelte'

  let { fighters, island = false }: { fighters: FighterId[]; island?: boolean } = $props()
  const ids = $derived(fighters.map((id) => fighterDefinition(id).modelId))
  const limit = $derived($page.data.spoilerFilter?.limit ?? null)
  const visible = $derived($page.data.playable?.fighters)
  const profiles = $derived(
    [...new Set(fighters)].filter(
      (id) =>
        FIGHTING_ROSTER.some((f) => f.id === id) && (visible === null || visible?.includes(id)),
    ),
  )
  const fr = $derived($locale === 'fr')
</script>

{#if !island && profiles.length}
  <nav aria-label={fr ? 'Analyser le combat' : 'Review the match'}>
    {#each profiles as id (id)}
      <a href={$link('/clash/' + id + '#explore')} target="_blank" rel="noopener noreferrer"
        >{fighterDefinition(id).name} ↗</a
      >
    {/each}
    {#if fighters.length === 2 && fighters.every((id) => profiles.includes(id))}
      <a
        href={$link(
          '/nen-simulator?' + new URLSearchParams({ fighter: fighters[0], enemy: fighters[1] }),
        )}
        target="_blank"
        rel="noopener noreferrer">{fr ? 'Comparer les techniques' : 'Compare moves'} ↗</a
      >
    {/if}
  </nav>
{/if}

<SocialPicks items={fightPicks(ids, limit, island)} afterMatch />

<style>
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem 1rem;
    margin-top: 0.7rem;
    font-size: 0.875rem;
  }
  a {
    color: var(--result-accent, var(--accent-gold));
    padding: 0.35rem 0;
    text-underline-offset: 0.2rem;
  }
</style>
