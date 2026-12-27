<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import type { Snippet } from 'svelte'
  import type { PageData } from './$types'

  type Entry = PageData['chapters'][number]['events'][number]
  let {
    event,
    index,
    action,
    clock,
    powers,
  }: {
    event: Entry
    index: string | number
    action: string
    clock: Snippet
    powers: Snippet
  } = $props()

  const topics = {
    royal: ['♛', 'Succession', 'Succession'],
    loss: ['†', 'Perte', 'Loss'],
    combat: ['⚔', 'Conflit', 'Conflict'],
    travel: ['➤', 'Voyage', 'Journey'],
    pact: ['∞', 'Négociation', 'Negotiation'],
    nen: ['✧', 'Nen', 'Nen'],
    story: ['◇', 'Récit', 'Story'],
    past: ['↶', 'Retour en arrière', 'Flashback'],
  }
  let topic: keyof typeof topics = $derived(
    event.isFlashback ? 'past' : (event.art?.category ?? 'story'),
  )
  let scale = $derived(event.art?.scale ?? 'regular')
  let room = $derived(scale !== 'minor' && event.art?.room)
  let expanded = $state(false)
  let long = $derived(event.summary.length > 200 || scale === 'minor')
  let fr = $derived($locale === 'fr')
  let uid = $props.id()
</script>

<article data-scene={event.id} tabindex="-1" class="{topic} {scale}" class:illustrated={!!room}>
  {#if room}
    <figure>
      <img src={room} alt="" width="640" height="360" loading="lazy" decoding="async" />
      <figcaption>{fr ? 'Vue 3D' : '3D view'}</figcaption>
    </figure>
  {/if}
  <div class="copy">
    <div class="meta">
      <span class="topic">
        <b aria-hidden="true">{topics[topic][0]}</b>
        {topics[topic][fr ? 1 : 2]}
      </span>
      {@render clock()}{#if event.publicId}<a
          data-hatsu-pass
          href={$link('/earth?scene=' + encodeURIComponent(event.publicId))}>Hunter Earth ↗</a
        >{/if}
      <span class="number">{index}</span>
    </div>
    <h3>
      <a
        data-hatsu-pass
        href={event.publicId
          ? $link(`/events/${event.publicId}`)
          : $link(`/ship?eventId=${event.id}`)}
      >
        {event.title}
        <span class="action">{action} →</span>
      </a>
    </h3>
    <p id={uid} hidden={scale === 'minor' && !expanded} class:short={long && !expanded}>
      {event.summary}
    </p>
    {#if long}
      <button
        type="button"
        aria-controls={uid}
        aria-expanded={expanded}
        onclick={() => (expanded = !expanded)}
      >
        {expanded ? (fr ? 'Réduire' : 'Show less') : fr ? 'Lire le résumé' : 'Read summary'}
      </button>
    {/if}
    {@render powers()}
    {#if event.art?.cast.length}
      <div class="cast">
        {#each event.art.cast as person (person.src)}
          <span>
            <img
              src={person.src}
              alt=""
              loading="lazy"
              decoding="async"
              width="32"
              height="32"
            />{person.name}
          </span>
        {/each}
      </div>
    {/if}
  </div>
</article>

<style>
  article {
    --tone: #b6c4ce;
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    color: var(--text-primary);
    border-top: 1px solid var(--line-default);
    scroll-margin-top: calc(var(--header-height) + 7.5rem);
    overflow: hidden;
    transition: border-color 0.2s ease;
  }
  .royal {
    --tone: #e6c572;
  }
  .travel {
    --tone: #8bc6f9;
  }
  .loss {
    --tone: #fa9992;
  }
  .combat {
    --tone: #ffb379;
  }
  .pact {
    --tone: #81d9ae;
  }
  .nen {
    --tone: #c6adff;
  }
  .past {
    border-top-style: dashed;
    filter: grayscale(1);
  }
  .illustrated:not(.landmark) {
    column-gap: 1.2rem;
    grid-template-columns: minmax(125px, 22%) minmax(0, 1fr);
  }
  figure {
    position: relative;
    margin: 0;
    align-self: center;
    width: 100%;
    aspect-ratio: 16/9;
    background: #10191e;
  }
  figure img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: saturate(0.88);
  }
  figcaption {
    position: absolute;
    left: 0.65rem;
    bottom: 0.65rem;
    color: #eee;
    padding: 0.2rem 0.4rem;
    background: #080c10da;
    font-size: 0.73rem;
  }
  .landmark figure {
    aspect-ratio: 2.7;
    min-height: 9rem;
  }
  .landmark h3 {
    font-family: var(--font-display);
    font-weight: 400;
    font-size: clamp(1.35rem, 2vw, 1.75rem);
  }
  .major h3 {
    font-size: 1.35rem;
  }
  .major,
  .landmark {
    border-top-color: var(--line-strong);
  }
  .minor .copy {
    padding-block: 0.7rem;
  }
  .copy {
    min-width: 0;
    padding: 1.2rem 0;
    overflow-wrap: anywhere;
  }
  .meta,
  .cast,
  .cast span {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.55rem;
  }
  .topic,
  .number,
  .action {
    font: 600 0.75rem/1.35 var(--font-mono);
    letter-spacing: 0.055em;
    text-transform: uppercase;
    color: var(--text-secondary);
  }
  .topic b {
    color: var(--tone);
    font-size: 1rem;
  }
  .number {
    margin-left: auto;
    color: #a4b4ba;
  }
  h3 {
    margin: 0.55rem 0 0;
    font: 600 1.14rem/1.3 var(--font-sans);
    letter-spacing: -0.015em;
  }
  a {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem;
    color: inherit;
    text-decoration: none;
  }
  a::after {
    content: '';
    position: absolute;
    inset: 0;
  }
  .action {
    flex: none;
    color: #e2c47d;
  }
  article:focus-within,
  article:hover {
    border-color: var(--accent-gold);
  }
  a:focus-visible {
    outline: 2px solid var(--tone);
    outline-offset: 3px;
  }
  p {
    color: var(--text-secondary);
    font-size: 0.96rem;
    line-height: 1.6;
    margin: 0.45rem 0 0;
    max-width: 74ch;
    white-space: pre-line;
  }
  p.short:not([hidden]) {
    display: -webkit-box;
    line-clamp: 2;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  button {
    position: relative;
    background: transparent;
    padding: 0.5rem 0;
    color: #e6c572;
    border: 0;
    font: inherit;
    font-size: 0.9rem;
    cursor: pointer;
  }
  .cast {
    margin-top: 0.8rem;
    column-gap: 1rem;
    color: #d3ddde;
    font-size: 0.84rem;
  }
  .cast img {
    border-radius: 50%;
    border: 1px solid #667276;
    object-fit: cover;
    object-position: center 24%;
  }
  @media (max-width: 760px) {
    .illustrated:not(.landmark) {
      grid-template-columns: minmax(0, 1fr);
    }

    a {
      flex-direction: column;
      gap: 0.35rem;
    }
    .number {
      display: none;
    }
    button {
      min-height: 44px;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    @supports (animation-timeline: view()) {
      figure {
        animation: develop linear both;
        animation-timeline: view();
        animation-range: entry 0% entry 75%;
      }
      @keyframes develop {
        from {
          opacity: 0.65;
          transform: translateY(0.35rem);
        }
        to {
          opacity: 1;
          transform: none;
        }
      }
    }
    article:focus-within figure img,
    article:hover figure img {
      filter: saturate(0.95);
    }
    figure img {
      transition: filter 0.3s ease;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    article {
      transition: none;
    }
  }
</style>
