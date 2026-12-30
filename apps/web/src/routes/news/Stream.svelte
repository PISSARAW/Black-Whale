<script lang="ts">
  import { tick } from 'svelte'
  import Icon from '$lib/components/editorial/Icon.svelte'
  import { sections } from './editions'
  import type { Reader } from './reader.svelte'
  import NewsCard from './NewsCard.svelte'
  import { names, pictos } from './journal'

  let { reader }: { reader: Reader } = $props()
  const fr = $derived(reader.fr)
  const copy = $derived(names[reader.lang])
  const view = $derived(reader.view)
  const following = $derived(view.mode === 'following')
  const title = $derived(
    view.query.trim()
      ? fr
        ? 'Résultats'
        : 'Results'
      : view.mode === 'home'
        ? fr
          ? 'Dernières infos'
          : 'Latest news'
        : copy[view.mode],
  )
  const filters = ['all', ...sections] as const
  const suggestions = $derived(following && !reader.hasFollows)
  let stream: HTMLElement
  async function filter(next: Partial<typeof view>) {
    Object.assign(view, next)
    await tick()
    if (!stream.isConnected) return
    const top = stream.getBoundingClientRect().top
    if (top < 80 || top > window.innerHeight / 2) {
      window.scrollTo({ top: reader.featured ? top + window.scrollY - 80 : 0, behavior: 'instant' })
    }
  }
</script>

<section bind:this={stream} class="hn-stream" aria-labelledby="hn-section-title">
  <div class="df-filters">
    <h2 id="hn-section-title">
      {title}{#if !reader.featured}<small>{reader.items.length}</small>{/if}
    </h2>
    <div class="df-chips" role="group" aria-label={fr ? 'Filtrer par rubrique' : 'Filter by topic'}>
      {#each filters as id (id)}
        <button
          aria-pressed={view.filter === id}
          disabled={!reader.ready}
          onclick={() => filter({ filter: id })}
        >
          {#if id !== 'all'}<Icon name={pictos[id]} size={16} />{/if}{copy[id]}
        </button>
      {/each}
    </div>
    <button
      class="hn-unread"
      aria-pressed={view.unread}
      disabled={!reader.ready}
      onclick={() => filter({ unread: !view.unread })}
    >
      <span
        >{#if view.unread}<Icon name="check" size={14} />{/if}</span
      >{fr ? 'Non lues' : 'Unread'}
    </button>
  </div>
  {#if following && !suggestions}
    <div class="hn-follows">
      {#each reader.library.topics as section (section)}
        <button
          onclick={() => reader.followTopic(section)}
          aria-label={(fr ? 'Ne plus suivre ' : 'Unfollow ') + copy[section]}
          >{copy[section]}<Icon name="close" size={15} /></button
        >
      {/each}
      {#each reader.library.sources as source (source)}
        <button
          onclick={() => reader.followSource(source)}
          aria-label={(fr ? 'Ne plus suivre ' : 'Unfollow ') + source}
          >{source}<Icon name="close" size={15} /></button
        >
      {/each}
    </div>
  {/if}
  <span class="sr-only" role="status">{reader.items.length} {fr ? 'brèves' : 'stories'}</span>
  {#if reader.items.length}
    {#if reader.featured}
      <div class="hn-deck">
        {#each reader.items.slice(0, 3) as item (item.slug)}
          <NewsCard {reader} {item} />
        {/each}
      </div>
      <h2 class="hn-older">{fr ? 'Dans les archives' : 'From the archives'}</h2>
    {/if}
    <div class="hn-archive">
      {#each reader.items.slice(reader.featured ? 3 : 0) as item (item.slug)}
        <NewsCard {reader} {item} small />
      {/each}
    </div>
  {:else}
    <div class="df-empty">
      {#if suggestions}
        <Icon name="plus" size={28} />
        <h3>
          {fr ? 'Quelles rubriques veux-tu suivre ?' : 'Which topics would you like to follow?'}
        </h3>
        <div class="hn-follows">
          {#each sections as section (section)}
            <button
              onclick={() => {
                reader.switchTo('following')
                reader.followTopic(section)
              }}><Icon name="plus" size={15} />{copy[section]}</button
            >
          {/each}
        </div>
      {:else if reader.narrowed}
        <Icon name="search" size={28} />
        <h3>{fr ? 'Aucune brève dans cette sélection' : 'No matching stories'}</h3>
        <button class="df-text-link" onclick={() => reader.switchTo(view.mode)}
          >{fr ? 'Effacer les filtres' : 'Clear filters'}</button
        >
      {:else}
        <Icon name="bookmark" size={28} />
        <h3>{fr ? 'Aucun favori pour le moment' : 'No favorites yet'}</h3>
        <p>
          {fr
            ? 'Utilise le marque-page sur une brève pour la retrouver ici.'
            : 'Use the bookmark button on a story to save it here.'}
        </p>
        <button class="df-text-link" onclick={() => reader.switchTo('home')}
          >{fr ? 'Retour à la une' : 'Back to top stories'}</button
        >
      {/if}
    </div>
  {/if}
</section>
