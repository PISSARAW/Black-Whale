<script lang="ts">
  import type { Atlas } from '$lib/earth/types'
  export let data: { atlas: Atlas }
</script>

<svelte:head><title>Hunter Earth · Explore Black Whale</title></svelte:head>
<h1>Hunter Earth</h1>
{#each data.atlas.pins as pin}<p>{pin.label}</p>{/each}
