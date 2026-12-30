<script lang="ts">
  import { tick } from 'svelte'
  import { sequence } from './chronology'
  import { seek } from './playback'
  import { timestamp, evidence } from './investigation'
  import { deckName } from './atlas'
  import type { Editor } from './editor.svelte'
  let { editor, fr }: { editor: Editor; fr: boolean } = $props()
  const events = $derived(sequence(editor).events)
  const names = $derived(new Map(editor.catalogue.characters.map((p) => [p.id, p.name])))
  let list: HTMLDivElement
  let height = $state(0)
  function navigate(date: number) {
    editor.playing = false
    seek(editor, date)
  }
  $effect(() => {
    if (editor.time === null || !height) return
    void tick().then(() => {
      const row = list?.querySelector<HTMLElement>('[aria-current=step]')
      if (!row) return
      const gap = row.getBoundingClientRect().top - list.getBoundingClientRect().top
      if (gap < 0 || gap + row.offsetHeight > height) list.scrollTop += gap - height / 3
    })
  })
</script>

<div class="scenes">
  <header>
    <h2>{fr ? 'Journal de bord' : 'Ship log'}</h2>
    <small>{events.findIndex((e) => e.date === editor.time) + 1} / {events.length}</small>
  </header>
  <div bind:this={list} bind:clientHeight={height} class="entries">
    {#each events as { pin, date }, i (i)}
      <button
        aria-current={date === editor.time ? 'step' : undefined}
        onclick={() => navigate(date)}
      >
        <span>{timestamp(date)}</span>
        <span
          ><strong
            >{pin.character ? names.get(pin.character) + ' · ' : ''}{pin.label ||
              (fr ? 'Repère' : 'Pin')}</strong
          >
          <small>{fr ? 'Pont' : 'Deck'} {deckName(pin.deck)} · {evidence(pin, fr)}</small></span
        >
      </button>
    {/each}
  </div>
</div>

<style>
  .scenes {
    display: flex;
    flex-direction: column;
    min-height: 0;
    flex: 1;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 15px 18px;
  }
  h2 {
    font-size: 1.04rem;
    letter-spacing: -0.02em;
  }
  .entries {
    overflow: auto;
    overscroll-behavior: contain;
  }
  .entries button {
    display: grid;
    grid-template-columns: 58px 1fr;
    width: 100%;
    text-align: left;
    padding: 13px 15px;
    align-items: baseline;
    border-left: 3px solid transparent;
    line-height: 1.4;
    font-size: 0.86rem;
  }
  .entries button[aria-current='step'] {
    background: #19333c;
    border-color: var(--gold);
  }
  .entries span:first-child {
    color: var(--gold);
    font-variant-numeric: tabular-nums;
    font-size: 0.81rem;
  }
  strong {
    font-weight: 550;
    overflow-wrap: anywhere;
  }
  small {
    display: block;
    color: #a6c1ca;
    font-size: 0.77rem;
    margin-top: 3px;
    font-variant-numeric: tabular-nums;
  }
  @media (max-width: 780px) {
    header {
      padding: 5px 16px;
    }
    .entries button {
      padding: 9px 13px;
    }
  }
</style>
