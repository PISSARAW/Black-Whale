<script lang="ts">
  import type { Bundle } from '$lib/earth/journey/bundle.server'
  import Lab from '$lib/earth/lab/Lab.svelte'
  import type { Audit } from '$lib/earth/lab/audit.server'
  import Earth from '$lib/earth/Earth.svelte'
  import type { Atlas } from '$lib/earth/types'
  export let data: {
    available: boolean
    atlas: Atlas
    journey: Bundle
    report: Audit | null
    cap: number | null
  }
</script>

<svelte:head><title>Hunter Earth · Explore Black Whale</title></svelte:head>
{#if !data.available}<p role="status">
    {data.atlas.fr
      ? 'Ce repère est indisponible pour cette lecture.'
      : 'This reference is unavailable for this reading limit.'}
  </p>{/if}
{#key data.atlas}<Earth journey={data.journey} atlas={data.atlas} />{#if data.report}<Lab
      atlas={data.atlas}
      rows={data.report}
      cap={data.cap}
    />{/if}{/key}
