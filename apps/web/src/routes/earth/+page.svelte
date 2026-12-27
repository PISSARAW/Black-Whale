<script lang="ts">
  import Feedback from '$lib/earth/bridge/Feedback.svelte'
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

<svelte:head
  ><title>Hunter Earth · Explore Black Whale</title><meta
    name="description"
    content={data.atlas.fr
      ? 'Explore la géographie de Hunter × Hunter, ses villes et la traversée du Black Whale, chapitre par chapitre.'
      : 'Explore the geography of Hunter × Hunter, its cities and the Black Whale voyage chapter by chapter.'}
  /></svelte:head
>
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

<Feedback fr={data.atlas.fr} />
