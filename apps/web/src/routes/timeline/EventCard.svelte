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
  let topic = $derived(event.isFlashback ? 'past' : (event.art?.category ?? 'story'))
  let scale = $derived(event.art?.scale ?? 'regular')
  let room = $derived(scale !== 'minor' && event.art?.room)
  let expanded = $state(false)
  let long = $derived(event.summary.length > 200 || scale === 'minor')
  let fr = $derived($locale === 'fr')
  let uid = $props.id()
</script>

<article class="{topic} {scale}" class:illustrated={!!room}>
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
      {@render clock()}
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
    color: #f3efe3;
    border: 1px solid #29353b;
    border-left: 3px solid var(--tone);
    border-radius: 0.6rem;
    overflow: hidden;
    background: linear-gradient(110deg, #121c22, #0b1116);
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
    border-style: dashed;
    filter: grayscale(1);
  }
  .illustrated:not(.landmark) {
    grid-template-columns: minmax(125px, 22%) minmax(0, 1fr);
  }
  figure {
    position: relative;
    margin: 0;
    min-height: 9rem;
    background: #10191e;
  }
  figure img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: saturate(0.62);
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
    height: clamp(10rem, 19vw, 15rem);
  }
  .landmark h3 {
    font-size: clamp(1.45rem, 3vw, 2rem);
  }
  .major h3 {
    font-size: 1.35rem;
  }
  .major,
  .landmark {
    background: linear-gradient(105deg, color-mix(in srgb, var(--tone) 9%, #10171c), #0c1115);
  }
  .minor .copy {
    padding-block: 0.7rem;
  }
  .copy {
    min-width: 0;
    padding: clamp(0.9rem, 2vw, 1.4rem);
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
    color: var(--tone);
  }
  .topic b {
    font-size: 1rem;
  }
  .number {
    margin-left: auto;
    color: #a4b4ba;
  }
  h3 {
    margin: 0.55rem 0 0;
    font: 650 1.14rem/1.3 sans-serif;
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
    border-color: var(--tone);
  }
  a:focus-visible {
    outline: 2px solid var(--tone);
    outline-offset: 3px;
  }
  p {
    color: #bac6ca;
    font-size: 0.96rem;
    line-height: 1.6;
    margin: 0.45rem 0 0;
    max-width: 74ch;
    white-space: pre-line;
  }
  p.short:not([hidden]) {
    display: -webkit-box;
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
    figure {
      min-height: 7rem;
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
</style>
