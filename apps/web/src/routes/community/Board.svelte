<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import { invalidateAll } from '$app/navigation'
  import { locale, link } from '$lib/i18n'
  import type { PageData } from './$types'
  import type { Write, Post } from './types'
  import { rooms, place, isRoom, type Room } from './rooms'
  import Icon from './Icon.svelte'
  let { data, write, events, room }: { data: PageData; write: Write; events: boolean; room: Room } =
    $props()
  const fr = $derived($locale === 'fr')
  let subject = $state<Room | 'all'>(untrack(() => (room === 'forum' || events ? 'all' : room)))
  let body = $state('')
  let time = $state('')
  let replying = $state<Post | null>(null)
  let draft = $state<HTMLTextAreaElement>()
  let confirm = $state('')
  let now = $state(Date.now())
  const author = $derived(data.alias)
  const target = $derived(subject === 'all' ? 'forum' : subject)
  const rows = $derived(data.posts.filter((p) => subject === 'all' || p.room === subject))
  const list = $derived(
    events
      ? rows
          .filter((p) => p.startsAt && p.startsAt.getTime() > now)
          .sort((a, b) => a.startsAt!.getTime() - b.startsAt!.getTime())
      : rows,
  )
  onMount(() => {
    const timer = setInterval(() => {
      now = Date.now()
      if (!document.hidden) void invalidateAll()
    }, 45000)
    return () => clearInterval(timer)
  })
  function date(d: Date) {
    return new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(d)
  }
  async function publish() {
    const startsAt = events && !replying && time ? new Date(time).toISOString() : ''
    if (
      await write('publish', {
        room: replying?.room ?? target,
        chapter: String(data.chapter),
        body,
        startsAt,
        parent: replying?.id ?? '',
      })
    ) {
      body = ''
      time = ''
      replying = null
    }
  }
  function reply(post: Post) {
    replying = post
    draft?.focus()
    draft?.scrollIntoView({ block: 'center' })
  }
  async function moderate(id: string, mine: boolean) {
    if (confirm !== id) {
      confirm = id
      return
    }
    await write(mine ? 'remove' : 'report', { post: id })
    confirm = ''
  }
</script>

