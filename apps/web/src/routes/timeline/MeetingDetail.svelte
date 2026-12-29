<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { RoutePlace } from '$lib/shipRoutes'
  import RoomPreview from '$lib/components/map/RoomPreview.svelte'
  import type { Scene } from './navigation'
  import { mapPath } from './sceneIndex'
  import { readingSearch } from './readingPosition'
  import { page } from '$app/state'
  import { publicText } from '$lib/i18n/publicText'

  let { scene, open, limit }: { scene: Scene; open: (scene: Scene) => void; limit?: number } =
    $props()
  let event = $derived(scene.event)
  let slug = $derived(event.place?.slug)
  let summary = $derived(
    event.stops?.length === 1 ? (event.stops[0]?.action ?? event.summary) : event.summary,
  )
  let fr = $derived($locale === 'fr')
  let plan = $state.raw<RoutePlace[]>([])
  // The cutaway opens on the same view as the photograph. This is a viewing
  // angle inside the suite, not a more precise location claim for the event.
  let rooms = $derived.by(() => {
    const view = plan.find((p) => p.space === event.art?.space)
    return view ? [view, ...plan.filter((p) => p !== view)] : plan
  })
  $effect(() => {
    plan = []
    if (!slug) return
    const controller = new AbortController()
    const url =
      $link('/timeline/plan/' + encodeURIComponent(slug)) +
      (limit === undefined ? '' : '?through=' + limit)
    fetch(url, { signal: controller.signal })
      .then(async (response) => (response.ok ? await response.json() : []))
      .then((places: RoutePlace[]) => {
        if (!controller.signal.aborted) plan = places
      })
      .catch(() => {
        /* The room link and interior stay available offline. */
      })
    return () => controller.abort()
  })
</script>

<div class="meeting-detail" class:with-plan={rooms.length > 0}>
  <div>
    <p>{publicText(summary, $locale, page.data.localizedContent)}</p>
    {#if event.art?.room}
      <button
        onclick={() => open(scene)}
        aria-label={(fr ? 'Détails de la scène' : 'Scene details') + ' · ' + event.title}
      >
        <img src={event.art.room} alt="" width="640" height="360" />
      </button>
    {/if}
  </div>
  {#if event.place}
    <div class="plan">
      {#if rooms.length}
        {#key event.id}<RoomPreview {rooms} name={event.place.name} />{/key}
      {/if}
      <a data-hatsu-pass href={$link(mapPath(event, readingSearch()))}>
        {event.place.name} · {fr ? 'Ouvrir sur la carte' : 'Open on map'} ↗
      </a>
    </div>
  {/if}
</div>

<style>
  .meeting-detail {
    margin: 1rem 1rem 1rem calc(var(--gutter) + 2.45rem);
    display: grid;
    gap: 1.55rem;
    align-items: start;
  }
  .with-plan {
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  }
  .plan {
    min-width: 0;
  }
  p {
    margin: 0 0 0.85rem;
    color: var(--text-secondary);
    font: 400 1rem/1.58 var(--font-sans);
    max-width: 68ch;
  }
  button,
  img {
    width: 100%;
    display: block;
  }
  img {
    aspect-ratio: 2.22;
    object-fit: cover;
    height: auto;
    max-height: 236px;
    border-radius: 0.28rem;
  }
  a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--accent-gold-bright);
    text-decoration: none;
    font-size: 0.86rem;
  }
  a:hover {
    text-decoration: underline;
  }
  @media (max-width: 970px) {
    .meeting-detail {
      margin-left: 1rem;
      gap: 1rem;
    }
  }
  @media (max-width: 760px) {
    .meeting-detail {
      grid-template-columns: 1fr;
      margin: 0.9rem 0;
      gap: 0.85rem;
    }
    p {
      font-size: 0.94rem;
    }
    img {
      aspect-ratio: 2.4;
    }
  }
</style>
