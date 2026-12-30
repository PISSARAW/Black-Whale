<script lang="ts">
  import { goto } from '$app/navigation'
  import type { Snippet } from 'svelte'
  import Portrait from '../../characters/Portrait.svelte'
  import Action from '../../questions/Icon.svelte'
  import Icon from '../../archive-coverage/Icon.svelte'
  import AppIcon from '$lib/search/AppIcon.svelte'
  import Reader from '../Reader.svelte'
  import Illustration from '../Illustration.svelte'
  import Meta from '../Meta.svelte'
  import References from './References.svelte'
  import { canSearch } from '../search'
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { articleSchema, breadcrumbSchema, publisherSchema } from '$lib/seo/schema'
  import type { PageData } from './$types'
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
  const list = $derived($link('/chapters'))
  function keydown(event: KeyboardEvent) {
    if (canSearch(event)) {
      event.preventDefault()
      void goto(list + '#cp-q')
      return
    }
    if (event.key !== 'Escape' || event.defaultPrevented || event.repeat) return
    if (
      document.querySelector('dialog:modal, .app-header details[open], .app-header :popover-open')
    )
      return
    if (event.target instanceof Element && event.target.closest('input, textarea, select')) return
    void goto(list)
  }
</script>

<svelte:window onkeydown={keydown} />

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

