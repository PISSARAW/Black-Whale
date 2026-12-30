<script lang="ts">
  import { deckName, decks } from './model'
  let { deck, changeDeck, fr }: { deck: string; changeDeck: (deck: string) => void; fr: boolean } =
    $props()
</script>

<div class="deckrow">
  <select
    value={deck}
    aria-label={fr ? 'Pont' : 'Deck'}
    onchange={(e) => changeDeck(e.currentTarget.value)}
  >
    {#each decks as d (d)}<option selected={d === deck} value={d}>{deckName(d, fr)}</option>{/each}
  </select>
  {#each [1, 2, 3, 4, 5] as n (n)}
    <button
      aria-pressed={deck === 'tier-' + n}
      onclick={() => changeDeck('tier-' + n)}
      aria-label={deckName('tier-' + n, fr)}>{n}</button
    >
  {/each}
</div>
