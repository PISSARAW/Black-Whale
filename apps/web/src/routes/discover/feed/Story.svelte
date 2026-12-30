<script lang="ts">
  import { link } from '$lib/i18n'
  import { category, dateLabel, duration, reason } from './labels'
  import type { Article } from './feed'
  import type { Desk } from './desk.svelte'
  import Icon from '$lib/components/editorial/Icon.svelte'
  let {
    item,
    desk,
    place = 'stream',
  }: { item: Article; desk: Desk; place?: 'stream' | 'lead' | 'side' } = $props()
  const fr = $derived(desk.fr)
  const film = $derived(item.kind === 'film')
  const lead = $derived(place === 'lead')
  const date = $derived(dateLabel(item.date, fr))
  const hint = $derived(desk.mode === 'personal' && reason(item, fr))
  const favorite = $derived(fr ? 'Favori' : 'Favorite')
  const more = $derived(fr ? 'Plus d’options' : 'More options')
  const open = $derived(film ? (fr ? 'Regarder' : 'Watch') : fr ? 'Lire' : 'Read')
  const intro = $derived(lead ? item.text.match(/^.+?[.!?](?= |$)/u)?.[0] : undefined)
  const template = $derived(item.image?.endsWith('/silent-majority-theories.jpg'))
</script>

<article class={item.kind} data-place={place} data-poster={template || undefined}>
  <div class="df-art">
    <img
      src={item.image}
      alt=""
      loading={place === 'stream' ? 'lazy' : 'eager'}
      fetchpriority={lead ? 'high' : 'auto'}
    />
    {#if film && !lead}
      <span class="df-runtime"
        ><Icon name="play" size={11} filled />{item.seconds ? duration(item.seconds) : ''}</span
      >
    {/if}
  </div>
  <div class="df-story">
    <div class="df-meta">
      <span><Icon name={item.kind} size={16} />{category(item, fr)}</span>
      {#if date}<time datetime={item.date}>{date}</time>{/if}
    </div>
    <h3><a href={$link(item.path)}>{item.title}</a></h3>
    {#if place !== 'side'}<p>
        {#if intro}{intro}<span class="df-continuation">{item.text.slice(intro.length)}</span
          >{:else}{item.text}{/if}
      </p>{/if}
    {#if place !== 'lead' && (item.author || hint)}
      <div class="df-byline">
        {#if item.author && item.creator}
          <a href={$link('/theories/creators/' + item.creator)}>{item.author}</a>
        {/if}
        {#if hint}<span>{hint}</span>{/if}
      </div>
    {/if}
    <div class="df-actions">
      {#if lead}
        <a class="df-open" href={$link(item.path)} tabindex="-1" aria-hidden="true">
          <Icon name={film ? 'play' : 'chapter'} size={17} filled={film} />{open}
          {#if film && item.seconds}<span>{duration(item.seconds)}</span>{/if}
        </a>
      {/if}
      <button
        class="df-icon"
        title={favorite}
        aria-label={favorite + ' · ' + item.title}
        aria-pressed={item.favorite}
        disabled={!desk.ready}
        onclick={() => desk.bookmark(item)}><Icon name="bookmark" filled={item.favorite} /></button
      >
      {#if place === 'stream' && (desk.mode === 'saved' || desk.mode === 'bookmarks')}
        <button class="df-hide" disabled={!desk.ready} onclick={() => desk.hide(item.path)}
          ><Icon name="hide" size={17} />{fr ? 'Masquer' : 'Hide'}</button
        >
      {/if}
      <button
        class="df-icon"
        disabled={!desk.ready}
        title={more}
        aria-label={more + ' · ' + item.title}
        aria-haspopup="dialog"
        onclick={() => (desk.active = item.path)}><Icon name="more" /></button
      >
    </div>
  </div>
</article>
