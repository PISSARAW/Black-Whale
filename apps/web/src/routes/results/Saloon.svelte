<script lang="ts">
  import { onMount, tick, untrack } from 'svelte'
  import { locale, link } from '$lib/i18n'
  import { page } from '$app/state'
  import Icon from '../community/Icon.svelte'
  import Stage from './Stage.svelte'
  import Voice from './Voice.svelte'
  import Search from './Search.svelte'
  import Message from './Message.svelte'
  import { welcome, type Thread, type Reply } from './dialogue'
  import { append, recover, store } from './journal'
  import type { PageData } from './$types'
  let { data, full, toggle }: { data: PageData; full: boolean; toggle: () => void } = $props()
  const fr = $derived($locale === 'fr')
  const greeting = $derived(welcome($locale, data.readingLimit))
  let tab = $state<string>(untrack(() => (data.query ? 'search' : 'chat')))
  let stage = $state<Stage>(),
    voice = $state<Voice>()
  let input = $state<HTMLInputElement>()
  const atBar = $derived(!stage || stage.view() === 'bar' || !stage.ready())

  let text = $state(''),
    waiting = $state(''),
    error = $state(''),
    id = $state('')
  let savedOnly = $state(false),
    localError = $state(false)
  let threads = $state.raw<Thread[]>([])
  let request: AbortController | undefined
  const active = $derived(threads.find((t) => t.id === id))
  const turns = $derived(active?.turns ?? [])
  const last = $derived(turns.at(-1)?.reply ?? greeting)
  const drink = $derived([...turns].reverse().find((t) => t.reply.drink)?.reply)
  $effect(() => {
    const url = page.url.search
    if (url && data.query) tab = 'search'
  })
  onMount(() => {
    threads = recover($locale, data.readingLimit)
    return () => request?.abort()
  })
  function persist(next: Thread[]) {
    threads = next
    localError = !store($locale, data.readingLimit, threads)
  }
  async function talk() {
    tab = 'chat'
    await tick()
    input?.focus({ preventScroll: true })
    stage?.say(2, 'welcome')
    voice?.read(last)
  }
  function open(thread = '') {
    request?.abort()
    voice?.cancel()
    id = thread
    waiting = ''
    error = ''
    text = ''
    stage?.change('bar')
    void talk()
  }
  function remove(thread: string) {
    if (thread === id) {
      request?.abort()
      voice?.cancel()
      id = ''
      waiting = ''
    }
    persist(threads.filter((t) => t.id !== thread))
  }
  function save(thread: string) {
    persist(threads.map((t) => (t.id === thread ? { ...t, saved: !t.saved } : t)))
  }
  function report(e: unknown, message: string) {
    waiting = ''
    text = message
    error =
      e instanceof Error && e.message === '429'
        ? fr
          ? 'Une minute de pause, puis réessaie.'
          : 'Please try again in a minute.'
        : fr
          ? 'La réponse n’est pas arrivée. Tu peux réessayer.'
          : 'The reply did not arrive. Please try again.'
  }
  function receive(message: string, reply: Reply) {
    if (!id) id = crypto.randomUUID?.() ?? String(Date.now())
    persist(append(threads, id, { question: message, reply }))
    waiting = ''
    stage?.say(Math.min(7, reply.text.length / 16), reply.gesture)
    voice?.read(reply)
  }
  async function ask(value: string) {
    const message = value.trim()
    if (!message || waiting) return
    voice?.cancel()
    stage?.change('bar')
    const controller = new AbortController()
    request = controller
    const context = id ? last.context : {}
    error = ''
    text = ''
    waiting = message
    try {
      const response = await fetch($link('/results/conversation'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message, context }),
        signal: controller.signal,
      })
      if (!response.ok) throw new Error(String(response.status))
      const reply: Reply = await response.json()
      if (controller.signal.aborted) return
      receive(message, reply)
    } catch (e) {
      if (controller.signal.aborted) return
      report(e, message)
    }
  }
  function keydown(e: KeyboardEvent) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
    if (e.key !== 'Escape') return pickPrompt(e)
    if (tab !== 'chat') choose('chat')
    else if (!atBar) stage?.change('bar')
  }
  function pickPrompt(e: KeyboardEvent) {
    if (tab !== 'chat' || !atBar || e.target instanceof HTMLInputElement) return
    if (!['1', '2', '3'].includes(e.key)) return
    const choice = last.prompts[Number(e.key) - 1]
    if (choice) void ask(choice)
  }
  function choose(key: string) {
    tab = key
    if (tab !== 'chat') voice?.cancel()
  }
</script>

<Stage bind:this={stage} decks={data.decks} {full} {toggle} {talk} {drink} />

<svelte:window onkeydown={keydown} />
<nav class="tabs" aria-label="Assistant">
  <button
    aria-pressed={tab === 'search'}
    aria-label={fr ? 'Recherche' : 'Search'}
    title={fr ? 'Recherche' : 'Search'}
    onclick={() => choose(tab === 'search' ? 'chat' : 'search')}
    ><Icon name="search" /><span>{fr ? 'Recherche' : 'Search'}</span></button
  >
  <button
    aria-pressed={tab === 'history'}
    aria-label={fr ? 'Journal' : 'Logbook'}
    title={fr ? 'Journal' : 'Logbook'}
    onclick={() => choose(tab === 'history' ? 'chat' : 'history')}
    ><Icon name="calendar" /><span>{fr ? 'Journal' : 'Logbook'}</span></button
  >
