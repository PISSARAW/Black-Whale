<script lang="ts">
  import type { Point } from '../terrain'
  import {
    castAtAntokiba,
    contestSword,
    recoverSword,
    startAntokibaWatch,
    stolenSword,
  } from './antokibaAmbush'
  import type { Book } from './book'
  import { ambushStage, announceDorias, motarickeAgenda } from './rivalAgenda'
  import { cityFor } from './spellContext'
  import type { CardStage } from './effects/stage'

  let {
    book,
    site,
    position,
    stage,
    report,
    close,
  }: {
    book: Book
    site: string
    position: Point
    stage?: CardStage
    report: (message: string) => void
    close: () => void
  } = $props()

  const scene = () => ({ book, position, stage })
  const attempt = $derived(ambushStage(book))
  const sword = $derived(contestSword(book))

  function cast() {
    report(castAtAntokiba(scene()))
    if (book.hex) close()
  }
</script>

{#if site === '33' && (sword || attempt)}
  <details>
    <summary>Les concurrents du concours</summary>
    {#if !attempt && !book.rivalMoves.mot}
      <button onclick={() => report(startAntokibaWatch(book))}
        >Observer les concurrents près de la place</button
      >
    {:else if attempt === 'guet' || attempt === '1006'}
      <p>Les concurrents visent le classeur. Tu peux déplacer l’Épée de vérité entre les poches.</p>
      <button disabled={Boolean(book.hex)} onclick={cast}>
        {attempt === 'guet' ? 'Faire face au Larcin de Motaricke' : 'Faire face au Vol à la tire'}
      </button>
    {/if}
    {#if stolenSword(book)}
      <button disabled={Boolean(book.hex)} onclick={() => report(recoverSword(scene()))}
        >Réclamer l’Épée de vérité</button
      >
    {/if}
  </details>
{:else if site === '50' && book.met.includes('mot') && cityFor(book, 'mot')?.id === '18' && !book.rivalMoves.mot}
  <button onclick={() => report(announceDorias(book))}
    >Demander à Motaricke où il compte jouer</button
  >
{:else if site === '57' && book.rivalMoves.mot === '21' && book.field.fields[motarickeAgenda] === 'Dorias'}
  <button
    onclick={() =>
      report(
        'Motaricke observe les machines. Un bon lancer du Dé du risque peut changer la partie, mais une série de victoires peut briser la machine.',
      )}
  >
    Parler du Dé du risque avec Motaricke
  </button>
{/if}
