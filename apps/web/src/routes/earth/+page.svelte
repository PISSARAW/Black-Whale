<script lang="ts">
  import type { Bundle } from '$lib/earth/journey/bundle.server'
  import Earth from '$lib/earth/Earth.svelte'
  import type { Atlas } from '$lib/earth/types'
  export let data: { atlas: Atlas; journey: Bundle }
</script>

<svelte:head><title>Hunter Earth · Explore Black Whale</title></svelte:head>
{#key data.atlas}<Earth journey={data.journey} atlas={data.atlas} />{/key}
