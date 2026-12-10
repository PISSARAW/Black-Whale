<script lang="ts">
  import { collectionTiming, type IslandEffect } from './interactionEffect'
  import { cards, type Expedition } from './island'

  let {
    expedition,
    feedback,
    onOpenBook,
    onRestart,
  }: {
    expedition: Expedition
    feedback: IslandEffect | undefined
    onOpenBook: () => void
    onRestart: () => void
  } = $props()
  let complete = $derived(expedition.found.length === cards.length)
</script>

<aside class="collection" aria-labelledby="collection-title">
  <div class="collection-heading">
    <h2 id="collection-title">Repères de l’expédition</h2>
    <span aria-live="polite" aria-label={`${expedition.found.length} cartes sur ${cards.length}`}>
      <b>{expedition.found.length}</b> / {cards.length}
    </span>
  </div>
  <progress value={expedition.found.length} max={cards.length} aria-label="Cartes trouvées"
  ></progress>
  <button class="restart" type="button" onclick={onOpenBook}
    >Ouvrir le classeur de Greed Island</button
  >
  <ul class="cards">
    {#each cards as card (card.id)}
      {@const found = expedition.found.includes(card.id)}
      {@const revealAt =
        feedback?.kind === 'card-collected' && feedback.card === card.id ? feedback.startsAt : null}
      <li
        class:found
        class:card-reveal={revealAt !== null}
        style:--reveal-delay={revealAt === null ? undefined : `${revealAt - performance.now()}ms`}
        style:--reveal-duration={`${collectionTiming.end}s`}
      >
        <span class="card-icon" aria-hidden="true">{found ? card.symbol : '?'}</span>
        <div>
          <h3>{found ? card.name : 'Carte inconnue'}</h3>
          <p>{found ? card.detail : card.hint}</p>
        </div>
      </li>
    {/each}
  </ul>
  {#if complete}
    <div class="complete" role="status">
      <span aria-hidden="true">✦</span> Collection complète
    </div>
    <button class="restart" onclick={onRestart}>Rejouer l’expédition</button>
  {/if}
</aside>
