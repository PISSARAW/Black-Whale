<script lang="ts">
  import { tick } from 'svelte'
  import { goto } from '$app/navigation'
  import { challenge } from './challenge'
  import { locale, link } from '$lib/i18n'
  import { club } from '$lib/games/client.svelte'
  import { send } from '$lib/games/api'
  import type { Dashboard, Post, Thread } from '$lib/games/platform'
  let { data, initial }: { data: Dashboard; initial: string } = $props()
  const model = club()
  const fr = $derived($locale === 'fr')
  const friends = $derived(data.friends.filter((f) => f.state === 'friend'))
  const channels = $derived([
    ...friends.map((f) => ({ key: f.code, label: f.alias, unread: f.unread })),
    ...data.rooms.map((r) => ({ key: r.id, label: '# ' + r.name, unread: 0 })),
  ])
  let selected = $state('')
  let posts = $state<Post[]>([])
  let message = $state('')
  let members = $state<string[]>([])
  let name = $state('')
  let log = $state<HTMLElement>()
  let create = $state(false)
  let version = 0
  const current = $derived(channels.find((c) => c.key === (selected || initial)) ?? channels[0])
  const room = $derived(data.rooms.find((r) => r.id === current?.key))
  const channel = $derived(current?.key)
  const owner = $derived(room?.owner === data.me.code)
  function thread(key: string): Thread {
    return key.length === 12 ? { peer: key } : { room: key }
  }
  async function update(key: string, next: Post[]) {
    if (channel !== key) return
    const bottom = !log || log.scrollHeight - log.scrollTop - log.clientHeight < 45
    posts = next
    await tick()
    if (log && bottom) log.scrollTop = log.scrollHeight
  }
  async function refresh(key: string) {
    const request = ++version
    if (!model.user || document.hidden) return
    try {
      const next = await send<Post[]>(model.user.id, { action: 'thread', ...thread(key) })
      if (request === version) await update(key, next)
    } catch (e) {
      if (request === version) model.fail(e)
    }
  }
  $effect(() => {
    const key = channel
    posts = []
    message = ''
    if (!key) return
    const load = () => void refresh(key)
    queueMicrotask(load)
    window.addEventListener('bw:inbox', load)
    const timer = setInterval(load, 12000)
    return () => {
      clearInterval(timer)
      window.removeEventListener('bw:inbox', load)
      version++
    }
  })
  async function submit(event: SubmitEvent) {
    event.preventDefault()
    const key = channel
    if (!key || !message.trim()) return
    const next = await model.run<Post[]>({ action: 'post', ...thread(key), body: message })
    if (!next || key !== channel) return
    version++
    message = ''
    await update(key, next)
    if (log) log.scrollTop = log.scrollHeight
  }
  async function group(event: SubmitEvent) {
    event.preventDefault()
    const result = await model.run<{ id: string }>({ action: 'makeRoom', members, name })
    if (!result) return
    selected = result.id
    name = ''
    members = []
    create = false
  }
  async function claim(item: string) {
    if (!room) return
    const result = await model.run<{ href: string }>({ action: 'claim', room: room.id, item })
    if (result?.href) await goto($link(result.href))
    else if (channel) await refresh(channel)
  }
  async function leave() {
    if (!room) return
    const warning = owner
      ? fr
        ? 'Supprimer ce groupe et ses messages pour tous ?'
        : 'Delete this group and its messages for everyone?'
      : fr
        ? 'Quitter ce groupe ?'
        : 'Leave this group?'
    if (confirm(warning)) await model.run({ action: 'leave', room: room.id })
  }
  async function report(item: string) {
    if (!confirm(fr ? 'Signaler et masquer ce message ?' : 'Report and hide this message?')) return
    if ((await model.run({ action: 'report', kind: 'post', item })) && channel)
      await refresh(channel)
  }
</script>

