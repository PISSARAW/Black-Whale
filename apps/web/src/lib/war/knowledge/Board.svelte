<script lang="ts">
  import { readingCopy } from '$lib/reading/copy'
  import { nameOf, observer, unique, type Nature } from './types'
  import type { Inquiry } from './inquiry.svelte'
  import Face from './Face.svelte'
  import Icon from '../desk/Icon.svelte'
  import './board.css'
  let { book }: { book: Inquiry } = $props()
  const fr = $derived(book.fr)
  const compare = $derived(book.mode === 'compare')
  const states = $derived(readingCopy[fr ? 'fr' : 'en'].states)
  const symbols: Record<Nature, string> = {
    observed: '●',
    reported: '◆',
    inferred: '▲',
    reader: '✦',
  }
  const columns = $derived(compare ? book.peers : book.available)
  const list = $derived(book.selection)
  const topics = $derived(
    unique(list.map((e) => e.topic))
      .map((id) => {
        const matches = list.filter((e) => e.topic === id)
        const distinct = unique(matches.map(observer)).length
        const shared = distinct > 1 && (!compare || distinct === columns.length)
        return { id, label: matches[0].label, story: matches[0].storyLabel, shared, matches }
      })
      .filter((t) => !book.sharedOnly || t.shared),
  )
  function open(id: string) {
    book.choose(id)
    book.mode = 'pov'
  }
</script>

<div class="kw-board" class:compare>
  <div class="kw-board-actions">
    <h1>
      {compare
        ? fr
          ? 'Comparer les points de vue'
          : 'Compare viewpoints'
        : fr
          ? 'Matrice des connaissances'
          : 'Knowledge matrix'}
    </h1>
    {#if compare}
      <button onclick={() => (book.drawer = 'filters')}
        ><Icon name="people" />{fr ? 'Personnages' : 'Characters'} ({columns.length}) <Icon
          name="down"
          size={15}
        /></button
      >
    {/if}
    <label
      ><input type="checkbox" bind:checked={book.sharedOnly} />{fr
        ? 'Faits communs'
        : 'Shared facts'}</label
    >
  </div>
  {#if !compare}
    <div class="kw-guide">
      {#each Object.keys(symbols) as key (key)}
        {@const state = key as Nature}
        <span><i class={state}>{symbols[state]}</i>{states[state]}</span>
      {/each}
      <span>— {fr ? 'Non documenté' : 'Undocumented'}</span>
    </div>
  {/if}
  {#if topics.length}
    <div class="kw-scroll">
      <table
        aria-label={fr ? 'Faits par témoin' : 'Facts by witness'}
        style:--count={columns.length}
      >
        <thead>
          <tr>
            <th scope="col"
              >{topics.length}
              {fr
                ? topics.length === 1
                  ? 'fait'
                  : 'faits'
                : topics.length === 1
                  ? 'fact'
                  : 'facts'}</th
            >
            {#each columns as w (w.id)}
              <th scope="col"
                ><button title={w.name} onclick={() => open(w.id)}
                  ><Face person={w} />{nameOf(w)}</button
                ></th
              >
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each topics as t (t.id)}
            <tr>
              <th scope="row">
                <button onclick={() => book.inspect(t.matches[0])}>
                  <small>{t.story}</small>
                  {t.label}
                </button>
              </th>
              {#each columns as w (w.id)}
                {@const contributions = t.matches.filter((e) => observer(e) === w.id)}
                <td>
                  {#each contributions as e (e.id)}
                    <button
                      onclick={() => book.inspect(e, 'source')}
                      aria-label={nameOf(w) +
                        ' · ' +
                        t.label +
                        ' · ' +
                        states[e.state] +
                        ' · Ch. ' +
                        e.chapter}
                      title={e.fact}
                    >
                      <span
                        ><i class={e.state}>{symbols[e.state]}</i>{#if compare}<span
                            >{states[e.state]}</span
                          >{/if}<time>Ch. {e.chapter}</time></span
                      >
                      {#if compare}<p>{e.fact}</p>{/if}
                    </button>
                  {:else}
                    <span class="kw-blank"
                      >{compare ? (fr ? 'Non documenté' : 'Undocumented') : '—'}</span
                    >
                  {/each}
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {:else}
    <div class="kw-nothing">
      <p>
        {book.sharedOnly
          ? fr
            ? 'Aucun fait commun documenté pour cette sélection.'
            : 'No shared facts documented for this selection.'
          : fr
            ? 'Aucun fait documenté dans cette sélection.'
            : 'No documented facts in this selection.'}
      </p>
      <button onclick={() => book.reset()}>{fr ? 'Effacer les filtres' : 'Clear filters'}</button>
    </div>
  {/if}
</div>
