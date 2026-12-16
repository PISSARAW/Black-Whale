<script lang="ts">
  import { t } from '$lib/i18n'
  import { arenaTrainingFeedback } from '$lib/arena/training'
  import type { ArenaReplay } from '$lib/arena/replay/types'
  import { stateAtTick } from '$lib/arena/replay/player'
  import { projectFrame, type ReplayPerspective } from '$lib/arena/replay/perspective'
  import { replayShareUrl } from '$lib/arena/replay/share'
  import ArenaReplayCoach from './ArenaReplayCoach.svelte'
  import { untrack } from 'svelte'

  interface Props {
    replay: ArenaReplay
    locale: 'fr' | 'en'
    onResume?: (tick: number) => void
  }

  let { replay, locale, onResume }: Props = $props()
  let tick = $state(untrack(() => replay.ticks))
  let perspective = $state<ReplayPerspective>('player')
  let frame = $derived(projectFrame(stateAtTick(replay, tick), perspective))
  let event = $derived(frame.event)
  const fr = $derived(locale === 'fr')
  const labels = $derived({
    reality: fr ? 'Vue complète' : 'Full view',
    player: fr ? 'Joueur' : 'Player',
    opponent: fr ? 'Adversaire' : 'Opponent',
  })
  const feedback = $derived(event ? arenaTrainingFeedback(event, locale) : null)
  let shareStatus = $state('')

  function seek(by: number) {
    tick = Math.max(0, Math.min(replay.ticks, tick + by))
  }

  async function share() {
    try {
      const url = replayShareUrl(replay, window.location.href)
      await navigator.clipboard.writeText(url)
      shareStatus = locale === 'fr' ? 'Lien copié' : 'Link copied'
    } catch {
      shareStatus = locale === 'fr' ? 'Partage indisponible' : 'Sharing unavailable'
    }
  }
</script>

<section class="replay-panel" aria-label={locale === 'fr' ? 'Replay du duel' : 'Match replay'}>
  <header>
    <strong>{fr ? 'REDIFFUSION' : 'REPLAY'} · {(tick / replay.tickRate).toFixed(1)}s</strong>
    <div>
      {#each ['reality', 'player', 'opponent'] as view (view)}
        <button
          class:active={perspective === view}
          onclick={() => (perspective = view as ReplayPerspective)}
        >
          {labels[view as ReplayPerspective]}
        </button>
      {/each}
    </div>
  </header>
  <input
    type="range"
    min="0"
    max={replay.ticks}
    step="1"
    bind:value={tick}
    aria-label={locale === 'fr' ? 'Position du replay' : 'Replay position'}
  />
  <nav>
    <button onclick={() => seek(-replay.tickRate)}>−1s</button>
    <button onclick={() => seek(-1)}>−1</button>
    <button onclick={() => seek(1)}>+1</button>
    <button onclick={() => seek(replay.tickRate)}>+1s</button>
    <button onclick={share}>{locale === 'fr' ? 'Partager' : 'Share'}</button>
    {#if onResume}
      <button onclick={() => onResume?.(tick)}>{locale === 'fr' ? 'Reprendre' : 'Resume'}</button>
    {/if}
  </nav>
  {#if shareStatus}<output aria-live="polite">{shareStatus}</output>{/if}
  <div class="readings">
    <span
      >{labels.player} · {frame.player.aura === null ? '?' : Math.ceil(frame.player.aura)} aura</span
    >
    <span
      >{labels.opponent} · {frame.opponent.aura === null ? '?' : Math.ceil(frame.opponent.aura)} aura</span
    >
  </div>
  {#if event}
    <p>
      <b
        >{labels[event.attacker]} · {event.technique === 'strike'
          ? fr
            ? 'Frappe'
            : 'Strike'
          : event.technique.toUpperCase()}</b
      >
      · {$t.arena.zone[event.zone]} · {$t.arena.impact[event.impact]}
      {#if event.points > 0}
        · +{event.points}{/if}
    </p>
    {#if feedback}<p>
        {fr
          ? 'Images · préparation / activité / récupération'
          : 'Frames · startup / active / recovery'} · {feedback.data.startup} / {feedback.data
          .active} / {feedback.data.recovery}
      </p>{/if}
  {:else}
    <p>{locale === 'fr' ? 'Aucun échange à cet instant.' : 'No exchange at this moment.'}</p>
  {/if}
  <ArenaReplayCoach {replay} {locale} onSeek={(next) => (tick = next)} {onResume} />
</section>

<style>
  .replay-panel {
    width: min(34rem, 92vw);
    margin: 0.8rem auto;
    padding: 0.8rem;
    border: 1px solid #7bc6d755;
    background: #061116e8;
  }
  header,
  header div,
  nav,
  .readings {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.35rem;
  }
  button {
    border: 1px solid #81c9d755;
    background: #0a171c;
    color: #b9ced3;
    padding: 0.3rem 0.5rem;
    font:
      0.55rem 'IBM Plex Mono',
      monospace;
  }
  button.active {
    border-color: #e3c36d;
    color: #e3c36d;
  }
  input {
    width: 100%;
    margin: 0.65rem 0;
    accent-color: #e3c36d;
  }
  .readings,
  output,
  p {
    margin-top: 0.55rem;
    color: #a9c0c5;
    font:
      0.58rem 'IBM Plex Mono',
      monospace;
  }
  p {
    margin-bottom: 0;
  }
</style>