<div class="line">
  <h2>Messages</h2>
  {#if friends.length}<button class="text-action" onclick={() => (create = !create)}
      >{create ? (fr ? 'Annuler' : 'Cancel') : fr ? 'Nouveau groupe' : 'New group'}</button
    >{/if}
</div>
{#if create}
  <form class="group" onsubmit={group}>
    <input
      aria-label={fr ? 'Nom du groupe' : 'Group name'}
      placeholder={fr ? 'Nom du groupe' : 'Group name'}
      maxlength="48"
      required
      bind:value={name}
    />
    {#each friends as f (f.code)}
      <label><input type="checkbox" value={f.code} bind:group={members} />{f.alias}</label>
    {/each}
    <button class="action" disabled={model.busy || members.length < 1 || members.length > 7}
      >{fr ? 'Créer le groupe' : 'Create group'} · {members.length}/7</button
    >
  </form>
{/if}
{#if current}
  <div class="inbox">
    <nav aria-label={fr ? 'Discussions' : 'Conversations'}>
      {#each channels as c (c.key)}
        <button class:chosen={channel === c.key} onclick={() => (selected = c.key)}
          >{c.label} {c.unread || ''}</button
        >
      {/each}
    </nav>
    <div class="conversation">
      <div class="line">
        <strong>{current.label}</strong>
        {#if room}
          <small>{room.members.length} {fr ? 'membres' : 'members'}</small>
          <button class="quiet" onclick={leave}
            >{owner
              ? fr
                ? 'Supprimer le groupe'
                : 'Delete group'
              : fr
                ? 'Quitter'
                : 'Leave'}</button
          >
        {/if}
      </div>
      {#if room}
        <div class="line offers">
          <small>{fr ? 'Ouvrir une place pendant 5 min' : 'Offer a seat for 5 min'}</small>
          {#each ['arena', 'clash'] as game (game)}
            <button
              class="text-action"
              disabled={model.busy}
              onclick={() => room && challenge(model, { room: room.id }, game)}
              >{game === 'arena' ? (fr ? 'Arène' : 'Arena') : 'Clash'}</button
            >
          {/each}
        </div>
      {/if}
      <div class="log" role="log" bind:this={log}>
        {#each posts as post (post.id)}
          <article>
            <strong class:mine={post.author === data.me.code}>{post.alias}</strong>
            <small
              >{new Date(post.sent).toLocaleString($locale, {
                dateStyle: 'short',
                timeStyle: 'short',
              })}</small
            >
            {#if post.author !== data.me.code}<button class="quiet" onclick={() => report(post.id)}
                >{fr ? 'Signaler' : 'Report'}</button
              >{/if}
            {#if post.invite}
              <p>
                {post.invite === 'arena' ? (fr ? 'Arène' : 'Arena') : 'Clash'} · {fr
                  ? 'Duel ouvert'
                  : 'Open duel'}
              </p>
              {#if post.author !== data.me.code}
                <button class="action primary" disabled={model.busy} onclick={() => claim(post.id)}
                  >{fr ? 'Prendre la place' : 'Join duel'}</button
                >
              {/if}
            {:else}<p>{post.body}</p>{/if}
          </article>
        {:else}<p class="note">
            {fr ? 'Aucun message pour le moment.' : 'No messages yet.'}
          </p>{/each}
      </div>
      <form onsubmit={submit} class="line">
        <input
          required
          maxlength="500"
          aria-label="Message"
          placeholder={fr ? 'Écrire un message' : 'Write a message'}
          bind:value={message}
          autocomplete="off"
        />
        <button class="action primary" disabled={!message.trim() || model.busy}
          >{fr ? 'Envoyer' : 'Send'}</button
        >
      </form>
    </div>
  </div>
{:else}
  <p class="empty">
    {fr
      ? 'Ajoute un ami pour ouvrir une conversation ou constituer un groupe.'
      : 'Add a friend to start a conversation or create a group.'}
  </p>
{/if}

<style>
  .inbox {
    display: grid;
    grid-template-columns: minmax(135px, 23%) minmax(0, 1fr);
    margin-top: 1.2rem;
    background: var(--panel);
    border: 1px solid var(--stroke);
    border-radius: 8px;
    overflow: hidden;
  }
  nav {
    border-right: 1px solid var(--stroke);
    padding: 0.55rem;
  }
  nav button {
    display: block;
    width: 100%;
    text-align: left;
    color: var(--muted);
    padding: 0.8rem;
    border-radius: 4px;
    overflow-wrap: anywhere;
  }
  nav button:hover,
  .chosen {
    background: #242d38;
    color: white;
  }
  .conversation {
    padding: 0.35rem 1rem;
  }
  .log {
    height: clamp(210px, 40vh, 460px);
    overflow-y: auto;
    border-block: 1px solid var(--stroke);
    padding: 0.7rem 0;
  }
  article {
    padding: 0.6rem 0;
  }
  article strong {
    font-size: 0.87rem;
  }
  article p {
    margin-top: 0.3rem;
    overflow-wrap: anywhere;
  }
  article small,
  article button {
    margin-left: 0.5rem;
  }
  .group {
    padding: 1rem;
    background: var(--panel);
  }
  @media (max-width: 650px) {
    .inbox {
      grid-template-columns: 100%;
    }
    nav {
      display: flex;
      overflow-x: auto;
      border-bottom: 1px solid var(--stroke);
    }
    nav button {
      white-space: nowrap;
      width: auto;
    }
  }
</style>
