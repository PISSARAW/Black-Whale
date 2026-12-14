<script lang="ts">
  import { onMount } from 'svelte'
  import { antokibaContests } from './antokibaContests'
  import type { PlayableContest } from './course'
  import PrizeCardPicker from './PrizeCardPicker.svelte'

  let {
    target,
    onCast,
    onBack,
  }: {
    target: PlayableContest | null
    onCast: (contest: PlayableContest) => void
    onBack: () => void
  } = $props()

  let event = $derived(antokibaContests.find((contest) => contest.playable === target))
  let heading: HTMLHeadingElement

  onMount(() => heading.focus({ preventScroll: true }))
</script>

<h2 bind:this={heading} tabindex="-1">Guide</h2>

{#if event}
  <article aria-live="polite">
    <h3>{event.prize}</h3>
    <dl>
      <dt>Emplacement d’obtention</dt>
      <dd>Antokiba · {target === 'september' ? 'Place du tournoi' : 'Panneau des concours'}</dd>
      <dt>Concours</dt>
      <dd>{event.month} · {event.contest}</dd>
    </dl>
    <p>Au panneau d’Antokiba, ouvre les concours mensuels et sélectionne l’épreuve indiquée.</p>
  </article>
{:else}
  <p>Choisis un prix pour savoir où le chercher. Guide sera consommé au lancement.</p>
  <PrizeCardPicker label="Prix à localiser" action="Localiser le prix" onSelect={onCast} />
{/if}
<button class="island-quiet" onclick={onBack}
  >{event ? 'Retour aux cartes' : 'Annuler le repérage'}</button
>
