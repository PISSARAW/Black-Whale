<script lang="ts">
  import { techniques, type IslandNen, type NenControl } from './islandNen'
  import { characterHatsu } from './nenHatsu'

  let {
    state,
    character,
    message,
    onToggle,
    onHatsu,
  }: {
    state: IslandNen
    character: string
    message: string
    onToggle: (control: NenControl) => void
    onHatsu: () => void
  } = $props()

  let hatsu = $derived(characterHatsu(character))
  let active = $derived({
    ren: state.technique.mode === 'ren',
    zetsu: state.technique.mode === 'zetsu',
    gyo: state.technique.gyo,
    in: state.technique.in,
  })
  let stance = $derived(
    state.exhausted
      ? 'Zetsu · épuisement'
      : { ren: 'Ren', zetsu: 'Zetsu', ten: 'Ten' }[state.technique.mode],
  )
</script>

<section class="nen" aria-label="Techniques de Nen">
  <div class="reserve">
    <h2>Nen</h2>
    <output aria-label="État du Nen" aria-live="polite">{stance}</output>
    <meter min="0" max="100" aria-label="Réserve d’aura" value={state.aura}></meter>
    <span aria-hidden="true">{Math.floor(state.aura)} %</span>
  </div>
  <details class="nen-options">
    <summary>Techniques</summary>
    <div class="techniques">
      {#each techniques as technique (technique.id)}
        <button
          type="button"
          aria-pressed={active[technique.id]}
          title={technique.hint}
          onclick={() => onToggle(technique.id)}
        >
          {technique.label} <kbd>{technique.keys}</kbd>
        </button>
      {/each}
      {#if hatsu}
        <button class="hatsu" type="button" aria-label={`Hatsu : ${hatsu.name}`} onclick={onHatsu}>
          {hatsu.name} <kbd>L</kbd>
        </button>
      {/if}
    </div>
  </details>
  <p role="status">{message}</p>
</section>

<style>
  .nen {
    display: grid;
    gap: 0.55rem;
    padding: 12px clamp(12px, 2vw, 21px);
    border-top: 1px solid var(--border);
    background: #192825;
  }

  .reserve {
    display: grid;
    grid-template-columns: auto auto minmax(1.5rem, 1fr) 3rem;
    align-items: center;
    gap: 0.6rem;
    color: #e6decb;
    font-size: 0.76rem;
  }

  h2 {
    margin: 0;
    color: var(--gold);
    font: 400 1.15rem var(--display);
  }

  output {
    padding: 0.2rem 0.4rem;
    border-radius: 4px;
    background: #354b42;
  }

  meter {
    width: 100%;
    height: 0.85rem;
    accent-color: #9bdcca;
  }

  .reserve span {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  summary {
    cursor: pointer;
    color: #e6decb;
    font-size: 0.79rem;
  }

  .techniques {
    margin-top: 0.5rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  button {
    min-height: 44px;
    padding: 0.32rem 0.55rem;
    border: 1px solid #6c8276;
    border-radius: 6px;
    background: #223631;
    color: #e6faf1;
    font-size: 0.79rem;
    cursor: pointer;
  }

  button:hover,
  button[aria-pressed='true'] {
    border-color: #b7ead9;
    background: #34574b;
  }

  .hatsu {
    border-color: #9c8056;
    color: #ffe4ad;
  }

  kbd {
    margin-left: 0.23rem;
    color: #a9cec2;
  }

  p {
    margin: 0;
    min-height: 1.15em;
    color: #cae4d8;
    font-size: 0.79rem;
  }

  @media (pointer: coarse) {
    kbd {
      display: none;
    }
  }
</style>