{#snippet people(items: PageData['credits']['appears'])}
  <div class="cp-links">
    {#each items as person (person.id)}
      <a class="cp-personlink" href={$link('/characters/' + person.id)}>
        <Portrait id={person.id} name={person.name} /><span>{person.name}</span>
      </a>
    {/each}
  </div>
{/snippet}

{#snippet section(label: string, count: number, content: Snippet)}
  {#if count}
    <details class="cp-subgroup">
      <summary><span>{label} ({count})</span><Icon name="down" /></summary>
      {@render content()}
    </details>
  {/if}
{/snippet}

<Reader>
  <div class="cp-reading">
    <div class="cp-horizon" aria-hidden="true"></div>
    <article id="cp-detail" class="cp-wrap">
      <nav class="cp-breadcrumb" aria-label={guide}>
        <a href={list}><Action name="back" />{fr ? 'Tous les chapitres' : 'All chapters'}</a>
        {#if data.scenes.some((scene) => !scene.flashback)}
          <a href={$link('/timeline#chapter-' + data.number)}>
            <span class="cp-logo"><AppIcon href="/timeline" /></span>{fr
              ? 'Chronologie'
              : 'Timeline'}
          </a>
        {/if}
      </nav>
      <header class="cp-article">
        <Illustration number={data.number} />
        <div>
          <Meta number={data.number} count={data.scenes.length} />
          <h1><span class="sr-only">{chapter} · </span>{data.title}</h1>
          <p>{data.summary}</p>
        </div>
      </header>
      <References reference={{ title, path, chapters: [data.number] }} />
      <h2>{fr ? 'Scènes dans l’ordre du chapitre' : 'Scenes in chapter order'}</h2>
      <p class="cp-note">
        {fr
          ? 'Les liens indiquent les personnages associés à chaque scène. Une mention ne prouve pas leur présence au même endroit.'
          : 'Links identify characters associated with each scene. A reference does not establish that they were in the same place.'}
      </p>
      <ol class="cp-scenes">
        {#each data.scenes as scene, i (i)}
          <li id={'scene-' + (i + 1)}>
            <div>
              <a class="cp-jump" href={'#scene-' + (i + 1)}
                >{fr ? 'Scène' : 'Scene'} {i + 1}<Icon name="up-right" /></a
              >
              {#if scene.flashback}
                <small class="cp-location">{fr ? 'Retour en arrière' : 'Flashback'}</small>
              {:else if scene.tier || scene.room}
                <small class="cp-location">
                  {#if scene.tier}{fr ? 'Niveau' : 'Tier'}
                    {scene.tier}{/if}{#if scene.room}{scene.tier ? ' · ' : ''}{fr
                      ? 'Pièce'
                      : 'Room'}
                    {scene.room}{/if}
                </small>
              {/if}
            </div>
            <div>
              <p>{scene.text}</p>
              {#if scene.people.length}{@render people(scene.people)}{/if}
            </div>
          </li>
        {/each}
      </ol>
      {#each groups as group (group.label)}
        {#snippet cast()}{@render people(group.people)}{/snippet}
        {@render section(group.label, group.people.length, cast)}
      {/each}
      {#snippet powers()}
        <div class="cp-links">
          {#each data.abilities as ability (ability.id)}
            <a href={$link('/abilities/' + ability.id)}>
              <span class="cp-logo"><AppIcon href="/abilities" /></span>{ability.name}
            </a>
          {/each}
        </div>
      {/snippet}
      {@render section(
        fr ? 'Pouvoirs de Nen associés' : 'Related Nen abilities',
        data.abilities.length,
        powers,
      )}
      {#snippet events()}
        {#each data.events as event (event.id)}
          <div class="cp-line">
            <a href={$link('/events/' + event.id)}>{event.title}</a>
            {#if event.aboard}
              <a href={$link('/ship?eventId=' + event.id)}
                ><Icon name="map" />{fr ? 'Carte' : 'Map'}</a
              >
              <a href={$link('/simulations?eventId=' + event.id)}
                ><Icon name="way" />{fr ? 'Simuler une variante' : 'Simulate an alternative'}</a
              >
            {/if}
          </div>
        {/each}
      {/snippet}
      {@render section(fr ? 'Fiches des événements' : 'Event dossiers', data.events.length, events)}
      {#snippet questions()}
        {#each data.questions as item (item.href)}
          <div class="cp-line"><a href={$link(item.href)}>{item.question}</a></div>
        {/each}
      {/snippet}
      {@render section(
        fr ? 'Questions sur ce chapitre' : 'Questions about this chapter',
        data.questions.length,
        questions,
      )}
      {#snippet videos()}
        {#each data.social as item (item.href)}
          <div class="cp-line">
            <a href={$link(item.href)} rel="noopener noreferrer">
              <Icon name="up-right" />{item.network} · {item[$locale]}
            </a>
          </div>
        {/each}
      {/snippet}
      {@render section(fr ? 'Sur les réseaux' : 'On social media', data.social.length, videos)}
      {#snippet theories()}
        <p id="related-theories" class="cp-note">
          {fr
            ? 'Ces interprétations de fans peuvent se contredire. Chaque fiche présente ses sources et les indices du manga.'
            : 'These fan interpretations may disagree. Each entry includes its sources and evidence from the manga.'}
        </p>
        {#each data.relatedTheories as item (item.path)}
          <div class="cp-line">
            <a href={$link(item.path)}>{item.title[$locale]}</a><small
              ><a href={$link(item.profile)}><bdi>{item.author}</bdi></a></small
            >
          </div>
        {/each}
      {/snippet}
      {@render section(
        fr ? 'Théories de fans associées' : 'Related fan theories',
        data.relatedTheories.length,
        theories,
      )}
      <footer>
        <p class="cp-source">
          {fr ? 'Source du récit' : 'Story source'} · Yoshihiro Togashi,
          <cite>Hunter × Hunter</cite>, {chapter} ·
          <a href="https://www.viz.com/shonenjump/chapters/hunter-x-hunter"
            >{fr ? 'Catalogue VIZ' : 'VIZ catalogue'}</a
          >
        </p>
        <nav class="cp-pair" aria-label={fr ? 'Navigation entre chapitres' : 'Chapter navigation'}>
          {#if data.previous}
            <a href={$link('/chapters/' + data.previous)} rel="prev"
              ><Action name="back" />{fr ? 'Chapitre' : 'Chapter'} {data.previous}</a
            >
          {/if}
          <a class="cp-index-link" href={list}>{guide}</a>
          {#if data.next}
            <a class="cp-next" href={$link('/chapters/' + data.next)} rel="next"
              >{fr ? 'Chapitre' : 'Chapter'} {data.next}<Action name="arrow" /></a
            >
          {/if}
        </nav>
      </footer>
    </article>
  </div>
</Reader>
