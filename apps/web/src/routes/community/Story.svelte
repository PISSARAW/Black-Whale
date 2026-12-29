<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { favorites, toggleFavorite } from '../theories/favorites'
  import type { Theory, Write } from './types'
  import Icon from './Icon.svelte'
  let {
    item,
    write,
    suffix,
    offline,
  }: { item: Theory; write: Write; suffix: string; offline: boolean } = $props()
  const fr = $derived($locale === 'fr')
  const saved = $derived($favorites.includes(item.id))
  const label = $derived(
    saved
      ? fr
        ? 'Retirer des favoris'
        : 'Remove bookmark'
      : fr
        ? 'Ajouter aux favoris'
        : 'Bookmark',
  )
  const follow = $derived(
    item.following ? (fr ? 'Ne plus suivre' : 'Unfollow') : fr ? 'Suivre' : 'Follow',
  )
  const total = $derived(item.yes + item.no)
  function vote(value: boolean) {
    return write(value === item.choice ? 'clear' : value ? 'yes' : 'no', { target: item.edition })
  }
</script>

<article class="story">
  <header>
    <a class="by" href={$link('/theories/creators/' + item.creator + suffix)}>
      <b class="avatar">{item.author.slice(0, 2).toUpperCase()}</b>
      <span><strong>{item.author}</strong><small>{item.platform} · Ch. {item.chapter}</small></span>
    </a>
    <button
      class="bookmark"
      title={label}
      aria-label={label}
      aria-pressed={saved}
      onclick={() => toggleFavorite(item.id)}><Icon name="save" fill={saved} /></button
    >
  </header>
  <a class="story-body" href={$link(item.path)}>
    <h3>{item.title}</h3>
    <p>{item.summary}</p>
  </a>
  {#if item.discussion.length}
    <details>
      <summary>{item.discussion.length} {fr ? 'réactions sur X' : 'reactions on X'}</summary>
      {#each item.discussion as reaction (reaction.author)}<p>
          <b>{reaction.author}</b>
          {reaction.body}
        </p>{/each}
    </details>
  {/if}
  <div class="poll">
    <small>{fr ? 'Cette théorie te convainc ?' : 'Convinced by this theory?'}</small>
    <div>
      {#each [true, false] as yes (yes)}
        <button disabled={offline} aria-pressed={item.choice === yes} onclick={() => vote(yes)}>
          {#if item.choice === yes}<Icon name="check" size={14} />{/if}
          {yes ? (fr ? 'Oui' : 'Yes') : fr ? 'Non' : 'No'}
          {#if total}<strong>{Math.round(((yes ? item.yes : item.no) / total) * 100)} %</strong
            >{/if}
        </button>
      {/each}
    </div>
  </div>
  <footer>
    <small>{total} vote{total === 1 ? '' : 's'}</small>
    <button
      disabled={offline}
      aria-pressed={item.following}
      onclick={() => write('theory', { target: item.edition, undo: item.following ? '1' : '0' })}
      ><Icon name={item.following ? 'check' : 'plus'} size={15} />{follow}</button
    >
    <a href={$link(item.path)}
      >{fr ? 'Lire la théorie' : 'Read theory'}<Icon name="arrow" size={15} /></a
    >
  </footer>
</article>

<style>
  .story {
    padding: 18px 0;
    border-bottom: 1px solid var(--hair);
  }
  header,
  .by,
  .poll div,
  .poll button,
  footer,
  footer button,
  footer a {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .by {
    min-width: 0;
    gap: 10px;
  }
  .by span {
    min-width: 0;
  }
  .by strong {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 14px;
    font-weight: 650;
  }
  small {
    color: var(--muted);
    font-size: 12px;
    display: block;
  }
  .bookmark {
    margin-left: auto;
    display: grid;
    place-items: center;
    flex: none;
    width: 34px;
    height: 34px;
  }
  .bookmark[aria-pressed='true'] {
    color: var(--teal);
  }
  h3 {
    margin: 13px 0 7px;
    font:
      500 22px/1.17 Georgia,
      serif;
    letter-spacing: -0.4px;
  }
  a:hover h3,
  .by:hover strong {
    text-decoration: underline;
  }
  p {
    font-size: 14px;
    color: #4b575b;
    line-height: 1.55;
  }
  .story-body p {
    display: -webkit-box;
    line-clamp: 3;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .poll {
    margin-top: 14px;
  }
  .poll small {
    margin-bottom: 7px;
  }
  .poll button {
    border: 1px solid #91b6b0;
    background: #e7f2ef;
    color: #186256;
    font-size: 13px;
    flex: 1;
    justify-content: center;
    height: 36px;
    border-radius: 8px;
  }
  .poll button[aria-pressed='true'],
  .poll button:hover {
    background: #1b6459;
    color: white;
  }
  footer {
    margin-top: 13px;
    font-size: 12px;
    font-weight: 600;
    gap: 15px;
  }
  footer small {
    margin-right: auto;
    font-weight: 400;
  }
  footer a,
  footer button,
  details {
    color: var(--teal);
    gap: 5px;
  }
  details {
    margin-top: 12px;
    font-size: 13px;
  }
  details p {
    margin: 9px 0;
    font-size: 13px;
  }
  summary {
    cursor: pointer;
  }
</style>
