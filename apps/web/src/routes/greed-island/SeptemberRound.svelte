<script lang="ts">
  import { gestures, opponents, result, type Gesture } from './course'

  let {
    round,
    watched,
    played,
    onNext,
    onWatch,
    onPlay,
  }: {
    round: number
    watched: boolean
    played: Gesture | null
    onNext: (won: boolean) => void
    onWatch: () => void
    onPlay: (gesture: Gesture) => void
  } = $props()

  let opponent = $derived(opponents[round])
  let final = $derived(round === opponents.length - 1)
  let outcome = $derived(played ? result(played, opponent.gesture) : null)
</script>

<span class="island-marker">{final ? 'Finale' : `Manche ${round + 1} sur ${opponents.length}`}</span
>
<h2>{opponent.name}</h2>
{#if outcome}
  <p role="status">
    {opponent.name === 'Gon' ? 'Gon joue' : 'Ton adversaire joue'}
    {opponent.gesture.toLowerCase()}.
    {outcome === 'win' ? 'Manche gagnée.' : outcome === 'draw' ? 'Égalité.' : 'Manche perdue.'}
  </p>
  <button class="island-primary" onclick={() => onNext(outcome === 'win')}>
    {outcome === 'win'
      ? final
        ? 'Aller chercher le prix'
        : 'Manche suivante'
      : 'Rejouer la manche'}
  </button>
{:else}
  <div class="island-tell" aria-live="polite">
    {#if watched}
      <span class="island-hand" aria-hidden="true"
        >{opponent.gesture === 'Pierre' ? '✊' : opponent.gesture === 'Feuille' ? '✋' : '✌'}</span
      >
      <p>{opponent.tell}</p>
    {:else}
      <p>
        {final
          ? 'Attire son regard sur ta main droite, puis joue de la gauche.'
          : 'Regarde son poing avant qu’il ne termine son geste.'}
      </p>
    {/if}
  </div>
  <div class="island-actions">
    {#if !watched}
      <button class="island-primary" onclick={onWatch}>
        {final ? 'Faire une feinte' : 'Observer sa main'}
      </button>
    {:else}
      {#each gestures as gesture (gesture)}
        <button class="island-primary" onclick={() => onPlay(gesture)}>{gesture}</button>
      {/each}
    {/if}
  </div>
{/if}
