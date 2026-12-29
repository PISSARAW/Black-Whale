<script lang="ts">
  import { link } from '$lib/i18n'
  import type { PageData } from './$types'
  import Mark from './Mark.svelte'
  export let fr: boolean
  export let records: PageData['records']
  export let lessons: PageData['lessons']
  export let select: (index: number) => void
  export let cap: number
</script>

<div class="desk book">
  <small>{fr ? 'Jusqu’au chapitre' : 'Through chapter'} {cap}</small>
  <h2>{fr ? 'Dossiers du Black Whale' : 'Black Whale case files'}</h2>
  {#each records as record, i (record.title)}
    <details open={i === 0}>
      <summary>
        {#if record.portrait}<img loading="lazy" src={record.portrait} alt="" />{:else}<span
            class="unknown"><Mark name="files" size={28} /></span
          >{/if}
        <span>Ch. {record.chapter}</span>
        <b>{record.title}</b>
        <Mark name="forward" size={18} />
      </summary>
      <div>
        <p>{record.body}</p>
        <div class="row">
          <button on:click={() => select(record.lesson)}
            >{fr ? 'Leçon' : 'Lesson'} {record.lesson + 1} · {lessons[record.lesson].title}</button
          >
          <a href={$link('/chapters/' + record.chapter)}
            >{fr ? 'Lire le chapitre' : 'Read chapter'} {record.chapter} →</a
          >
        </div>
      </div>
    </details>
  {:else}
    <p>{fr ? 'Pas encore de dossier à ce chapitre.' : 'No files yet at this chapter.'}</p>
  {/each}
</div>

<style>
  .book {
    max-width: 1070px;
  }
  .book h2 {
    margin-bottom: 1em;
  }
  details {
    border-block-start: 1px solid var(--line-default);
  }
  summary {
    list-style: none;
    display: grid;
    grid-template-columns: 104px 74px 1fr auto;
    align-items: center;
    gap: 18px;
    padding: 12px 0;
    cursor: pointer;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  .unknown {
    display: grid;
    place-items: center;
    background: #19222a;
    min-height: 58px;
  }
  summary img {
    background: #19222a;
    width: 104px;
    height: 58px;
    object-fit: cover;
    object-position: 50% 27%;
    opacity: 0.7;
  }
  summary span {
    color: var(--gold);
    font: 500 0.85rem var(--font-mono);
  }
  summary b {
    font-weight: 600;
    font-size: 1.13rem;
  }
  summary:hover,
  details[open] summary {
    color: var(--gold);
  }
  details[open] summary img {
    opacity: 1;
  }
  details[open] summary > :global(svg) {
    transform: rotate(90deg);
  }
  details > div {
    padding: 0 12px 22px 122px;
  }
  .book p {
    margin-top: 0;
  }
  .book a {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
  }
  @media (max-width: 600px) {
    summary {
      grid-template-columns: 80px 1fr auto;
      gap: 2px 14px;
    }
    .unknown,
    summary img {
      grid-row: span 2;
      width: 80px;
    }
    summary :global(svg) {
      grid-column: 3;
      grid-row: 1/3;
    }
    summary b {
      font-size: 1rem;
    }
    summary span {
      font-size: 0.77rem;
    }
    details > div {
      padding: 4px 0 14px;
    }
  }
</style>
