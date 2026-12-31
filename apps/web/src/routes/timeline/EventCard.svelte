<script lang="ts">
  import { dialogTrigger } from '$lib/components/navigationDialog'
  import { locale, link, t } from '$lib/i18n'
  import { page } from '$app/state'
  import { publicText } from '$lib/i18n/publicText'
  import JourneyNote from './JourneyNote.svelte'
  import type { Snippet } from 'svelte'
  import type { Scene } from './navigation'
  import { readingSearch } from './readingPosition'
  import { timelineEvent } from '$lib/reading/timelineLinks'
  import { mapPath } from './sceneIndex'

  let {
    scene,
    active,
    open,
    follow,
    clock,
    powers,
    chronological,
    following,
    hideRoom,
  }: {
    scene: Scene
    active: boolean
    open: () => void
    follow: (id: string) => void
    clock: Snippet
    powers: Snippet
    chronological: boolean
    following?: string
    hideRoom?: boolean
  } = $props()
  let event = $derived(scene.event)
  let action = $derived(following && event.stops?.length === 1 ? event.stops[0]?.action : undefined)
  let summary = $derived(publicText(action ?? event.summary, $locale, page.data.localizedContent))
  let excerpt = $derived(summary?.match(/^.{35,165}?[.!?](?=\s|$)/u)?.[0] ?? summary)
  const topics = {
    royal: ['Succession', 'Succession'],
    loss: ['Perte', 'Loss'],
    combat: ['Conflit', 'Conflict'],
    travel: ['Voyage', 'Journey'],
    pact: ['Négociation', 'Negotiation'],
    nen: ['Nen', 'Nen'],
    story: ['Récit', 'Story'],
    past: ['Retour en arrière', 'Flashback'],
  }
  let topic: keyof typeof topics = $derived(
    event.isFlashback ? 'past' : (event.art?.category ?? 'story'),
  )
  let room = $derived(!hideRoom && (following || event.art?.scale !== 'minor') && event.art?.room)
  let landmark = $derived(event.art?.scale === 'landmark')
  let fr = $derived($locale === 'fr')
</script>

<article
  data-scene={event.id}
  tabindex="-1"
  aria-current={active ? 'step' : undefined}
  class:illustrated={!!room}
  class:landmark
  class:major={event.art?.scale === 'major'}
  class:minor={event.art?.scale === 'minor'}
  class:past={event.isFlashback}
