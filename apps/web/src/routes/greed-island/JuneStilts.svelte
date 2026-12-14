<script lang="ts">
  import { tick } from 'svelte'
  import { contestCheckpoint } from './contestCheckpoint'

  let { onWin, onBook, onLeave }: { onWin: () => void; onBook: () => void; onLeave: () => void } =
    $props()

  const surfaces = {
    flat: { name: 'Ligne droite', stride: 3, cost: 1 },
    uneven: { name: 'Pavés irréguliers', stride: 1, cost: 2 },
    bend: { name: 'Virage serré', stride: 1, cost: 2 },
  } as const
  const track = [
    'flat',
    'flat',
    'uneven',
    'uneven',
    'flat',
    'flat',
    'uneven',
    'bend',
    'flat',
    'flat',
  ] as const
  const rivalStride = [2, 1, 2, 1, 2, 1]
  const finish = track.length
  const maxBalance = 3
  const checkpoint = contestCheckpoint('june')
  const saved = checkpoint.saved
  let position = $state(saved?.position ?? 0)
  let rivalPosition = $state(saved?.rivalPosition ?? 0)
  let balance = $state(saved?.balance ?? maxBalance)
  let turn = $state(saved?.turn ?? 0)
  let feedback = $state(saved?.feedback ?? '')
  let shortButton = $state<HTMLButtonElement>()
  let retryButton = $state<HTMLButtonElement>()
  let rewardButton = $state<HTMLButtonElement>()
  let surface = $derived(surfaces[track[Math.min(position, finish - 1)]])
  let finished = $derived(position === finish || rivalPosition === finish)
  let won = $derived(position === finish && rivalPosition < finish)

  async function race(action: 'short' | 'long' | 'balance') {
    if (finished) return
    const { stride, cost } = surface

    if (action === 'short') {
      position += 1
      feedback = 'Tu progresses sans perdre l’équilibre.'
    } else if (action === 'balance') {
      balance = Math.min(maxBalance, balance + 2)
      feedback = 'Tu stabilises tes échasses. Ton adversaire continue.'
    } else if (balance >= cost) {
      position = Math.min(finish, position + stride)
      balance -= cost
      feedback = 'Tu allonges le pas et progresses.'
    } else {
      balance = 1
      feedback = 'Tu trébuches et tu perds ce tour. Tu reprends appui sur tes échasses.'
    }

    rivalPosition = Math.min(finish, rivalPosition + rivalStride[turn % rivalStride.length])
    turn += 1
    if (won) onWin()
    if (!finished) return

    await tick()
    if (won) rewardButton?.focus()
    else retryButton?.focus()
  }

  async function retry() {
    position = 0
    rivalPosition = 0
    balance = maxBalance
    turn = 0
    feedback = ''
    await tick()
    shortButton?.focus()
  }
  $effect(() => checkpoint.write({ position, rivalPosition, balance, turn, feedback }))
</script>

<span class="island-marker">15 juin · Concours d’Antokiba</span>
<h2>Course sur échasses de bambou</h2>
<p class="provenance">
  La ligne de juin est masquée dans le premier plan du panneau de l’anime de 2011. Le quiz final en
  montre davantage, mais la lecture « course sur échasses de bambou » reste incertaine.
</p>
<p>
  Franchis la ligne avant ton adversaire. Les grands pas font gagner du terrain en ligne droite et
  coûtent de l’équilibre. Dans les passages difficiles, avance à petits pas ou reprends ton
  équilibre.
</p>

<div class="stilt-board" role="status">
  <div class="stilt-track">
    <span>Tes échasses <strong>{position} / {finish}</strong></span>
    <progress max={finish} value={position} aria-label="Ta progression"></progress>
    <span>Échasses adverses <strong>{rivalPosition} / {finish}</strong></span>
    <progress max={finish} value={rivalPosition} aria-label="Progression de l’adversaire"
    ></progress>
  </div>
  {#if feedback}<p>{feedback}</p>{/if}
  {#if won}
    <p>Victoire · Saphir solitaire obtenu. La carte nº 078 a rejoint ton classeur.</p>
  {:else if finished}
    <p>
      {position === finish
        ? 'Égalité. Vous franchissez la ligne au même tour.'
        : 'Défaite. Ton adversaire a franchi la ligne avant toi.'}
    </p>
  {:else}
    <div class="stilt-cues">
      <strong>{surface.name}</strong>
      <span>Équilibre {balance} / {maxBalance}</span>
    </div>
  {/if}
</div>

<div class="stilt-actions">
  {#if won}
    <button class="island-primary" bind:this={rewardButton} onclick={onBook}
      >Voir le Saphir dans le classeur</button
    >
  {:else if finished}
    <button class="island-primary" bind:this={retryButton} onclick={retry}
      >Retenter la course de juin</button
    >
  {:else}
    <button class="island-primary" bind:this={shortButton} onclick={() => race('short')}>
      Avancer à petits pas <span>+1 case</span>
    </button>
    <button class="island-primary" onclick={() => race('long')}>
      Allonger le pas <span
        >+{surface.stride} case{surface.stride === 1 ? '' : 's'} · −{surface.cost} d’équilibre</span
      >
    </button>
    <button class="island-primary" onclick={() => race('balance')}>
      Reprendre l’équilibre <span>+2 d’équilibre</span>
    </button>
  {/if}
  <button class="island-quiet" onclick={onLeave}>Retour au panneau des concours</button>
</div>

<style>
  .provenance {
    font-size: 0.82rem;
  }
  .stilt-board {
    margin: 0.75rem 0;
    padding: 0.65rem 0.8rem;
    border: 1px solid #aa947c;
    border-radius: 0.45rem;
    background: #30272a;
  }
  .stilt-track {
    display: grid;
    grid-template-columns: minmax(8rem, 0.95fr) minmax(0, 1fr);
    align-items: center;
    gap: 0.3rem 0.5rem;
  }
  .stilt-track progress {
    width: 100%;
    accent-color: var(--island-accent);
  }
  .stilt-track progress:last-child {
    accent-color: #b7acb9;
  }
  .stilt-cues,
  .stilt-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.7rem;
  }
  .stilt-cues {
    margin-top: 0.55rem;
  }
  .stilt-board strong {
    color: var(--island-accent);
  }
  .stilt-actions button span {
    display: block;
    font-size: 0.77rem;
    font-weight: normal;
  }
</style>
