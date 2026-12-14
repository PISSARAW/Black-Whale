<script lang="ts">
  import SocialPicks from '$lib/components/SocialPicks.svelte'
  import RelatedTheories from '$lib/components/RelatedTheories.svelte'
  import { link, locale } from '$lib/i18n'
  import Cite from '$lib/reading/Cite.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { articleSchema, breadcrumbSchema, publisherSchema } from '$lib/seo/schema'
  import type { PageData } from './$types'
  import '../guide.css'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const chapter = $derived((fr ? 'Chapitre ' : 'Chapter ') + data.number)
  const title = $derived('Hunter × Hunter · ' + chapter + ' · ' + data.title)
  const guide = $derived(fr ? 'Chapitres du Black Whale' : 'Black Whale chapters')
  const path = $derived($link('/chapters/' + data.number))
  const groups = $derived([
    {
      label: fr ? 'Autres apparitions dans le chapitre' : 'Other appearances in this chapter',
      people: data.credits.appears,
    },
    {
      label: fr ? 'Personnages mentionnés' : 'Characters mentioned',
      people: data.credits.mentioned,
    },
    {
      label: fr ? 'Portraits et illustrations' : 'Pictured characters',
      people: data.credits.pictured,
    },
    {
      label: fr ? 'Personnages en flashback' : 'Characters in flashbacks',
      people: data.credits.flashback,
    },
  ])
</script>

<Seo
  {title}
  description={data.summary}
  type="article"
  jsonLd={[
    articleSchema({
      name: title,
      path,
      description: data.summary,
      language: $locale,
      modifiedAt: '2026-12-14',
    }),
    breadcrumbSchema([
      { name: 'Explore Black Whale', path: $link('/') },
      { name: guide, path: $link('/chapters') },
      { name: title, path },
    ]),
    publisherSchema(),
  ]}
/>
<article class="voyage" data-hatsu-pass>
  <nav>
    <a href={$link('/chapters')}>← {guide}</a>
    {#if data.scenes.some((s) => !s.flashback)}<a href={$link('/timeline#chapter-' + data.number)}
        >{fr ? 'Chronologie' : 'Timeline'}</a
      >{/if}
  </nav>
  <header>
    <small>Hunter × Hunter · Black Whale 01</small>
    <h1>{chapter} · {data.title}</h1>
    <p>{data.summary}</p>
  </header>
  <Cite reference={{ title, path, chapters: [data.number] }} />
  <a href={$link('/cite')}
    >{fr ? 'Dossiers et index des scènes' : 'Research briefs and scene index'} →</a
  >
  <h2>{fr ? 'Scènes dans l’ordre du chapitre' : 'Scenes in chapter order'}</h2>
  <p>
    {fr
      ? 'Les liens indiquent les personnages associés à chaque scène. Une mention ne prouve pas leur présence au même endroit.'
      : 'Links identify characters associated with each scene. A reference does not establish that they were in the same place.'}
  </p>
  <ol>
    {#each data.scenes as scene, index (scene.text)}
      <li id={'scene-' + (index + 1)}>
        <a class="permalink" href={'#scene-' + (index + 1)}>{fr ? 'Scène' : 'Scene'} {index + 1}</a>
        {#if scene.flashback}<small>{fr ? 'Retour en arrière' : 'Flashback'}</small>
        {:else if scene.tier}<small
            >{fr ? 'Niveau' : 'Tier'}
            {scene.tier}{#if scene.room}
              · {fr ? 'Pièce' : 'Room'} {scene.room}{/if}</small
          >{/if}
        <p>{scene.text}</p>
        <div class="links">
          {#each scene.people as person (person.id)}<a href={$link('/characters/' + person.id)}
              >{person.name}</a
            >{/each}
        </div>
      </li>
    {/each}
  </ol>
  {#each groups as group (group.label)}
    {#if group.people.length}
      <h2>{group.label}</h2>
      <div class="links">
        {#each group.people as person (person.id)}
          <a href={$link('/characters/' + person.id)}>{person.name}</a>
        {/each}
      </div>
    {/if}
  {/each}
  {#if data.abilities.length}
    <h2>{fr ? 'Pouvoirs de Nen associés' : 'Related Nen abilities'}</h2>
    <div class="links">
      {#each data.abilities as ability (ability.id)}<a href={$link('/abilities/' + ability.id)}
          >{ability.name}</a
        >{/each}
    </div>
  {/if}
  {#if data.events.length}
    <h2>{fr ? 'Fiches des événements' : 'Event dossiers'}</h2>
    {#each data.events as event (event.id)}<p>
        <a href={$link('/events/' + event.id)}>{event.title}</a>
        {#if event.aboard}
          · <a href={$link('/ship?eventId=' + event.id)}>{fr ? 'Carte' : 'Map'}</a>
          ·
          <a href={$link('/simulations?eventId=' + event.id)}
            >{fr ? 'Simuler une variante' : 'Simulate an alternative'}</a
          >
        {/if}
      </p>{/each}
  {/if}
  {#if data.questions.length}
    <h2>{fr ? 'Questions sur ce chapitre' : 'Questions about this chapter'}</h2>
    {#each data.questions as item (item.href)}<p>
        <a href={$link(item.href)}>{item.question}</a>
      </p>{/each}
  {/if}
  <SocialPicks items={data.social} />
  <RelatedTheories items={data.relatedTheories} />

  <footer>
    <p>
      {fr ? 'Source du récit' : 'Story source'} · Yoshihiro Togashi, <cite>Hunter × Hunter</cite>, {chapter}
      ·
      <a href="https://www.viz.com/shonenjump/chapters/hunter-x-hunter"
        >{fr ? 'Catalogue VIZ' : 'VIZ catalogue'}</a
      >
    </p>
    <nav>
      {#if data.previous}<a href={$link('/chapters/' + data.previous)}
          >← {fr ? 'Chapitre' : 'Chapter'} {data.previous}</a
        >{/if}
      <a href={$link('/chapters')}>{guide}</a>
      {#if data.next}<a href={$link('/chapters/' + data.next)}
          >{fr ? 'Chapitre' : 'Chapter'} {data.next} →</a
        >{/if}
    </nav>
  </footer>
</article>

<style>
  ol {
    padding-left: 1.65rem;
  }
  li:target {
    background: color-mix(in srgb, var(--accent-gold-bright) 10%, transparent);
  }
  .permalink {
    font-size: 0.86rem;
    margin-inline-end: 1rem;
  }
  li {
    scroll-margin-top: 6rem;
    padding: 1rem 0 1rem 0.5rem;
  }
  li p {
    margin: 0.2rem 0 0.45rem;
    font-size: 1.1rem;
  }
  li::marker {
    color: var(--accent-gold-bright);
    font-variant-numeric: tabular-nums;
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1rem;
    font-size: 0.95rem;
  }
  footer {
    margin-top: 3rem;
    padding-top: 1rem;
  }
</style>
