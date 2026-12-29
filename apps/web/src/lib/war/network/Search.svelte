<script lang="ts">
  import Icon from '../desk/Icon.svelte'
  import { adjacent, findActors } from './model'
  import type { Atlas } from './atlas.svelte'
  import Portrait from './Portrait.svelte'
  let { atlas, fr, arrival = false }: { atlas: Atlas; fr: boolean; arrival?: boolean } = $props()
  let input: HTMLInputElement
  let root: HTMLDivElement
  let term = $state('')
  let open = $state(false)
  let index = $state(0)
  const label = $derived(
    arrival
      ? fr
        ? 'Destination'
        : 'Destination'
      : fr
        ? 'Personnage ou faction'
        : 'Character or faction',
  )
  const results = $derived(
    findActors(atlas.graph.actors, term, atlas.all)
      .filter((a) => !arrival || a.id !== atlas.focus)
      .slice(0, 35),
  )
  function pick(id: string) {
    if (arrival) {
      atlas.target = id
      atlas.selected = undefined
      atlas.reset()
    } else if (atlas.mode === 'compare') atlas.visit(id)
    else atlas.center(id)
    term = ''
    open = false
    input.blur()
  }
  function keys(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      open = false
      input.blur()
      return
    }
    if (e.key === 'Enter' && results[index]) {
      e.preventDefault()
      pick(results[index].id)
      return
    }
    if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return
    e.preventDefault()
    index = Math.max(0, Math.min(results.length - 1, index + (e.key === 'ArrowDown' ? 1 : -1)))
    root.querySelector('#' + ref + index)?.scrollIntoView({ block: 'nearest' })
  }
  const ref = $derived(arrival ? 'target-' : 'actor-')
</script>

<div
  class="net-search"
  bind:this={root}
  onfocusout={(e) => {
    if (!root.contains(e.relatedTarget as Node)) open = false
  }}
>
  <Icon name="search" size={19} />
  <input
    type="search"
    bind:this={input}
    role="combobox"
    aria-controls={ref + 'matches'}
    aria-expanded={open}
    aria-activedescendant={open && results[index] ? ref + index : undefined}
    aria-label={label}
    placeholder={label}
    autocomplete="off"
    bind:value={term}
    onfocus={() => {
      open = true
      index = 0
    }}
    oninput={() => {
      open = true
      index = 0
    }}
    onkeydown={keys}
  />
  {#if open}
    <div class="matches" id={ref + 'matches'} role="listbox" aria-label={label}>
      {#each results as actor, i (actor.id)}
        {@const count = adjacent(atlas.all, actor.id).length}
        <button
          id={ref + i}
          role="option"
          aria-selected={index === i}
          tabindex="-1"
          onmousedown={(e) => e.preventDefault()}
          onclick={() => pick(actor.id)}
        >
          <span class="mini"><Portrait {actor} /></span>
          <span>{actor.name}</span>
          <small
            >{actor.group ? (fr ? 'Groupe' : 'Group') : ''}
            {count
              ? fr
                ? count + ' lien' + (count === 1 ? '' : 's')
                : count + ' tie' + (count === 1 ? '' : 's')
              : '—'}</small
          >
        </button>
      {:else}<p>{fr ? 'Aucun résultat à ce chapitre.' : 'No results at this chapter.'}</p>{/each}
    </div>
  {/if}
</div>
