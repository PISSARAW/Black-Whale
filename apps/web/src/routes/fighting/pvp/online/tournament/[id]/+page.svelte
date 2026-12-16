<script lang="ts">
  import { onMount } from 'svelte'
  import { link, locale } from '$lib/i18n'
  import FightOnlineBracket from '$lib/components/fighting/FightOnlineBracket.svelte'
  import type { OnlineTournament, TournamentResult } from '$lib/fighting/online/types'
  import type { PageData } from './$types'
  import '../../../pvp.css'
  export let data: PageData
  let tournament:
    | (Omit<OnlineTournament, 'joinHash'> & {
        results?: TournamentResult[]
      })
    | null = null
  let selected = ''
  $: live = tournament?.results?.find((r) => r.live && r.live === selected)?.live
  let error = false
  onMount(() => {
    let alive = true,
      running = false
    async function refresh() {
      if (running) return
      running = true
      try {
        const response = await fetch(
          `${$link('/fighting/pvp/online/api')}?tournament=${encodeURIComponent(data.id)}`,
        )
        if (!response.ok) throw Error('UNAVAILABLE')
        const value = await response.json()
        if (alive) {
          tournament = value
          error = false
        }
      } catch {
        if (alive) {
          error = true
          tournament = null
          selected = ''
        }
      } finally {
        running = false
      }
    }
    void refresh()
    const timer = setInterval(() => void refresh(), 3000)
    return () => {
      alive = false
      clearInterval(timer)
    }
  })
</script>

<svelte:head
  ><title>Clash · {$locale === 'fr' ? 'Tableau en direct' : 'Live bracket'}</title><meta
    name="robots"
    content="noindex"
  /></svelte:head
>
<main class="pvp-page">
  <a href={$link('/fighting/pvp/online')}>{$locale === 'fr' ? 'Jeu en ligne' : 'Online play'}</a>
  <h1>{$locale === 'fr' ? 'Tableau en direct' : 'Live bracket'}</h1>
  <p>
    {$locale === 'fr'
      ? 'Les scores viennent des séries réellement résolues par le serveur. Cette vue ne montre aucune préparation cachée ni ressource privée.'
      : 'Scores come from series actually resolved by the server. This view shows no hidden setup or private resource.'}
  </p>
  {#if live && tournament}
    <button type="button" onclick={() => (selected = '')}
      >{$locale === 'fr' ? 'Fermer le direct' : 'Close live view'}</button
    >
    {#key live}
      {#await import('$lib/components/fighting/FightSpectator.svelte') then viewer}
        <svelte:component
          this={viewer.default}
          token=""
          language={$locale === 'fr' ? 'fr' : 'en'}
          endpoint={`${$link('/fighting/pvp/online/api')}?tournament=${encodeURIComponent(tournament.id)}&live=${encodeURIComponent(live)}`}
        />
      {:catch}<p role="alert">
          {$locale === 'fr' ? 'Direct indisponible' : 'Broadcast unavailable'}
        </p>{/await}
    {/key}
  {/if}
  {#if tournament}<FightOnlineBracket
      onWatch={(id) => (selected = id)}
      {tournament}
      results={tournament.results ?? []}
      language={$locale === 'fr' ? 'fr' : 'en'}
    />{/if}
  {#if error}<p role="alert">
      {$locale === 'fr'
        ? 'Tableau momentanément indisponible.'
        : 'Bracket temporarily unavailable.'}
    </p>{/if}
</main>
