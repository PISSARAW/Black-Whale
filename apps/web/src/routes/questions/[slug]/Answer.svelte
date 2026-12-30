<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import type { PageData } from './$types'
  import { related, classify, type Row, type Sources } from '../model'
  import { connections, timeline } from '../connections'
  import type { Notebook } from '../notebook.svelte'
  import Icon from '../Icon.svelte'
  import Rows from '../Rows.svelte'
  import Panel from '../Panel.svelte'
  import Actions from './Actions.svelte'
  type Card = PageData['cards'][number]
  let {
    rows,
    row,
    card,
    refs,
    notebook,
  }: { rows: Row[]; row: Row; card: Card; refs: Sources[string]; notebook: Notebook } = $props()
  const fr = $derived($locale === 'fr')
  const actions = $derived(connections({ row, fr, refs, resource: card.resource }))
  const next = $derived(related(rows, row).slice(0, 2))
  let preview = $state<Sources[string][number] | null>(null)
</script>

<div class="answer">
  <div class="kind">{classify(row.kind, fr)}</div>
  <p>{card.answer}</p>
  <div class="links">
    {#each card.chapters as chapter (chapter)}
      {@const source = refs.find((r) => r.number === chapter)}
      {#if source}
        <button class="aq-action" onclick={() => (preview = source)}
          ><Icon name="book" />{fr ? 'Chapitre ' : 'Chapter '}{chapter}</button
        >
      {/if}
    {/each}
    {#each actions as action (action.path)}
      <a class="aq-action" href={$link(action.path)}
        >{action.label}<Icon name="arrow" size={16} /></a
      >
    {/each}
  </div>
  <Actions {row} {notebook} />
  {#if next.length}
    <div class="related">
      <h3>{fr ? 'Questions liées' : 'Related questions'}</h3>
      <Rows items={next} />
    </div>
  {/if}
</div>
{#if preview}
  <Panel title={(fr ? 'Chapitre ' : 'Chapter ') + preview.number} close={() => (preview = null)}>
    <p>{preview.note}</p>
    <div class="links">
      <a class="aq-action filled" href={$link('/chapters/' + preview.number)}
        >{fr ? 'Ouvrir le chapitre' : 'Open chapter'}<Icon name="arrow" size={16} /></a
      >
      <a class="aq-action" href={$link(timeline(preview))}
        >Timeline<Icon name="arrow" size={16} /></a
      >
    </div>
    <small>Yoshihiro Togashi · Hunter × Hunter · Shueisha</small>
  </Panel>
{/if}

<style>
  .answer {
    padding: 0 24px 23px 60px;
  }
  .kind {
    font: 500 12px/1.45 var(--font-mono);
    color: var(--aq-gold);
    margin: 0 0 10px;
  }
  p {
    font-size: 17px;
    line-height: 1.75;
    color: #e3e8ec;
    text-wrap: pretty;
    max-width: 66ch;
  }
  .links {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin: 17px 0 6px;
  }
  .links button {
    color: var(--aq-gold);
  }
  small {
    display: block;
    color: var(--aq-muted);
    margin-top: 20px;
  }
  .related {
    margin-top: 15px;
  }
  h3 {
    font: 700 15px/1.5 var(--font-sans);
    letter-spacing: 0;
    margin-bottom: 8px;
  }
  .related :global(.aq-rows a) {
    font-size: 14px;
    min-height: 48px;
    padding-block: 9px;
    color: #c8d6df;
  }
  .related :global(.aq-rows a:hover) {
    color: var(--aq-gold);
  }
  @media (max-width: 680px) {
    .answer {
      padding: 0 14px 15px;
    }
    p {
      font-size: 16px;
      line-height: 1.65;
    }
    .links :global(.aq-action) {
      font-size: 13px;
      padding: 8px 10px;
    }
  }
</style>
