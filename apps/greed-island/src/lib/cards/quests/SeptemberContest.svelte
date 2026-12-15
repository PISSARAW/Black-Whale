<script lang="ts">
  import type { Book } from '../book'
  import {
    claimSeptemberPrize,
    newTournament,
    opponentOf,
    playSeptemberRound,
    signs,
    type Sign,
  } from './september'

  let {
    book,
    report,
    onClose,
  }: { book: Book; report: (message: string) => void; onClose: () => void } = $props()
  let match = $state(newTournament())
  let opponent = $derived(opponentOf(match))
  let observed = $state(false)
  let result = $state('')

  function play(move: Sign) {
    const current = match.rival
    result = playSeptemberRound(match, move)
    if (match.rival !== current) observed = false
  }

  function claim() {
    report(claimSeptemberPrize(book, match, Date.now()))
    if (book.quests['083']?.rewardKey) onClose()
  }
</script>

{#if match.won}
  <p>{result}</p>
  <button onclick={claim}>Recevoir l’Épée de vérité</button>
{:else if match.lost}
  <p>{result}</p>
  <button
    onclick={() => {
      match = newTournament()
      result = ''
      observed = false
    }}>Se réinscrire</button
  >
{:else}
  <p>Duel {match.rival + 1}/3 · {opponent?.name} · {match.player}–{match.opponent}</p>
  <button onclick={() => (observed = true)} disabled={observed}>Observer la main</button>
  {#if observed}<p>{opponent.cue}</p>{/if}
  {#if result}<p role="status">{result}</p>{/if}
  {#each signs as sign (sign)}
    <button onclick={() => play(sign)}>{sign}</button>
  {/each}
{/if}
<button onclick={onClose}>Quitter le tournoi</button>
