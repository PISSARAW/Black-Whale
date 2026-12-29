<script lang="ts">
  import { SvelteURL } from 'svelte/reactivity'
  import { link, t } from '$lib/i18n'
  import { members, type Library, type Entry, type Mark, type Chapters } from './indexer'
  import Icon from './Icon.svelte'
  let {
    lib,
    fr,
    entry,
    chapters,
    mark,
    change,
    select,
    chapter,
    temporary,
  }: {
    lib: Library
    fr: boolean
    entry: Entry
    chapters: Chapters
    mark: Mark
    change: (patch: Mark) => void
    select: (id: string) => void
    chapter: (n: number) => void
    temporary: boolean
  } = $props()
  let large = $state(false)
  let editing = $state<boolean>()
  const noteOpen = $derived(editing ?? !!mark.note)
  let copied = $state(false)
  let url = $state('')
  let more = $state(false)
  let note = $state<HTMLTextAreaElement>()
  const list = $derived(members(lib, entry))
  const back = $derived(entry.item ? entry.room.id : entry.level.parentSpaceId)
  const controls = $derived({
    text: fr ? 'Taille du texte' : 'Text size',
    highlight: fr ? 'Surligner la source' : 'Highlight source',
    note: fr ? 'Ma note' : 'My note',
    save: fr ? 'Signet' : 'Bookmark',
    copy: fr ? 'Copier le lien' : 'Copy link',
  })
  async function copy() {
    const href = new SvelteURL(window.location.href)
    href.searchParams.set('space', entry.room.id)
    href.hash = 'sources'
    try {
      await navigator.clipboard.writeText(href.href)
      copied = true
      setTimeout(() => (copied = false), 1900)
    } catch {
      url = href.href
    }
  }
  function toggleNote() {
    editing = !noteOpen
    if (editing) requestAnimationFrame(() => note?.focus())
  }
</script>

