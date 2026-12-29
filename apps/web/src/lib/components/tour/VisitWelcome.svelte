<script lang="ts">
  import { VISIT_MODES, type VisitMode } from '$lib/tour/visitPreferences.svelte'
  import { visitWords } from '$lib/tour/visitWords'
  import { tourWords } from '$lib/tour/workspaceWords'
  import WalkIcon from './WalkIcon.svelte'
  let { choose, close }: { choose: (mode: VisitMode) => void; close: () => void } = $props()
  let panel: HTMLElement
  function outside(e: PointerEvent) {
    if (e.target instanceof Node && !panel.contains(e.target)) close()
  }
  function dismiss(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      close()
    } else if (/^(Key[WASDQZ]|Arrow)/.test(e.code)) close()
  }
</script>

<svelte:document onpointerdowncapture={outside} onkeydowncapture={dismiss} />
<section class="welcome" bind:this={panel} aria-label={$visitWords.welcome}>
  <header>
    <h2>{$visitWords.welcome}</h2>
    <button aria-label={$tourWords.close} onclick={close}><WalkIcon name="close" /></button>
  </header>
  <div>
    {#each VISIT_MODES as mode (mode)}
      <button
        onclick={() => choose(mode)}
        title={$visitWords.descriptions[mode]}
        aria-describedby={'visit-info-' + mode}
      >
        <WalkIcon name={mode} /><span>{$visitWords[mode]}</span><span
          id={'visit-info-' + mode}
          hidden>{$visitWords.descriptions[mode]}</span
        >
      </button>
    {/each}
  </div>
</section>

<style>
  .welcome {
    position: absolute;
    z-index: 5;
    pointer-events: auto;
    top: calc(100% + 100px);
    left: 50%;
    transform: translateX(-50%);
    width: min(590px, calc(100vw - 28px));
    background: #0d1419f5;
    box-shadow: 0 12px 48px #0006;
    color: #fffbf0;
    border: 1px solid #ffffff30;
    border-radius: 20px;
    padding: 8px 14px 14px;
  }
  header,
  button {
    display: flex;
    align-items: center;
  }
  header {
    justify-content: space-between;
    margin-bottom: 4px;
  }
  h2 {
    font-size: 17px;
    font-weight: 600;
    line-height: 1.2;
    padding-inline-start: 5px;
  }
  button {
    cursor: pointer;
    min-height: 44px;
    min-width: 44px;
    justify-content: center;
    border-radius: 12px;
  }
  div {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 5px;
  }
  div button {
    flex-direction: column;
    gap: 8px;
    background: #ffffff0b;
    border: 1px solid #ffffff14;
    font-size: 13px;
    font-weight: 500;
    min-height: 76px;
    color: #ffdb8d;
  }
  span {
    color: #fffaf0;
  }
  button:hover,
  button:focus-visible {
    background: #ffdb8d26;
    border-color: #ffdb8da8;
  }
  @media (max-width: 660px) and (min-height: 501px) {
    .welcome {
      max-width: 380px;
      top: clamp(128px, 31dvh, 278px);
      padding: 6px 11px 11px;
    }
    div {
      grid-template-columns: 1fr 1fr;
    }
    div button {
      flex-direction: row;
      justify-content: start;
      padding: 0 7px;
      min-height: 48px;
      gap: 6px;
      font-size: 12px;
    }
    div button:last-child {
      grid-column: span 2;
      justify-content: center;
    }
    h2 {
      font-size: 15px;
    }
  }
  @media (max-height: 500px) {
    .welcome {
      top: calc(100% + 65px);
      padding: 4px 8px 8px;
    }
    div button {
      min-height: 56px;
      font-size: 12px;
      gap: 3px;
    }
  }
</style>
