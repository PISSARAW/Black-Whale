<script lang="ts">
  import { freeUsed, freeCapacity } from './book'
  import { titleOf } from './catalogue'
  import { duoSpellPack, type DuoCommand, type DuoView } from './duo'

  let {
    view,
    busy,
    clock,
    send,
    close,
    message,
  }: {
    view: DuoView
    busy: boolean
    clock: number
    send: (command: DuoCommand) => void
    close: () => void
    message: string
  } = $props()
  let selected = $state<number>()
  const cardName = (id: string) => `${id} · ${titleOf(id)}`
  let outgoing = $derived(view.offer?.from === view.slot)
  let incoming = $derived(view.attack && view.attack.from !== view.slot ? view.attack : undefined)
  let selectedInBook = $derived(view.book.free.some(({ key }) => key === selected))
  const seconds = (end: number) => Math.max(0, Math.ceil((end - clock) / 1000))
</script>

<section class="duo-book" aria-label="Classeur partagé">
  <header>
    <h2>Classeur · {view.name}</h2>
    <button onclick={close} aria-label="Fermer le classeur">×</button>
  </header>
  {#if incoming}
    {@const attack = incoming}
    <section class="duo-threat" aria-label="Vol à la tire en cours">
      <h3>Vol à la tire de {view.peer?.name}</h3>
      <p>Réponds avant la fin du délai · {seconds(attack.due)} s</p>
      <button
        disabled={busy || !seconds(attack.due) || !view.book.free.some(({ id }) => id === '1003')}
        onclick={() => send({ action: 'defend', attack: attack.id, spell: '1003' })}
        >Bloquer avec Mur défensif · 1003</button
      >
      <button
        disabled={busy || !seconds(attack.due) || !view.book.free.some(({ id }) => id === '1004')}
        onclick={() => send({ action: 'defend', attack: attack.id, spell: '1004' })}
        >Renvoyer avec Réflexion · 1004</button
      >
    </section>
  {:else if view.attack}
    <p>Vol à la tire lancé · {seconds(view.attack.due)} s pour répondre.</p>
  {/if}
  {#if message}<p role="status">{message}</p>{/if}
  <p>
    {freeUsed(view.book)} / {freeCapacity} poches libres · {view.book.jenny.toLocaleString('fr-FR')} J
  </p>
  {#if view.book.pending.length}
    <h3>Cartes en main</h3>
    <ul>
      {#each view.book.pending as copy (copy.key)}
        <li>
          {cardName(copy.id)} · {seconds(copy.expires)} s
          <button
            disabled={busy || !seconds(copy.expires) || freeUsed(view.book) >= freeCapacity}
            onclick={() => send({ action: 'store', card: copy.key })}
            >Ranger {titleOf(copy.id)}</button
          >
        </li>
      {/each}
    </ul>
  {/if}
  {#if view.book.free.length}
    <details open>
      <summary>Poches libres</summary>
      <ul>
        {#each view.book.free as copy (copy.key)}
          <li>{cardName(copy.id)}</li>
        {/each}
      </ul>
    </details>
  {/if}
  {#if view.stop === 'antokiba'}
    <h3>Le Caveau de Riquewihr</h3>
    {#if view.book.meal && view.book.meal.end > clock}
      <p>{view.book.meal.remaining} portions · {seconds(view.book.meal.end)} s</p>
      <button disabled={busy} onclick={() => send({ action: 'bite' })}>Manger une portion</button>
    {:else}
      <button disabled={busy} onclick={() => send({ action: 'meal' })}>Commander le Galgaida</button
      >
    {/if}
  {:else if view.stop === 'counter'}
    <h3>Le comptoir d’Antokiba</h3>
    <button disabled={busy} onclick={() => send({ action: 'fork' })}
      >Convertir une fourchette</button
    >
    <button
      disabled={busy || !view.book.free.some(({ id }) => id === '1217')}
      onclick={() => send({ action: 'sell' })}>Vendre un Galgaida · 30 000 J</button
    >
  {:else if view.stop === 'masadora' && view.milestone === 2}
    <h3>La boutique de Masadora</h3>
    <p>Paquet de l’expédition · {duoSpellPack.map(titleOf).join(', ')}.</p>
    <button disabled={busy || view.book.jenny < 10_000} onclick={() => send({ action: 'pack' })}
      >Acheter le paquet · 10 000 J</button
    >
  {/if}
  {#if view.peer && view.milestone >= 1 && view.peer.milestone >= 1}
    <h3>Rencontre avec {view.peer.name}</h3>
    {#if !view.nearby}<p>Approche l’autre joueur pour agir sur le terrain.</p>{/if}
    {#if view.offer}
      {@const offer = view.offer}
      <p>{outgoing ? 'Tu proposes' : view.peer.name + ' propose'} {cardName(offer.give.id)}.</p>
      {#if offer.back}<p>En retour · {cardName(offer.back.id)}.</p>{/if}
      {#if outgoing && offer.back}
        <button
          disabled={busy || !view.nearby}
          onclick={() => send({ action: 'accept', offer: offer.id })}>Confirmer le troc</button
        >
      {/if}
      <button
        disabled={busy || !view.nearby}
        onclick={() => send({ action: 'decline', offer: offer.id })}>Annuler le troc</button
      >
    {/if}
    {#if view.book.free.length && (!view.offer || (!outgoing && !view.offer.back))}
      <label
        >Ta carte pour le troc
        <select bind:value={selected}>
          <option value={undefined}>Choisir un exemplaire</option>
          {#each view.book.free as copy (copy.key)}
            <option value={copy.key}>{cardName(copy.id)}</option>
          {/each}
        </select>
      </label>
      <button
        disabled={busy || !view.nearby || !selectedInBook}
        onclick={() => {
          if (selected === undefined) return
          if (view.offer) send({ action: 'reply', offer: view.offer.id, card: selected })
          else send({ action: 'offer', card: selected })
        }}>{view.offer ? 'Proposer la carte en retour' : 'Proposer un troc'}</button
      >
    {/if}
    <button
      disabled={busy ||
        !view.nearby ||
        Boolean(view.attack) ||
        !view.book.free.some(({ id }) => id === '1006')}
      onclick={() => send({ action: 'steal' })}>Lancer Vol à la tire · 1006</button
    >
  {/if}
  {#if view.log.length}
    <details>
      <summary>Journal du salon</summary>
      <ul>
        {#each [...view.log].reverse() as event (event.id)}
          <li>{event.text}</li>
        {/each}
      </ul>
    </details>
  {/if}
</section>

<style>
  .duo-book {
    position: absolute;
    z-index: 8;
    width: min(29rem, calc(100vw - 2rem));
    left: 1rem;
    top: 5.4rem;
    max-height: calc(100dvh - 7rem);
    overflow: auto;
    padding: 1rem;
    background: #f0eddd;
    color: #172923;
    border: 1px solid #aa9b79;
    border-radius: 0.45rem;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }
  h2,
  h3 {
    margin: 0.45rem 0;
  }
  li {
    margin-block: 0.28rem;
  }
  details {
    margin-top: 0.65rem;
  }
  label {
    display: grid;
    gap: 0.26rem;
    margin-block: 0.5rem;
  }
  button,
  select {
    font: inherit;
    margin: 0.14rem;
    padding: 0.38rem 0.55rem;
    background: #faf6e9;
    color: #172923;
    border: 1px solid #827a66;
    border-radius: 0.24rem;
  }
  button:disabled {
    opacity: 0.53;
  }
  .duo-threat {
    border: 2px solid #a34a35;
    background: #ffe2cc;
    padding: 0.5rem;
    margin-block: 0.6rem;
  }
</style>
