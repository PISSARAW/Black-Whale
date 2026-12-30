<script lang="ts">
  import { tick } from 'svelte'
  import { link } from '$lib/i18n'
  import { readingCopy } from '$lib/reading/copy'
  import { groups, nameOf } from './types'
  import type { Inquiry } from './inquiry.svelte'
  import Icon from '../desk/Icon.svelte'
  import Scene from './Scene.svelte'
  import Face from './Face.svelte'
  import Rail from './Rail.svelte'
  let { book, choose }: { book: Inquiry; choose: (id: string) => void } = $props()
  const fr = $derived(book.fr)
  const person = $derived(book.person)
  const fact = $derived(book.current)
  const count = $derived(book.history.length)
  let timeline: HTMLDivElement | undefined = $state()
  $effect(() => {
    const current = fact
    const list = timeline
    if (!current || !list) return
    void tick().then(() => {
      const item = list.querySelector<HTMLElement>('.kw-item')
      if (!item || list.scrollHeight <= list.clientHeight) return
      const y = item.offsetTop
      if (y < list.scrollTop || y + item.offsetHeight > list.scrollTop + list.clientHeight)
        list.scrollTop = Math.max(0, y - 10)
    })
  })
</script>

{#if person && fact}
  <div class="kw-workspace">
    <div class="kw-feature">
      <div class="kw-identity">
        <Face {person} />
        <div>
          <h1 class:long={nameOf(person).length > 15}>
            {#if !person.collective}<a href={$link('/characters/' + person.id)}
                >{nameOf(person)}<Icon name="out" size={16} /></a
              >
            {:else}{nameOf(person)}{/if}
          </h1>
          <p>{person.id === 'reader' ? fact.storyLabel : groups[person.group][book.lang]}</p>
        </div>
      </div>
      <div class="kw-browse">
        <button onclick={() => (book.drawer = 'archive')}
          >{count}
          {fr ? 'fait' : 'fact'}{count > 1 ? 's' : ''}<Icon name="down" size={14} /></button
        >
        {#if count > 1}
          <button aria-label={fr ? 'Fait précédent' : 'Previous fact'} onclick={() => book.turn(-1)}
            ><Icon name="back" /></button
          >
          <span>{book.history.indexOf(fact) + 1} / {count}</span>
          <button aria-label={fr ? 'Fait suivant' : 'Next fact'} onclick={() => book.turn(1)}
            ><Icon name="right" /></button
          >
        {/if}
      </div>
      <div class="kw-events" bind:this={timeline}>
        {#each book.history as entry (entry.id)}
          {#if entry === fact}
            <article class="kw-item" aria-live="polite" data-entry={entry.eventId}>
              <div class="kw-byline">
                <a href={$link(fact.source.href)}>Ch. {fact.chapter}</a>
                <span
                  >{readingCopy[fr ? 'fr' : 'en'].states[fact.state]}{fact.informant
                    ? ' · ' + nameOf(fact.informant)
                    : ''}</span
                >
              </div>
              <h2>{fact.label}</h2>
              <p>{fact.fact}</p>
              <div class="kw-actions">
                <button onclick={() => book.inspect(fact, 'source')}
                  ><Icon name="book" size={16} />{fr ? 'Voir la source' : 'View source'}</button
                >
                <button onclick={() => book.inspect(fact)}
                  ><Icon name="people" size={16} />{fr ? 'Qui le sait ?' : 'Who knows?'}</button
                >
              </div>
            </article>
          {:else}
            <button
              class="kw-other"
              data-entry={entry.eventId}
              onclick={() => (book.key = entry.id)}
            >
              <span>Ch. {entry.chapter}</span>{entry.label}
            </button>
          {/if}
        {/each}
      </div>
    </div>
    <Scene {book} />
    <Rail {book} {choose} />
  </div>
{:else}
  <div class="kw-missing">
    <h1>{fr ? 'Qui sait quoi ?' : 'Who knows what?'}</h1>
    <p>
      {book.unavailable
        ? fr
          ? 'Ce point de vue est indisponible au chapitre choisi.'
          : 'This viewpoint is unavailable at the selected chapter.'
        : fr
          ? 'Aucun fait documenté dans cette sélection.'
          : 'No documented facts in this selection.'}
    </p>
    {#if book.unavailable}<button onclick={() => choose('')}
        >{fr ? 'Voir les points de vue disponibles' : 'Show available viewpoints'}</button
      >
    {:else if book.records.length}<button onclick={() => book.reset()}
        >{fr ? 'Effacer les filtres' : 'Clear filters'}</button
      >{/if}
  </div>
{/if}