<div class="filters">
  <select
    aria-label={fr ? 'Salon' : 'Room'}
    bind:value={subject}
    onchange={() => {
      replying = null
      confirm = ''
    }}
  >
    <option value="all">{fr ? 'Tous les salons' : 'All rooms'}</option>
    {#each rooms as r (r.id)}<option value={r.id}
        >{r.id === 'home' ? (fr ? 'Grand salon' : 'Grand lounge') : r[$locale]}</option
      >{/each}
  </select>
  <button aria-label={fr ? 'Actualiser' : 'Refresh'} onclick={() => invalidateAll()}
    ><Icon name="reset" /></button
  >
</div>

{#if data.discussionOffline}
  <p role="alert">
    {fr ? 'Discussions momentanément indisponibles.' : 'Discussions temporarily unavailable.'}
  </p>
{:else if author}
  <form
    onsubmit={(e) => {
      e.preventDefault()
      void publish()
    }}
  >
    <strong
      >{author} · {replying
        ? (fr ? 'Répondre à ' : 'Reply to ') + replying.author
        : place(target)[$locale]}</strong
    >
    {#if replying}<button type="button" class="cancel" onclick={() => (replying = null)}
        >{fr ? 'Annuler' : 'Cancel'}</button
      >{/if}
    <textarea
      bind:this={draft}
      bind:value={body}
      rows="3"
      maxlength="1000"
      required
      aria-label="Message"
      placeholder={events && !replying
        ? fr
          ? 'Sujet et lieu du rendez-vous…'
          : 'Event topic and meeting point…'
        : fr
          ? 'Écris un message…'
          : 'Write a message…'}></textarea>
    {#if events && !replying}
      <label
        >{fr ? 'Date et heure locales' : 'Local date and time'}<input
          type="datetime-local"
          required
          bind:value={time}
        /></label
      >
    {/if}
    <div class="send">
      <small>{fr ? 'Public dès le chapitre' : 'Public from chapter'} {data.chapter}</small><button
        disabled={!body.trim()}>{fr ? 'Publier' : 'Post'}</button
      >
    </div>
  </form>
{:else}
  <a class="login" href={$link('/hunter')}
    ><Icon name="creators" />{fr
      ? 'Se connecter avec son profil Hunter pour participer'
      : 'Sign in with your Hunter profile to participate'}<Icon name="arrow" /></a
  >
{/if}

{#snippet message(item: Post['replies'][number])}
  <div class="line"><strong>{item.author}</strong><small>Ch. {item.chapter}</small></div>
  <p>{item.body}</p>
  <div class="actions">
    <button
      disabled={!author || item.mine}
      aria-pressed={item.liked}
      onclick={() => write('useful', { post: item.id, undo: item.liked ? '1' : '0' })}
      ><Icon name="like" size={14} />{fr ? 'Utile' : 'Useful'} · {item.likes}</button
    >
    {#if author}
      <button onclick={() => moderate(item.id, item.mine)}
        >{confirm === item.id
          ? fr
            ? 'Confirmer ?'
            : 'Confirm?'
          : item.mine
            ? fr
              ? 'Supprimer'
              : 'Delete'
            : fr
              ? 'Signaler et masquer'
              : 'Report and hide'}</button
      >
      {#if confirm === item.id}<button onclick={() => (confirm = '')}
          >{fr ? 'Annuler' : 'Cancel'}</button
        >{/if}
    {/if}
  </div>
{/snippet}
{#each list as post (post.id)}
  <article>
    <small>{isRoom(post.room) ? place(post.room)[$locale] : ''} · {date(post.createdAt)}</small>
    {#if post.startsAt}
      <div class="event"><Icon name="calendar" />{date(post.startsAt)}</div>
    {/if}
    {@render message(post)}
    {#each post.replies as child (child.id)}
      <div class="reply">{@render message(child)}</div>
    {/each}
    <div class="actions">
      {#if author}<button onclick={() => reply(post)}
          ><Icon name="forum" size={15} />{fr ? 'Répondre' : 'Reply'}</button
        >{/if}
      {#if post.startsAt && post.startsAt.getTime() > now}
        <button
          disabled={!author}
          aria-pressed={post.going}
          onclick={() => write('attend', { post: post.id, undo: post.going ? '1' : '0' })}
          >{post.going ? (fr ? 'Inscrit' : 'Going') : fr ? 'Participer' : 'Attend'} · {post.attendees}</button
        >
      {/if}
    </div>
  </article>
{:else}
  <p>
    {events
      ? fr
        ? 'Aucun rendez-vous prévu dans cette sélection.'
        : 'No upcoming events in this selection.'
      : fr
        ? 'Aucun message à ce stade de lecture.'
        : 'No posts at this reading level.'}
  </p>
  <a class="login" href={$link(events ? '/tour/modes?view=community' : '/theories' + data.suffix)}
    >{events
      ? fr
        ? 'Organiser une partie entre amis'
        : 'Set up a game with friends'
      : fr
        ? 'Explorer les théories des lecteurs'
        : 'Explore reader theories'}<Icon name="arrow" /></a
  >
{/each}

<style>
  .filters,
  .line,
  .send,
  .actions,
  .event,
  .login,
  button {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .filters,
  .line,
  .send {
    justify-content: space-between;
  }
  .filters {
    padding: 10px 0;
  }
  .filters button {
    padding: 9px;
  }
  input,
  textarea,
  select {
    background: white;
    border: 1px solid #18303b36;
    border-radius: 8px;
    padding: 10px;
    font-size: 14px;
    min-width: 0;
  }
  textarea,
  input {
    width: 100%;
    margin: 9px 0;
  }
  select {
    flex: 1;
  }
  article,
  form {
    padding: 18px 0;
    border-bottom: 1px solid var(--hair);
    font-size: 14px;
    overflow-wrap: anywhere;
  }
  p {
    white-space: pre-wrap;
    line-height: 1.55;
    font-size: 14px;
    color: #465458;
    margin: 9px 0;
    overflow-wrap: anywhere;
  }
  small {
    font-size: 11px;
    color: var(--muted);
  }
  .login,
  .event,
  .send button {
    border-radius: 8px;
    background: #dce8e4;
    color: var(--teal);
    font-size: 13px;
    font-weight: 600;
    padding: 12px 14px;
    line-height: 1.45;
    margin: 10px 0;
  }
  .event {
    background: #ede2c9;
    color: #745621;
  }
  .send button {
    background: var(--teal);
    color: white;
    margin: 0;
  }
  .cancel {
    float: right;
  }
  .line,
  .actions {
    margin-top: 8px;
  }
  .actions {
    gap: 14px;
    flex-wrap: wrap;
  }
  .actions button,
  .cancel {
    font-size: 12px;
    color: var(--teal);
    padding: 4px 0;
  }
  button[aria-pressed='true'] {
    font-weight: 700;
    text-decoration: underline;
  }
  .reply {
    padding-left: 12px;
    margin: 12px 0 0 5px;
    border-left: 2px solid #1b595a44;
  }
  @media (max-width: 950px) {
    input,
    textarea,
    select {
      font-size: 16px;
    }
  }
</style>
