<script lang="ts">
  import AppIcon from '$lib/search/AppIcon.svelte'
  import { base } from '$app/paths'
  import type { Game } from '$lib/games/catalog'

  let { path, game }: { path: string; game?: Game['id'] } = $props()
  // Subpages use the icon of their parent application in the Black Whale menu.
  const apps: Record<string, string> = {
    '/theories/arena': '/theories',
    '/theories/community': '/shorts',
    '/abilities#compare': '/compare',
    '/clash': '/fighting',
    '/nen-simulator': '/arena',
  }
</script>

<span class="gd-mark" aria-hidden="true">
  {#if game || path === '/greed-island'}
    <img
      src="{base}/games/art/{game ?? 'island'}.svg"
      alt=""
      width="34"
      height="40"
      loading="lazy"
    />
  {:else if path === '/guide'}
    <svg viewBox="0 0 24 24" fill="currentColor">
      {#each [4, 12, 20] as x (x)}
        {#each [4, 12, 20] as y (y)}<circle cx={x} cy={y} r="2" />{/each}
      {/each}
    </svg>
  {:else}
    <AppIcon href={apps[path] ?? path} />
  {/if}
</span>
