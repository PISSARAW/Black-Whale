<script lang="ts">
  import { onMount } from 'svelte'
  import { page } from '$app/stores'
  import PlayableEmpty from '$lib/components/fighting/PlayableEmpty.svelte'
  import { routePath } from '$lib/i18n'
  import FightMenuMusic from '$lib/components/fighting/FightMenuMusic.svelte'
  import { suppressVoyageTheme } from '$lib/audio/ambient/theme'
  import FightingGame from './FightingGame.svelte'

  onMount(suppressVoyageTheme)
</script>

{#if $routePath === '/fighting'}<FightMenuMusic />{/if}

{#if /^\/fighting\/(pvp|profile|tournament|teams|island-duel)(\/|$)/.test($routePath)}
  <slot />
{:else}
  {#key $page.data.spoilerFilter?.limit}
    {#if $page.data.playable?.fighters?.length === 0 && !/\/(academy|replays)$/.test($routePath)}
      <PlayableEmpty title="Black Whale Clash" />
    {:else}
      <FightingGame
        visibleFighters={$page.data.playable?.fighters ?? null}
        readerChapter={$page.data.spoilerFilter?.limit ?? null}
      />
    {/if}
  {/key}
  <slot />
{/if}
