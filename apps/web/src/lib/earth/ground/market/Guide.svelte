<script lang="ts">
  import { trades, type Shop } from './plan'
  import { visits, record } from './journal'
  import { nextDoor } from './tour'
  import { onMount } from 'svelte'
  export let visitor: { x: number; z: number }
  let seen: number[] = []
  let ready = false
  let saved = true
  let next: Shop | undefined
  onMount(() => {
    seen = visits(city)
    ready = true
  })
  $: if (ready && current && !seen.includes(current.trade)) {
    seen = [...seen, current.trade]
    saved = record(city, seen)
  }
  import { merchant } from './merchants'
  import { specialty } from './specialties'
  import { opposite } from './neighbours'
  export let city: number
  export let current: Shop | undefined
  $: seller = current && merchant(city, current.trade, fr)
  $: product = current && specialty(current.trade, fr)
  $: neighbour = current && opposite(shops, current, fr)
  let story = false
  export let shops: Shop[]
  export let fr: boolean
  export let go: (index: number) => void
  export let clearKeys: () => void
  let panel: HTMLDialogElement
  function open() {
    next = nextDoor(shops, seen, visitor)
    story = false
    clearKeys()
    panel.showModal()
  }
  function jump(shop: Shop) {
    panel.close()
    go(shops.indexOf(shop) + 1)
  }
</script>

<button on:click={open}
  >{seller
    ? (fr ? 'Parler à ' : 'Talk to ') + seller.name
    : fr
      ? 'Guide du marché'
      : 'Market guide'}</button
>
<dialog bind:this={panel} aria-label={fr ? 'Marché simulé' : 'Simulated market'}>
  <header>
    <strong>{fr ? 'Marché simulé' : 'Simulated market'}</strong>
    <button on:click={() => panel.close()}>{fr ? 'Fermer' : 'Close'}</button>
  </header>
  {#if seller && product}
    <p><strong>{seller.name}</strong> · {seller.welcome}</p>
    <button aria-expanded={story} on:click={() => (story = !story)}
      >{product.item} {story ? '−' : '+'}</button
    >
    {#if story}<p>{product.story}</p>{/if}
    {#if neighbour}
      <p>{neighbour.text}</p>
      <button on:click={() => neighbour && jump(neighbour.other)}>{neighbour.label} ↗</button>
    {/if}
  {/if}
  <p>{fr ? 'Boutiques visitées' : 'Shops visited'} · {seen.length}/{shops.length}</p>
  {#if !saved}<p>{fr ? 'Suivi temporaire uniquement' : 'Temporary progress only'}</p>{/if}
  {#if next}
    <button on:click={() => next && jump(next)}
      >{fr ? 'À découvrir' : 'Try next'} · {trades[next.trade]?.[fr ? 1 : 0]} →</button
    >
  {:else}
    <strong>{fr ? 'Marché entièrement visité' : 'All shops visited'}</strong>
  {/if}
  <p>{fr ? 'Rejoindre une devanture' : 'Go to a storefront'}</p>
  <div class="grid">
    {#each shops as shop (shop.trade)}
      <button on:click={() => jump(shop)}
        >{seen.includes(shop.trade) ? '✓ ' : ''}{trades[shop.trade]?.[fr ? 1 : 0]}</button
      >
    {/each}
  </div>
</dialog>

<style>
  dialog {
    box-sizing: border-box;
    background: #10232f;
    color: #e9f1f0;
    width: min(390px, 94vw);
    max-height: 84dvh;
    overflow: auto;
    border: 1px solid #536576;
    border-radius: 14px;
    padding: 16px;
  }
  dialog::backdrop {
    background: #04101c99;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  strong {
    color: #f3cf86;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
  }
  dialog button {
    color: #f2e5b7;
    background: #162933;
    border: 1px solid #506476;
    border-radius: 8px;
    min-height: 44px;
    padding: 8px;
    cursor: pointer;
    overflow-wrap: anywhere;
  }
  dialog button:focus-visible {
    outline: 2px solid #edc56e;
  }
</style>