</nav>
<section
  class="dialogue"
  hidden={tab !== 'chat' || !atBar}
  aria-label={fr ? 'Assistant de lecture' : 'Reading assistant'}
>
  <div class="line" role="log" aria-live="polite">
    <div class="speaker">
      <h2>{fr ? 'Élias' : 'Elias'}</h2>
      <i></i>
      {#if active}
        <button
          aria-label={fr ? 'Conversation favorite' : 'Favourite conversation'}
          title={fr ? 'Conversation favorite' : 'Favourite conversation'}
          aria-pressed={active.saved}
          onclick={() => save(id)}><Icon name="save" fill={active.saved} /></button
        >
      {/if}
    </div>
    {#if waiting}<p class="question">{waiting}</p>
    {:else}
      {#key last}<Message
          reply={last}
          project={stage?.ready() && data.decks.length ? (c) => stage?.project(c) : undefined}
        />{/key}
    {/if}
  </div>
  <div class="choices">
    <div class="prompts">
      {#each last.prompts as prompt, i (prompt)}
        <button disabled={!!waiting} onclick={() => ask(prompt)}
          ><span aria-hidden="true">{i + 1}</span>{prompt}</button
        >
      {/each}
    </div>
    <div class="compose">
      {#if error}<p role="alert">{error}</p>{/if}
      <form
        method="get"
        action={$link('/results')}
        onsubmit={(e) => {
          e.preventDefault()
          void ask(text)
        }}
      >
        <input
          bind:this={input}
          onfocus={() => stage?.listen(true)}
          oninput={() => stage?.listen(true)}
          onblur={() => stage?.listen(false)}
          bind:value={text}
          name="q"
          maxlength="160"
          placeholder={fr ? 'Ta réponse…' : 'Your reply…'}
          aria-label={fr ? 'Parler à Élias' : 'Talk to Elias'}
          autocomplete="off"
        />
        <Voice
          bind:this={voice}
          current={last}
          input={(q) => {
            text = q
            input?.focus()
          }}
          animate={(duration) => stage?.voiceDuration(duration)}
          disabled={!!waiting}
        />
        <button
          class="send"
          disabled={!!waiting || !text.trim()}
          aria-label={fr ? 'Envoyer' : 'Send'}><Icon name="arrow" size={21} /></button
        >
      </form>
      {#if localError}<small
          >{fr ? 'Sauvegarde locale indisponible' : 'Local storage unavailable'}</small
        >{/if}
    </div>
  </div>
</section>
{#if tab !== 'chat'}
  <aside class="drawer" aria-label={fr ? 'Carnet de bord' : 'Ship log'}>
    <header>
      <button onclick={() => choose('chat')}
        ><Icon name="close" />{fr ? 'Revenir au bar' : 'Back to the bar'}</button
      >
      <small>Ch. {data.readingLimit}</small>
      <button onclick={() => open()}
        ><Icon name="plus" />{fr ? 'Nouvelle discussion' : 'New conversation'}</button
      >
    </header>
    {#if tab === 'search'}
      <div class="finder">
        {#if data.query}
          <button
            class="ask-search"
            onclick={() => {
              open()
              void ask(data.query)
            }}>{fr ? 'Poser la question à Élias' : 'Ask Elias'} <Icon name="arrow" /></button
          >
        {/if}
        <Search {data} />
      </div>
    {:else}
      <section class="logbook">
        {#if active}
          <details>
            <summary>{fr ? 'Relire la conversation' : 'Read the conversation'}</summary>
            {#each turns as turn, i (i)}
              <p class="question">{turn.question}</p>
              <Message reply={turn.reply} />
            {/each}
          </details>
        {/if}
        <div>
          <h2>{fr ? 'Mes discussions' : 'My conversations'}</h2>
          <button aria-pressed={savedOnly} onclick={() => (savedOnly = !savedOnly)}
            ><Icon name="save" fill={savedOnly} />{fr ? 'Favoris' : 'Saved'}</button
          >
        </div>
        <p>
          {fr
            ? 'Les 30 derniers échanges de chacune des 30 dernières discussions restent sur cet appareil, pour cette limite de lecture.'
            : 'This device keeps the last 30 turns of your 30 most recent conversations at this reading limit.'}
        </p>
        {#each threads.filter((t) => !savedOnly || t.saved) as thread (thread.id)}
          <div class="entry">
            <button onclick={() => open(thread.id)}
              >{thread.turns[0].question}<small>{thread.turns.at(-1)?.reply.text}</small></button
            >
            <button
              aria-label={fr ? 'Favori' : 'Favourite'}
              aria-pressed={thread.saved}
              onclick={() => save(thread.id)}><Icon name="save" fill={thread.saved} /></button
            >
            <button
              aria-label={fr ? 'Supprimer la discussion' : 'Delete conversation'}
              onclick={() => remove(thread.id)}><Icon name="close" /></button
            >
          </div>
        {:else}
          <p>{fr ? 'Aucune discussion ici pour le moment.' : 'No conversations here yet.'}</p>
        {/each}
      </section>
    {/if}
  </aside>
{/if}
