<script lang="ts">
  import { onMount, tick, untrack } from 'svelte'
  import { page } from '$app/state'
  import { goto, replaceState } from '$app/navigation'
  import { link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import { artPath, posePath, records } from '../model'
  import { Notebook } from '../notebook.svelte'
  import Icon from '../Icon.svelte'
  import Tools from '../Tools.svelte'
  import Panel from '../Panel.svelte'
  import Answer from './Answer.svelte'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const index = $derived(data.index)
  const folder = $derived(index.folders.find((f) => f.path === data.path)!)
  const rows = $derived(records(index))
  const local = $derived(rows.filter((r) => r.slug === folder.slug))
  const notebook = new Notebook()
  let skipHash = ''
  const first = untrack(() => data.cards[0].id)
  let current = $state(first)
  let opened = $state([first])
  let sheet = $state(false)
  let missing = $state(false)
  let ready = $state(false)
  const all = $derived(opened.length === local.length)
  const contents = $derived(fr ? 'Sommaire' : 'Contents')
  onMount(() => {
    const cleanup = notebook.connect()
    ready = true
    return cleanup
  })
  function select(id: string) {
    current = id
    notebook.visit(data.path + '#' + id)
    if (!opened.includes(id)) opened = [...opened, id]
  }
  async function follow(hash: string) {
    sheet = false
    const target = hash.slice(1) || first
    missing = !local.some((row) => row.id === target)
    if (missing) return
    if (!all || opened.length === 1) opened = [target]
    select(target)
    if (hash) {
      await tick()
      document.getElementById(target)?.scrollIntoView({ block: 'start' })
    }
  }
  $effect(() => {
    const hash = page.url.hash
    if (ready)
      untrack(() => {
        if (!skipHash || skipHash !== hash) void follow(hash)
        skipHash = ''
      })
  })
  function toggle(id: string) {
    missing = false
    if (opened.includes(id)) {
      opened = opened.filter((value) => value !== id)
      current = opened.at(-1) ?? ''
      return
    }
    select(id)
    if (page.url.hash !== '#' + id) {
      skipHash = '#' + id
      replaceState(skipHash, page.state)
    }
  }
  function pick(id: string) {
    sheet = false
    if (page.url.hash === '#' + id) void follow('#' + id)
  }
  function toggleAll() {
    if (all) {
      opened = []
      current = ''
      return
    }
    opened = local.map((r) => r.id)
  }
</script>

{#snippet toc()}
  <select
    aria-label={fr ? 'Changer de dossier' : 'Switch topic'}
    value={data.path}
    onchange={(event) => void goto($link(event.currentTarget.value))}
  >
    {#each index.folders as item (item.slug)}<option value={item.path}>{item.title}</option>{/each}
  </select>
  <ol>
    {#each local as item, i (item.id)}
      <li>
        <a
          href={'#' + item.id}
          aria-current={current === item.id ? 'location' : undefined}
          onclick={() => pick(item.id)}
        >
          <span>{String(i + 1).padStart(2, '0')}</span>{item.question}
        </a>
      </li>
    {/each}
  </ol>
{/snippet}
<div class="aq" data-hatsu-pass>
  <div class="aq-cover">
    <img src={artPath(folder.art[0])} alt="" fetchpriority="high" />
    {#if folder.art[1]}<img src={posePath(folder.art[1])} class="pose" alt="" />{/if}
  </div>
  <div class="aq-wrap">
    <Tools {notebook} {rows} cap={index.cap} inside />
    <header>
      <div class="aq-kicker">
        {folder.group.title} · {local.length}
        {local.length === 1 ? 'question' : 'questions'}
      </div>
      <h1>{data.title}</h1>
      {#if index.cap !== null}<p class="aq-muted">
          {fr ? 'Jusqu’au chapitre ' : 'Through chapter '}{index.cap}
        </p>{/if}
    </header>
    <div class="columns">
      <nav aria-label={contents}>
        <h2>{contents}</h2>
        {@render toc()}
      </nav>
      <div class="answers">
        <div class="bar">
          <button class="aq-inline mobile" onclick={() => (sheet = true)}
            ><Icon name="menu" />{contents}</button
          >
          <a class="aq-muted" href={$link('/chapters')}
            ><Icon name="book" />{fr ? 'Chapitres' : 'Chapters'}</a
          >
          <button class="aq-inline" onclick={toggleAll}
            ><Icon name={all ? 'minus' : 'plus'} size={16} />{all
              ? fr
                ? 'Tout replier'
                : 'Collapse all'
              : fr
                ? 'Tout déplier'
                : 'Expand all'}</button
          >
        </div>
        {#if missing}<p role="status">
            {fr
              ? 'Cette question est indisponible avec ta limite de lecture.'
              : 'This question is unavailable with your reading limit.'}
          </p>{/if}
        {#each data.cards as card, i (card.id)}
          {@const expanded = opened.includes(card.id)}
          <section id={card.id} class:expanded>
            <h2>
              <button
                aria-expanded={expanded}
                aria-controls={'answer-' + card.id}
                onclick={() => toggle(card.id)}
              >
                <span>{String(i + 1).padStart(2, '0')}</span>
                {card.question}
                <Icon name={expanded ? 'minus' : 'plus'} size={20} />
              </button>
            </h2>
            <div id={'answer-' + card.id} hidden={!expanded}>
              {#if expanded}
                <Answer {rows} {notebook} row={local[i]} {card} refs={data.refs[card.id]} />
              {:else}
                <p>{card.answer}</p>
              {/if}
            </div>
          </section>
        {/each}
      </div>
    </div>
    <footer class="aq-footer">
      <a href={$link('/questions')}>{fr ? 'Toutes les questions' : 'All questions'}</a>
      <a href={$link('/chapters')}>{fr ? 'Chapitres' : 'Chapters'}</a>
      <a href={$link('/cite')}>{fr ? 'Dossiers et sources' : 'Research briefs'}</a>
    </footer>
  </div>
  {#if sheet}
    <Panel title={contents} close={() => (sheet = false)}>{@render toc()}</Panel>
  {/if}
</div>

<style>
  .aq .aq-cover {
    height: 310px;
    width: 62%;
  }
  .aq .aq-cover > img:first-child {
    opacity: 0.63;
  }
  .pose {
    position: absolute;
    height: 135%;
    right: 18%;
    top: 5%;
    object-fit: contain;
    filter: drop-shadow(0 0 15px #0007);
  }
  header {
    min-height: 202px;
    display: grid;
    align-content: center;
    gap: 12px;
    padding: 24px 0 40px;
  }
  .aq h1 {
    max-width: 70%;
    font-size: clamp(34px, 3.35vw, 50px);
    line-height: 1.2;
  }
  .columns {
    display: grid;
    grid-template-columns: minmax(255px, 29%) minmax(0, 1fr);
    gap: 5%;
  }
  nav {
    position: sticky;
    top: calc(var(--header-height) + 18px);
    max-height: calc(100dvh - var(--header-height) - 36px);
    overflow: auto;
    align-self: start;
    scrollbar-width: thin;
    padding-right: 10px;
  }
  nav h2 {
    display: flex;
    align-items: center;
    min-height: 48px;
    font-size: 19px;
  }
  select {
    font: 500 14px var(--font-sans);
    background: #101a23;
    color: var(--aq-text);
    width: 100%;
    text-overflow: ellipsis;
    border: 1px solid var(--aq-line);
    border-radius: 7px;
    min-height: 44px;
    padding-inline: 10px;
  }
  ol {
    padding: 0;
    margin: 13px 0;
    list-style: none;
  }
  li a {
    display: flex;
    align-items: baseline;
    gap: 12px;
    font-size: 14px;
    min-height: 45px;
    padding: 10px 12px;
    color: var(--aq-muted);
    border-left: 2px solid var(--aq-line);
  }
  li a[aria-current] {
    background: #e8c47e0d;
    color: var(--aq-gold);
    border-left-color: currentColor;
  }
  span {
    flex-shrink: 0;
    white-space: nowrap;
    font: 500 13px var(--font-mono);
    color: var(--aq-gold);
  }
  .bar,
  .bar a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 48px;
  }
  .bar .mobile {
    display: none;
  }
  section {
    border-top: 1px solid var(--aq-line);
    scroll-margin-top: calc(var(--header-height) + 16px);
  }
  @media (prefers-reduced-motion: no-preference) {
    .expanded > div {
      animation: open 0.18s ease-out;
    }
    @keyframes open {
      from {
        opacity: 0.3;
        transform: translateY(-3px);
      }
    }
  }
  section.expanded {
    background: #121d26;
    border-radius: 10px;
    border-color: transparent;
    margin-bottom: 12px;
  }
  section h2 {
    font-size: clamp(17px, 1.35vw, 20px);
  }
  h2 button {
    display: grid;
    align-items: baseline;
    grid-template-columns: 24px 1fr 22px;
    gap: 12px;
    width: 100%;
    padding: 21px 24px;
    text-align: left;
    line-height: 1.45;
  }
  h2 button :global(svg) {
    align-self: center;
    color: var(--aq-gold);
  }
  @media (max-width: 900px) {
    nav,
    .bar a {
      display: none;
    }
    .columns {
      display: block;
    }
    .bar .mobile {
      display: flex;
    }
    .bar {
      position: sticky;
      top: var(--header-height);
      background: #0a1016;
      z-index: 2;
      min-height: 54px;
    }
    section {
      scroll-margin-top: calc(var(--header-height) + 64px);
    }
    select {
      font-size: 16px;
    }
    .aq .aq-cover {
      width: 80%;
      height: 258px;
    }
    .pose {
      right: 4%;
    }
  }
  @media (max-width: 640px) {
    .aq .aq-cover {
      height: 218px;
      width: 100%;
    }
    .pose {
      right: -12%;
      height: 96%;
      top: 21%;
      opacity: 0.8;
    }
    .aq h1 {
      font-size: clamp(24px, 6.6vw, 36px);
      max-width: 87%;
    }
    header {
      min-height: 150px;
      padding: 20px 0;
      gap: 9px;
    }
    h2 button {
      padding: 16px 14px;
      grid-template-columns: 19px 1fr 18px;
      gap: 8px;
    }
  }
</style>