>
  <div class="meta">
    {@render clock()}
    <span>{topics[topic][fr ? 0 : 1]}</span>
    {#if chronological}<span>{$t.common.chapterShort(scene.chapter.number)}</span>{/if}
  </div>
  <h3><button onclick={dialogTrigger(open)} aria-haspopup="dialog">{event.title}</button></h3>
  {#if room}
    <button
      class="view"
      aria-label={(fr ? 'Détails de la scène' : 'Scene details') + ' · ' + event.title}
      onclick={dialogTrigger(open)}
      aria-haspopup="dialog"
    >
      <img
        src={room}
        alt=""
        width="640"
        height="360"
        loading={event.publicId === 'ch-359-ship-departs' ? 'eager' : 'lazy'}
        decoding="async"
      />
      {#if landmark}
        <span class="caption">
          {publicText(
            event.art?.caption ?? event.place?.name ?? $t.common.chapterShort(scene.chapter.number),
            $locale,
            page.data.localizedContent,
          )}
        </span>
      {/if}
    </button>
  {/if}
  <div class="summary">
    {#if excerpt}<p>{excerpt}</p>{/if}
    {@render powers()}
    {#if following}
      <JourneyNote {event} {following} {follow} />
    {:else if event.art?.cast.length}
      <div class="cast">
        {#each event.art.cast.slice(0, 3) as person (person.src)}
          {@const participant = event.art.participants.find((p) => p.name === person.name)}
          {#if participant}
            <button
              onclick={() => follow(participant.id)}
              aria-label={(fr ? 'Suivre ' : 'Follow ') + person.name}
            >
              <img
                src={person.src}
                alt=""
                loading="lazy"
                decoding="async"
                width="28"
                height="28"
              />{person.name}
            </button>
          {/if}
        {/each}
      </div>
    {/if}
  </div>
  <a
    class="permalink"
    data-hatsu-pass
    href={event.publicId
      ? $link(timelineEvent(event.publicId, readingSearch()))
      : $link(mapPath(event, readingSearch()))}
    aria-label={(fr ? 'Ouvrir la fiche' : 'Open event') + ' · ' + event.title}>↗</a
  >
</article>

<style>
  article {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    padding: 1.2rem 0;
    border-top: 1px solid var(--line);
    scroll-margin-top: var(--reading-offset);
    color: var(--text-primary);
    overflow-wrap: anywhere;
  }
  article:before {
    content: '';
    position: absolute;
    left: calc(-1 * var(--rail-gap) - 5px);
    top: 1.54rem;
    width: 10px;
    height: 10px;
    border: 2px solid #080e12;
    background: #48575e;
    border-radius: 50%;
  }
  article[aria-current]:before {
    background: var(--accent-gold-bright);
    box-shadow: 0 0 0 1px var(--accent-gold);
  }
  article[aria-current] {
    border-color: var(--line-strong);
  }
  .past {
    border-top-style: dashed;
  }
  .illustrated {
    --still: clamp(9rem, 22%, 13rem);
    grid-template-columns: minmax(0, 1fr) var(--still);
    column-gap: 2rem;
    grid-template-rows: auto auto 1fr;
  }
  button {
    border: none;
    background: none;
    padding: 0;
    text-align: left;
    color: inherit;
    cursor: pointer;
    font: inherit;
  }
  .view {
    position: relative;
    grid-column: 2;
    grid-row: 1/4;
    align-self: start;
    overflow: hidden;
    border-radius: 0.28rem;
  }
  .view img {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 16/9;
    object-fit: cover;
  }
  .meta,
  .cast,
  .cast button {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    flex-wrap: wrap;
  }
  .meta {
    font-size: 0.82rem;
    line-height: 1.5;
    color: var(--text-muted);
    padding-right: 1.8rem;
  }
  .meta span:before {
    content: '·';
    margin-right: 0.5rem;
  }
  h3 {
    margin: 0.3rem 0 0;
    letter-spacing: -0.02em;
    font: 600 1.21rem/1.3 var(--font-sans);
  }
  h3 button {
    letter-spacing: inherit;
  }
  button:hover,
  .permalink:hover {
    color: var(--accent-gold-bright);
  }
  .permalink {
    position: absolute;
    top: 0.43rem;
    right: 0;
    display: grid;
    place-items: center;
    width: 2.55rem;
    height: 2.55rem;
    color: var(--text-muted);
    font: 1rem var(--font-sans);
    text-decoration: none;
  }
  .illustrated .permalink {
    right: calc(var(--still) + 1rem);
  }
  .summary {
    grid-column: 1;
    min-width: 0;
  }
  p {
    color: var(--text-secondary);
    font-size: 0.9375rem;
    line-height: 1.56;
    margin: 0.44rem 0 0;
    max-width: 76ch;
    display: -webkit-box;
    line-clamp: 2;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .cast {
    margin: 0.55rem 0 -0.36rem;
    gap: 0.2rem 1rem;
  }
  .cast button {
    min-height: 40px;
    font-size: 0.83rem;
    color: #d3ddde;
  }
  .cast img {
    border-radius: 50%;
    border: 1px solid #667276;
    object-fit: cover;
    object-position: center 24%;
  }
  .caption {
    position: absolute;
    bottom: 0;
    inset-inline: 0;
    color: #fffbeb;
    font: 500 0.8rem/1.3 var(--font-sans);
    padding: 1.75rem 0.85rem 0.65rem;
    background: linear-gradient(transparent, #061119ed);
    text-align: left;
  }
  .landmark {
    padding-block: 1.65rem;
    border-color: #887341;
    --still: clamp(14rem, 33%, 21rem);
  }
  .landmark::before {
    border-radius: 1px;
    transform: rotate(45deg);
    background: var(--accent-gold);
    top: 1.9rem;
  }
  .landmark h3 {
    font: 500 clamp(1.42rem, 1.9vw, 1.85rem)/1.2 var(--font-display);
  }
  .landmark .meta,
  .major .meta {
    color: var(--accent-gold-bright);
  }
  .landmark p {
    line-clamp: 3;
    -webkit-line-clamp: 3;
  }
  .major {
    --still: clamp(11rem, 26%, 16rem);
  }
  .major h3 {
    font-size: 1.32rem;
  }
  .minor {
    padding-block: 0.85rem;
  }
  .minor h3 {
    font-size: 1.07rem;
  }
  .minor::before {
    top: 1.19rem;
  }
  .minor p {
    line-clamp: 1;
    -webkit-line-clamp: 1;
  }
  @media (max-width: 760px) {
    .landmark {
      padding-block: 1.1rem;
    }
    .landmark::before {
      top: 1.35rem;
    }
    .landmark h3 {
      font-size: 1.32rem;
    }
    .major h3 {
      font-size: 1.1rem;
    }
    .minor h3 {
      font-size: 0.98rem;
    }
    .illustrated:is(.landmark, .major) {
      grid-template-columns: minmax(0, 1fr) 32%;
    }
    .illustrated:is(.landmark, .major) .permalink {
      right: 32%;
    }
    .caption {
      display: none;
    }
    .landmark .view img {
      aspect-ratio: 1.25;
    }

    article {
      padding: 0.95rem 0 1rem;
    }
    article:before {
      top: 1.25rem;
    }
    .illustrated {
      grid-template-columns: minmax(0, 1fr) 26%;
      column-gap: 0.7rem;
      grid-template-rows: auto auto auto;
    }
    .view {
      grid-row: 1/3;
    }
    .view img {
      aspect-ratio: 1.42;
      min-height: 3.5rem;
    }
    .illustrated .permalink {
      right: 26%;
      top: 0.22rem;
    }
    .meta {
      font-size: 0.8rem;
      gap: 0.12rem 0.65rem;
      padding-right: 2rem;
    }
    .meta span:before {
      content: none;
    }
    h3 {
      font-size: 1.025rem;
      margin-top: 0.18rem;
    }
    .summary {
      grid-column: 1/-1;
    }
    p {
      font-size: 0.92rem;
      line-clamp: 3;
      -webkit-line-clamp: 3;
      margin-top: 0.61rem;
    }
    .cast {
      gap: 0.55rem;
      margin-top: 0.35rem;
    }
    .cast button {
      font-size: 0.82rem;
      gap: 0.3rem;
      min-height: 44px;
    }
    .cast img {
      width: 23px;
      height: 23px;
    }
  }
</style>
