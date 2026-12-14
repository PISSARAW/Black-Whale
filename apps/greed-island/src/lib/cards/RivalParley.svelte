<script lang="ts">
  import type { Point } from '../terrain'
  import type { Book } from './book'
  import { titleOf } from './catalogue'
  import { barterWithSoren, besideRoadRival, joinNara, roadGoods, sellToNara } from './rivalRoad'

  let {
    book,
    position,
    report,
    now,
  }: { book: Book; position: Point; report: (message: string) => void; now: number } = $props()
  let nara = $derived(besideRoadRival(book, 'nara', { position, now }))
  let soren = $derived(besideRoadRival(book, 'soren', { position, now }))
  let goods = $derived(book.free.filter(roadGoods))
  let offers = $derived((book.rivals.soren ?? []).filter(roadGoods))
  let canSell = $derived(book.rivals.nara?.some(({ id }) => id === '607'))
  let give = $state(0)
  let take = $state(0)
</script>

{#if nara}
  <section aria-label="Offres de Nara">
    <h3>Nara</h3>
    <p>
      Elle cherche des renseignements sur les autres joueurs et renouvelle ses sorts à Masadora.
    </p>
    {#if !book.field.fields['alliance:nara'] && book.rivals.nara?.some(({ id }) => id === '1027')}
      <button onclick={() => report(joinNara(book, position))}
        >Mettre les renseignements en commun avec Nara</button
      >
    {/if}
    {#if canSell && goods.length}
      {#each goods as item (item.key)}
        <button onclick={() => report(sellToNara(book, position, item.key))}
          >Vendre {titleOf(item.id)} à Nara · 10 000 J</button
        >
      {/each}
    {/if}
  </section>
{/if}
{#if soren}
  <section aria-label="Troc de Soren">
    <h3>Soren</h3>
    {#if !offers.length}
      <p>Soren a cédé ses dernières cartes à troquer.</p>
    {:else if !goods.length}
      <p>Pour troquer avec Soren, apporte une carte d’objet ordinaire en poche libre.</p>
    {:else}
      <label
        >Proposer une carte
        <select bind:value={give}>
          <option value={0}>Choisir une carte</option>
          {#each goods as item (item.key)}<option value={item.key}>{titleOf(item.id)}</option
            >{/each}
        </select>
      </label>
      <label
        >Demander une carte
        <select bind:value={take}>
          <option value={0}>Choisir une carte</option>
          {#each offers as item (item.key)}<option value={item.key}>{titleOf(item.id)}</option
            >{/each}
        </select>
      </label>
      <button
        disabled={!give || !take}
        onclick={() => report(barterWithSoren(book, position, { give, take }))}
        >Conclure l’échange avec Soren</button
      >
    {/if}
  </section>
{/if}
