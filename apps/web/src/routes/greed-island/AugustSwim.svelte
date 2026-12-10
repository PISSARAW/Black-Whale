<script lang="ts">
  import { tick } from 'svelte'
  import { contestCheckpoint } from './contestCheckpoint'

  let { onWin, onBook, onLeave }: { onWin: () => void; onBook: () => void; onLeave: () => void } =
    $props()

  type Action = 'dive' | 'glide' | 'swim' | 'turn'
  type Phase = 'start' | 'streamline' | 'stroke' | 'wall'
  type Move = { advance: number; streamlined?: true; feedback: string }

  const length = 25
  const finish = length * 2
  const rivalPace = [5, 7, 5, 7, 4, 7, 6, 6, 6]
  const swim = { advance: 6, feedback: 'Tu avances dans ton couloir.' }
  const moves: Record<Phase, Partial<Record<Action, Move>>> = {
    start: {
      dive: { advance: 5, streamlined: true, feedback: 'Ton plongeon te lance dans ton couloir.' },
    },
    streamline: {
      glide: { advance: 8, feedback: 'Tu profites de ta vitesse en coulée.' },
      swim,
    },
    stroke: { swim },
    wall: {
      turn: {
        advance: 5,
        streamlined: true,
        feedback: 'Tu vires et repars en poussant sur le mur.',
      },
    },
  }
  const cues: Record<Phase, string> = {
    start: 'Le départ est donné. Tu es encore sur le plot.',
    streamline: 'Tu as de l’élan. Profite de la coulée.',
    stroke: 'Tu as perdu ton élan. Reprends tes mouvements de nage.',
    wall: 'Tu es au mur des 25 mètres. Vire pour repartir.',
  }

  const checkpoint = contestCheckpoint('august')
  const saved = checkpoint.saved
  let distance = $state(saved?.distance ?? 0)
  let rivalDistance = $state(saved?.rivalDistance ?? 0)
  let turnNumber = $state(saved?.turnNumber ?? 0)
  let streamlined = $state(saved?.streamlined ?? false)
  let feedback = $state(saved?.feedback ?? '')
  let diveButton = $state<HTMLButtonElement>()
  let retryButton = $state<HTMLButtonElement>()
  let rewardButton = $state<HTMLButtonElement>()
  let phase: Phase = $derived(
    distance === 0 ? 'start' : distance === length ? 'wall' : streamlined ? 'streamline' : 'stroke',
  )
  let won = $derived(distance === finish && rivalDistance < finish)
  let finished = $derived(distance === finish || rivalDistance === finish)

  function poolPosition(progress: number) {
    return (Math.min(progress, finish - progress) / length) * 100 + '%'
  }

  async function race(action: Action) {
    if (finished) return

    const move = moves[phase][action]
    if (move) {
      const wall = distance < length ? length : finish
      distance = Math.min(wall, distance + move.advance)
      streamlined = move.streamlined === true
      feedback = move.feedback
    } else {
      feedback = 'Ce mouvement arrive au mauvais moment. Ton adversaire avance.'
    }

    rivalDistance = Math.min(finish, rivalDistance + rivalPace[turnNumber % rivalPace.length])
    turnNumber += 1
    if (won) onWin()
    if (!finished) return
    await tick()
    if (won) rewardButton?.focus()
    else retryButton?.focus()
  }

  async function retry() {
    distance = 0
    rivalDistance = 0
    turnNumber = 0
    streamlined = false
    feedback = ''
    await tick()
    diveButton?.focus()
  }
  $effect(() => checkpoint.write({ distance, rivalDistance, turnNumber, streamlined, feedback }))
</script>

<span class="island-marker">15 août · Concours d’Antokiba</span>
<h2>Course de natation</h2>
<p class="provenance">
  La natation et son prix figurent sur le panneau de l’anime de 2011. Le format de la course est
  propre à la démo.
</p>
<p>
  Termine les 50 mètres avant ton adversaire. Plonge, profite de la coulée, puis nage jusqu’au mur.
  Vire et pousse pour repartir vers la ligne d’arrivée.
</p>

<div class="swim-board" role="status">
  <div class="pool" aria-hidden="true">
    <div class="pool-lane"><span style:left={poolPosition(distance)}></span></div>
    <div class="pool-lane"><span style:left={poolPosition(rivalDistance)}></span></div>
  </div>
  <div class="swim-times">
    <span>Ton parcours <strong>{distance} / {finish} m</strong></span>
    <span>Parcours adverse <strong>{rivalDistance} / {finish} m</strong></span>
  </div>
  {#if feedback}<p>{feedback}</p>{/if}
  {#if won}
    <p>Victoire · Télécommande capricieuse obtenue. La carte nº 028 a rejoint ton classeur.</p>
  {:else if finished}
    <p>
      {distance === finish
        ? 'Égalité. Vous touchez la ligne d’arrivée au même tour.'
        : 'Défaite. Ton adversaire a terminé le premier.'}
    </p>
  {:else}
    <p id="swim-cue">{cues[phase]}</p>
  {/if}
</div>

<div class="swim-actions">
  {#if won}
    <button class="island-primary" bind:this={rewardButton} onclick={onBook}
      >Voir la Télécommande dans le classeur</button
    >
  {:else if finished}
    <button class="island-primary" bind:this={retryButton} onclick={retry}
      >Retenter la course de natation</button
    >
  {:else}
    <button
      class="island-primary"
      aria-describedby="swim-cue"
      bind:this={diveButton}
      onclick={() => race('dive')}>Plonger au départ</button
    >
    <button class="island-primary" aria-describedby="swim-cue" onclick={() => race('glide')}
      >Glisser en coulée</button
    >
    <button class="island-primary" aria-describedby="swim-cue" onclick={() => race('swim')}
      >Nager vers le mur</button
    >
    <button class="island-primary" aria-describedby="swim-cue" onclick={() => race('turn')}
      >Virer et pousser</button
    >
  {/if}
  <button class="island-quiet" onclick={onLeave}>Retour au panneau des concours</button>
</div>

<style>
  .provenance {
    font-size: 0.82rem;
  }
  .swim-board {
    margin: 0.75rem 0;
    padding: 0.65rem 0.8rem;
    border: 1px solid #aa947c;
    border-radius: 0.45rem;
    background: #232d3b;
  }
  .pool {
    margin: 0.25rem 0 0.65rem;
    padding-inline: 0.55rem;
    border-radius: 0.3rem;
    background: #37647c;
  }
  .pool-lane {
    position: relative;
    height: 1.15rem;
    border-inline: 1px solid #a4c4d6;
  }
  .pool-lane + .pool-lane {
    border-top: 1px dashed #cfe4ee;
  }
  .pool-lane span {
    position: absolute;
    top: 50%;
    width: 0.68rem;
    height: 0.68rem;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background: var(--island-accent);
  }
  .pool-lane + .pool-lane span {
    background: #e1e9fa;
  }
  .swim-times,
  .swim-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.7rem;
  }
  .swim-times strong {
    color: var(--island-accent);
  }
</style>
