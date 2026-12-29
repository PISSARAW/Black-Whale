<script lang="ts">
  import { base } from '$app/paths'
  import { link, locale } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { journeyUrl, resources, type Filters, type Journey } from './journeyReader'
  import './story.css'

  let {
    item,
    step,
    filters,
    detail,
  }: { item: Journey; step: number; filters: Filters; detail: boolean } = $props()
  let fr = $derived($locale === 'fr')
  let stage = $derived(item.stages[step]!)
  let groups = $derived(resources(item, fr))
  let photo = $state<HTMLDialogElement>()
  let chapter = $derived((fr ? 'Chapitre ' : 'Chapter ') + item.chapter)
  const to = (i: number) => $link(journeyUrl(item.href, filters, i))
</script>

<article class="story" aria-labelledby="journey-title">
  <svelte:element this={detail ? 'h1' : 'h2'} id="journey-title">{item.title}</svelte:element>
  <p class="lead">{item.focus}</p>
  <div class="sequence">
    <figure>
      <button
        class="frame"
        aria-label={(fr ? 'Agrandir la vue' : 'Enlarge view') + ' · ' + stage.title}
        onclick={() => photo?.showModal()}
      >
        <img
          src={base + stage.photo}
          alt={stage.title}
          width="896"
          height="504"
          fetchpriority="high"
        />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          aria-hidden="true"
        >
          <path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6" />
        </svg>
      </button>
      <figcaption>
        <a href={$link(stage.timeline)} title={stage.title}
          ><ShipIcon name="event" />{fr ? 'Voir dans la chronologie' : 'View on timeline'}
          <span aria-hidden="true">↗</span></a
        >
        <nav class="stepper" aria-label={fr ? 'Changer d’étape' : 'Change step'}>
          {@render advance(step - 1, true)}
          <span aria-live="polite">{step + 1} / {item.stages.length}</span>
          {@render advance(step + 1, false)}
        </nav>
      </figcaption>
    </figure>
    <ol class="stages" aria-label={fr ? 'Étapes du parcours' : 'Journey steps'}>
      {#each item.stages as beat, i (beat.title)}
        <li>
          <a
            href={to(i)}
            aria-current={i === step ? 'step' : undefined}
            data-sveltekit-noscroll
            data-sveltekit-keepfocus
            data-sveltekit-replacestate={detail}
          >
            <strong>{beat.title}</strong>
            <span>{beat.text}</span>
          </a>
        </li>
      {/each}
    </ol>
  </div>
  <div class="locations">
    <a class="on-map" href={$link(stage.map)}>
      <ShipIcon name="place" />
      <span>{stage.place}</span>
      <span>{fr ? 'Ouvrir la carte' : 'Open map'} ↗</span>
    </a>
    {#if item.paths.view}
      <a href={$link(item.paths.view)}
        ><ShipIcon name="object" />{fr ? 'Visite 3D' : '3D tour'}{stage.place.includes(item.place)
          ? ''
          : ' · ' + item.place} ↗</a
      >
    {/if}
  </div>
  {#if item.question && item.answer}
    <details class="evidence">
      <summary><ShipIcon name="guide" />{item.question}<ShipIcon name="arrow" /></summary>
      <p>{item.answer}</p>
      <a href={$link(item.paths.question)}>{fr ? 'Voir les sources' : 'View sources'} ↗</a>
    </details>
  {/if}
  <div class="resources">
    {#each groups as group (group.title)}
      <section>
        <h3>{group.title}</h3>
        <ul>
          {#each group.links as entry (entry.path)}
            <li><a href={$link(entry.path)}>{entry.name} <ShipIcon name="arrow" /></a></li>
          {/each}
        </ul>
      </section>
    {/each}
  </div>
  <footer>
    <p>
      {fr
        ? 'Les vues du navire sont des reconstitutions. Les créations de fans et les simulations restent distinctes du récit du manga.'
        : 'Ship views are reconstructions. Fan works and simulations are separate from the manga’s account.'}
    </p>
    <a href={$link('/about')}>{fr ? 'Méthode et sources' : 'Method and sources'} ↗</a>
  </footer>
</article>

{#snippet advance(i: number, previous: boolean)}
  {@const label = previous
    ? fr
      ? 'Étape précédente'
      : 'Previous step'
    : fr
      ? 'Étape suivante'
      : 'Next step'}
  {#if item.stages[i]}
    <a
      class:previous
      href={to(i)}
      data-sveltekit-noscroll
      data-sveltekit-keepfocus
      data-sveltekit-replacestate={detail}
      aria-label={label}
      title={item.stages[i]!.title}><ShipIcon name="arrow" /></a
    >
  {:else}<button class:previous aria-label={label} disabled><ShipIcon name="arrow" /></button>{/if}
{/snippet}
<dialog class="journey-photo" bind:this={photo} aria-label={stage.title}>
  {#if photo}
    <img src={base + stage.photo} alt={stage.title} width="896" height="504" />
    <form method="dialog">
      <span>{chapter} · {stage.title}</span><button aria-label={fr ? 'Fermer' : 'Close'}
        ><ShipIcon name="close" /></button
      >
    </form>
  {/if}
</dialog>
