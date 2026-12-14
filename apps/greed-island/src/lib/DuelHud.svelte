<script lang="ts">
  import type { DuelView } from './duel'
  import type { TourCharacter } from './tourCharacters'

  let {
    view,
    character,
    near,
    onStart,
    onLeave,
    onStrike,
    onGuard,
    onHatsu,
    readsGuard,
    result = '',
  }: {
    view: DuelView
    character: TourCharacter
    near: boolean
    onStart: () => void
    onLeave: () => void
    onStrike: (kind: 'light' | 'heavy') => void
    onGuard: (active: boolean) => void
    onHatsu: () => void
    readsGuard: boolean
    result?: string
  } = $props()
</script>

{#if near || view.phase === 'active'}
  <section class="duel" aria-label={`Duel contre ${view.opponent ?? 'Hanzo'}`}>
    {#if view.phase === 'active'}
      <div class="health">
        <div>
          <label for="player-health">{character.name}</label>
          <meter id="player-health" min="0" max="100" value={view.health}></meter>
        </div>
        <div>
          <label for="hanzo-health">{view.opponent ?? 'Hanzo'}</label>
          <meter id="hanzo-health" min="0" max="100" value={view.opponentHealth}></meter>
        </div>
      </div>
      <p role="status">
        {readsGuard ? `Le Gyô révèle le In de ${view.opponent ?? 'Hanzo'}.` : view.message}
      </p>
      <div class="commands">
        <button type="button" onclick={() => onStrike('light')}>Coup léger <kbd>J</kbd></button>
        <button type="button" onclick={() => onStrike('heavy')}>Coup lourd <kbd>K</kbd></button>
        <button type="button" aria-pressed={view.guarding} onclick={() => onGuard(!view.guarding)}>
          Garde <kbd>Espace</kbd>
        </button>
        <button type="button" onclick={onHatsu}>Hatsu <kbd>L</kbd></button>
        <button class="leave" type="button" onclick={onLeave}>Quitter le duel</button>
      </div>
    {:else}
      <div class="challenge">
        <div>
          <h2>{view.opponent ?? 'Hanzo'}</h2>
          <p role="status">
            {view.message || result || 'Une manche de Clash dans la prairie de Shiso.'}
          </p>
        </div>
        {#if view.opponent !== 'Genthru' || view.phase !== 'won'}<button
            type="button"
            onclick={onStart}
          >
            {view.opponent === 'Genthru'
              ? 'Reprendre le duel contre Genthru'
              : view.phase === 'waiting' && !result
                ? 'Défier Hanzo dans Clash'
                : 'Rejouer le duel dans Clash'}
            {#if !view.opponent}<kbd>E</kbd>{/if}
          </button>{/if}
      </div>
    {/if}
  </section>
{/if}

<style>
  .duel {
    display: grid;
    gap: 0.6rem;
    padding: 0.78rem clamp(0.75rem, 2vw, 1.3rem);
    border-top: 1px solid #6f5c59;
    background: #282626;
  }

  h2 {
    margin: 0 0 0.22rem;
    color: #ffdeb0;
    font: 400 1.15rem var(--display);
  }

  .health {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
    font-size: 0.82rem;
  }

  .health div {
    display: grid;
    gap: 0.3rem;
  }

  meter {
    width: 100%;
    height: 0.85rem;
    accent-color: #e2a568;
  }

  p {
    min-height: 1.15em;
    margin: 0;
    color: #ecdbcf;
    font-size: 0.81rem;
  }

  .commands,
  .challenge {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .challenge {
    justify-content: space-between;
  }

  button {
    min-height: 44px;
    padding: 0.3rem 0.55rem;
    border: 1px solid #957a69;
    border-radius: 6px;
    background: #3a3230;
    color: #ffe4c1;
    font-size: 0.8rem;
    cursor: pointer;
  }

  button:hover,
  button[aria-pressed='true'] {
    border-color: #f3cb93;
    background: #5a4538;
  }

  .leave {
    margin-left: auto;
  }

  kbd {
    padding-inline: 0.18rem;
  }

  @media (pointer: coarse) {
    kbd {
      display: none;
    }
  }
</style>
