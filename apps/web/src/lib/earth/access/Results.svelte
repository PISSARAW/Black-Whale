<script lang="ts">
  import { tick } from 'svelte'
  import type { searchIndex } from './search'
  export let items: ReturnType<ReturnType<typeof searchIndex>['find']>
  export let fr: boolean
  export let selected: string | undefined
  export let visit: (id: string) => void
  export let finder: HTMLInputElement
  let list: HTMLDivElement,
    limit = 24
  export function first() {
    list.querySelector('button')?.focus()
  }
  async function more() {
    const index = limit
    limit += 24
    await tick()
    list.querySelectorAll('button')[index]?.focus()
  }
  function move(event: KeyboardEvent) {
    const buttons = Array.from(list.querySelectorAll('button'))
    const index = buttons.indexOf(event.target as HTMLButtonElement)
    if (!['ArrowDown', 'ArrowUp'].includes(event.key) || index < 0) return
    event.preventDefault()
    const target = index + (event.key === 'ArrowDown' ? 1 : -1)
    if (target < 0) finder.focus()
    else buttons[target]?.focus()
  }
</script>

<div
  class="list"
  id="earth-results"
  bind:this={list}
  role="group"
  aria-label={fr ? 'Lieux' : 'Places'}
>
  <small role="status">{fr ? 'Index des lieux' : 'Place index'} · {items.length}</small>
  {#each items.slice(0, limit) as item (item.id)}
    <button aria-pressed={selected === item.id} on:keydown={move} on:click={() => visit(item.id)}
      >{item.label}<span>{item.hint}</span></button
    >
  {/each}
  {#if limit < items.length}<button on:keydown={move} on:click={more}
      >{fr ? 'Afficher la suite' : 'Show more'} · {items.length - limit}</button
    >{/if}
  {#if !items.length}<p>
      {fr ? 'Aucun résultat dans ta limite de lecture.' : 'No match within your reading limit.'}
    </p>{/if}
</div>
