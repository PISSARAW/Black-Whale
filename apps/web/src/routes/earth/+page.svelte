<script lang="ts">
  import Earth from '$lib/earth/Earth.svelte'
  import type { Atlas } from '$lib/earth/types'
  export let data: { atlas: Atlas }
</script>

<svelte:head><title>Hunter Earth · Explore Black Whale</title></svelte:head>
{#key data.atlas}<Earth atlas={data.atlas} />{/key}
