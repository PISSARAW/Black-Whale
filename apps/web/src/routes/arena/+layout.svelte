<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import { page } from '$app/stores'
  import { canCarryInDuel } from '$lib/arena/sceneRequirements'
  import { openHatsuGate, closeHatsuGate } from '$lib/nen/hatsuState'
  import { locale, routePath } from '$lib/i18n'
  import PlayableEmpty from '$lib/components/fighting/PlayableEmpty.svelte'
  import { replayFromUrl } from '$lib/arena/replay/share'
  import ArenaMainMenu from './ArenaMainMenu.svelte'

  let { children }: { children: Snippet } = $props()
  let mounted = $state(false)
  const sharedReplay = $derived(
    mounted &&
      Boolean(
        replayFromUrl($page.url.href, {
          chapter: $page.data.spoilerFilter?.limit ?? null,
          fighters: $page.data.playable?.fighters ?? null,
          hatsus: $page.data.playable?.hatsus ?? null,
        }),
      ),
  )

  $effect(() => {
    if ($routePath !== '/arena') return
    openHatsuGate({
      admits: canCarryInDuel,
      reason:
        $locale === 'fr'
          ? 'Arena ne propose que les Hatsu dont les règles s’appliquent à un duel direct.'
          : 'Arena only offers Hatsu whose rules apply to a direct duel.',
    })
    return closeHatsuGate
  })

  onMount(() => {
    mounted = true
  })
</script>

{#key $page.data.spoilerFilter?.limit}
  {#if $routePath === '/arena' && $page.data.playable?.fighters?.length === 0}
    <PlayableEmpty title="Black Whale Arena" />
  {:else if $routePath === '/arena' && !$page.data.openMatch && !sharedReplay}
    <ArenaMainMenu />
  {:else}
    {@render children()}
  {/if}
{/key}