<article class:large aria-label={fr ? 'Fiche de lecture' : 'Reader'}>
  <header>
    <button
      class="type"
      title={controls.text}
      aria-label={controls.text}
      aria-pressed={large}
      onclick={() => (large = !large)}>A<span>A</span></button
    >
    <button
      title={controls.highlight}
      aria-label={controls.highlight}
      aria-pressed={!!mark.highlight}
      onclick={() => change({ highlight: !mark.highlight })}><Icon name="highlight" /></button
    >
    <button
      title={controls.note}
      aria-label={controls.note}
      aria-pressed={noteOpen}
      onclick={toggleNote}><Icon name="note" /></button
    >
    <button
      title={controls.save}
      aria-label={controls.save}
      aria-pressed={!!mark.saved}
      onclick={() => change({ saved: !mark.saved })}
      ><Icon name="save" filled={!!mark.saved} /></button
    >
    <button title={controls.copy} aria-label={controls.copy} onclick={copy}
      ><Icon name={copied ? 'check' : 'copy'} /></button
    >
  </header>
  <div class="body">
    {#if url}<input
        readonly
        value={url}
        onfocus={(e) => e.currentTarget.select()}
        aria-label={controls.copy}
      />{/if}
    {#if back}<button class="back" onclick={() => select(back!)}
        >← {lib.byId.get(back)?.title}</button
      >{/if}
    <div class="evidence"><i class={entry.proof}></i>{$t.tour.provenance[entry.proof]}</div>
    <h2>{entry.title}</h2>
    <div class="chapters">
      {#each entry.refs as n (n)}
        <button onclick={() => chapter(n)} title={chapters[n]?.name}
          ><Icon name="book" size={14} />{fr ? 'Chap.' : 'Ch.'} {n}</button
        >
      {/each}
    </div>
    <p class="source"><span class:highlight={mark.highlight}>{entry.source}</span></p>
    {#each entry.refs.filter((n) => chapters[n]?.readable) as n (n)}
      <a class="read" href={$link('/chapters/' + n)}
        ><Icon name="external" size={14} />{fr ? 'Fiche du chapitre' : 'Chapter guide'} {n}</a
      >
    {/each}
    {#if noteOpen}
      <section>
        <h3>{controls.note}</h3>
        <textarea
          bind:this={note}
          aria-label={controls.note}
          maxlength="5000"
          rows="3"
          value={mark.note ?? ''}
          oninput={(e) => change({ note: e.currentTarget.value })}
          placeholder={fr ? 'Écrire une note…' : 'Write a note…'}></textarea>
        <small
          >{temporary
            ? fr
              ? 'Stockage indisponible · session uniquement'
              : 'Storage unavailable · session only'
            : fr
              ? 'Sur cet appareil'
              : 'On this device'}</small
        >
      </section>
    {/if}
    {#if list.length}
      <section>
        <h3>
          {lib.interiors.has(entry.room.id)
            ? fr
              ? 'Pièces'
              : 'Rooms'
            : fr
              ? 'Objets documentés'
              : 'Documented objects'} <span>{list.length}</span>
        </h3>
        {#each list.slice(0, more ? list.length : 4) as row (row.id)}
          <button class="item" aria-current={row.id === entry.id} onclick={() => select(row.id)}
            ><Icon name="room" size={15} /><span>{row.title}</span><Icon
              name="next"
              size={14}
            /></button
          >
        {/each}
        {#if list.length > 4}<button class="more" onclick={() => (more = !more)}
            >{more
              ? fr
                ? 'Réduire'
                : 'Show less'
              : (fr ? 'Tout afficher' : 'Show all') + ' (' + list.length + ')'}</button
          >{/if}
      </section>
    {/if}
    <a class="method" href="#method"
      >{fr ? 'Méthode de reconstruction' : 'Reconstruction method'}
      <Icon name="arrow" size={14} /></a
    >
  </div>
</article>

<style>
  article {
    min-height: 0;
    min-width: 0;
    background: #f6f2e9;
    color: #292d31;
    display: flex;
    flex-direction: column;
    --pad: clamp(20px, 1.9vw, 34px);
    --body: 17px;
  }
  article.large {
    --body: 21px;
  }
  .body {
    overflow: auto;
    scrollbar-width: thin;
    scrollbar-color: #b9b3a5 transparent;
    padding: 25px var(--pad) 36px;
  }
  header {
    display: flex;
    align-items: center;
    padding: 11px calc(var(--pad) - 6px);
    border-bottom: 1px solid #25201221;
    gap: 4px;
  }
  header button {
    width: 37px;
    height: 36px;
    border-radius: 8px;
    display: grid;
    place-items: center;
    color: #515655;
  }
  header button:last-child {
    margin-left: auto;
  }
  header button:hover,
  header button[aria-pressed='true'] {
    background: #e8dfcb;
    color: #805618;
  }
  .type {
    display: flex;
    gap: 1px;
    justify-content: center;
    align-items: baseline;
    font:
      15px/36px Georgia,
      serif;
  }
  .type span {
    font-size: 21px;
  }
  .evidence,
  h3 {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 10px;
    font-weight: 650;
    letter-spacing: 1.55px;
    line-height: 1.5;
    text-transform: uppercase;
    color: #686350;
  }
  i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #326b63;
  }
  .plan {
    background: #a47429;
  }
  .map {
    background: #5174a8;
  }
  .inferred {
    background: #8c668b;
  }
  h2 {
    font:
      500 clamp(26px, 2.1vw, 36px)/1.12 Georgia,
      serif;
    letter-spacing: -0.7px;
    margin: 12px 0 16px;
    overflow-wrap: anywhere;
  }
  .chapters,
  .chapters button,
  .read,
  .method,
  .item {
    display: flex;
    gap: 7px;
    align-items: center;
  }
  .chapters {
    flex-wrap: wrap;
  }
  .chapters button {
    font-size: 12px;
    padding: 5px 9px;
    background: #e8e4d8;
    border: 1px solid #dcd7ca;
    border-radius: 6px;
    color: #43463e;
    font-weight: 550;
  }
  .chapters button:hover {
    border-color: #9c906f;
  }
  .source {
    font:
      var(--body)/1.64 Georgia,
      serif;
    margin: 18px 0 12px;
    color: #353631;
    overflow-wrap: anywhere;
  }
  .highlight {
    background: #ffe39a;
  }
  .read,
  .more,
  .back,
  .method {
    font-size: 12px;
    font-weight: 560;
    color: #79541c;
    line-height: 1.6;
  }
  .read:hover,
  .more:hover,
  .back:hover,
  .method:hover {
    text-decoration: underline;
  }
  .back {
    margin-bottom: 20px;
    text-align: left;
  }
  section {
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid #33270825;
  }
  h3 {
    margin: 0 0 11px;
  }
  h3 span {
    margin-left: auto;
    letter-spacing: 0;
    font-size: 12px;
  }
  .item {
    width: 100%;
    text-align: left;
    color: #605436;
    padding: 9px 0;
    font-size: 13px;
    border-bottom: 1px solid #33270814;
    gap: 10px;
  }
  .item span {
    color: #30332f;
    margin-right: auto;
  }
  .item:hover span,
  .item[aria-current='true'] span {
    color: #7a511c;
    text-decoration: underline;
  }
  .more {
    margin-top: 12px;
  }
  .method {
    margin-top: 26px;
    color: #6b6c66;
  }
  textarea,
  input {
    display: block;
    width: 100%;
    padding: 10px 12px;
    border-radius: 7px;
    background: #fff9;
    border: 1px solid #dcd6c8;
    color: inherit;
    font:
      16px/1.5 Georgia,
      serif;
  }
  small {
    font-size: 11px;
    color: #6b6c66;
  }
  @media (max-width: 950px) {
    .body {
      padding-top: 17px;
      overflow: visible;
    }
    header {
      padding-block: 6px;
    }
    h2 {
      font-size: 26px;
      margin: 7px 0 12px;
    }
    .source {
      margin-top: 14px;
    }
  }
</style>
