<script lang="ts">
  import ControlIcon from './ControlIcon.svelte'
  import type { Stop } from './model'
  let {
    current,
    index,
    stops,
    fr,
    playing,
    play,
    seek,
    scrub,
    progress,
    speed = $bindable(),
  }: {
    current: Stop
    index: number
    stops: Stop[]
    fr: boolean
    playing: boolean
    play: () => void
    seek: (s: Stop) => void
    scrub: (value: number) => void
    progress: number
    speed: number
  } = $props()
  let label = $derived(playing ? 'Pause' : fr ? 'Lire le trajet' : 'Play route')
  let end = $derived(stops.length - 1)
  let width = $state(620)
  let step = $derived(Math.max(1, Math.ceil(end / Math.max(1, Math.floor(width / 70)))))
  let preview = $state<number | null>(null)
  let ticks = $derived(
    stops
      .map((s, i) => ({ s, i }))
      .filter(({ i }) => i === end || (!(i % step) && (i === 0 || end - i >= step * 0.65))),
  )
</script>

<div class="player">
  <div class="transport">
    <button
      aria-label={fr ? 'Étape précédente' : 'Previous stop'}
      disabled={!index}
      onclick={() => seek(stops[index - 1])}><ControlIcon name="previous" /></button
    >
    <button class="play" aria-label={label} title={label} disabled={!end} onclick={play}
      ><ControlIcon name={playing ? 'pause' : 'play'} /></button
    >
    <button
      aria-label={fr ? 'Étape suivante' : 'Next stop'}
      disabled={index === end}
      onclick={() => seek(stops[index + 1])}><ControlIcon name="next" /></button
    >
  </div>
  <div
    class="track"
    bind:clientWidth={width}
    style:--progress={(end ? ((index + progress) / end) * 100 : 0) + '%'}
  >
    <div class="rail">
      {#each ticks as { s, i } (i)}
        <span class:reached={i <= index} style:left={(end ? (i / end) * 100 : 0) + '%'}
          ><b>{s.chapter}</b></span
        >
      {/each}
    </div>
    <input
      type="range"
      min="0"
      max={end}
      step="any"
      value={index + progress}
      disabled={!end}
      aria-label={fr ? 'Étape du trajet' : 'Route stop'}
      aria-valuetext={'Ch. ' + current.chapter + ' · ' + current.title}
      onpointermove={(e) =>
        (preview = Math.max(0, Math.min(end, Math.round(((e.offsetX - 8) / width) * end))))}
      onpointerleave={() => (preview = null)}
      oninput={(e) => scrub(e.currentTarget.valueAsNumber)}
      onkeydown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          const target = stops[index + (e.key === 'ArrowRight' ? 1 : -1)]
          if (target) seek(target)
        }
      }}
    />
    {#if preview !== null && stops[preview]}
      <div
        class="preview"
        style:left={Math.min(0.88, Math.max(0.12, preview / (end || 1))) * 100 + '%'}
      >
        Ch. {stops[preview].chapter} · {stops[preview].title}
      </div>
    {/if}
  </div>
  <div class="count">
    <span>{index + 1} / {stops.length}</span>
    <select aria-label={fr ? 'Vitesse de lecture' : 'Playback speed'} bind:value={speed}>
      {#each [0.5, 1, 1.5, 2, 4, 8] as rate (rate)}<option value={rate}>×{rate}</option>{/each}
    </select>
  </div>
</div>

<style>
  .player,
  .transport,
  .count,
  button {
    display: flex;
    align-items: center;
  }
  .player {
    position: relative;
    z-index: 4;
    gap: clamp(2rem, 4vw, 4.2rem);
    padding: 0 var(--edge);
    background: #091820f5;
    border-top: 1px solid #ffffff20;
    box-shadow: 0 -4px 22px #0002;
  }
  .transport,
  .count {
    gap: 0.65rem;
  }
  button {
    height: 38px;
    width: 38px;
    justify-content: center;
    border-radius: 50%;
    color: #e0eaea;
  }
  .play {
    width: 44px;
    height: 44px;
    background: var(--gold);
    color: #11252a;
  }
  button:disabled {
    opacity: 0.33;
  }
  button:enabled:hover {
    background: #ffde9e;
    color: #13232a;
  }
  .track {
    position: relative;
    flex: 1;
    min-width: 0;
    height: 50px;
  }
  .rail {
    position: absolute;
    inset: 14px 0 auto;
    height: 3px;
    border-radius: 3px;
    background: linear-gradient(to right, var(--gold) var(--progress), #45606b var(--progress));
  }
  .rail span,
  .preview {
    position: absolute;
    transform: translateX(-50%);
  }
  .rail span {
    height: 9px;
    width: 9px;
    background: #48606a;
    border-radius: 50%;
    top: -3px;
  }
  .rail b {
    position: absolute;
    top: 17px;
    left: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
    font: 500 0.7rem var(--font-mono);
    color: #b4c6cb;
  }
  .rail .reached {
    background: var(--gold);
  }
  .rail .reached b {
    color: #e5ca95;
  }
  input {
    position: absolute;
    top: 0;
    left: -8px;
    width: calc(100% + 16px);
    height: 32px;
    margin: 0;
    appearance: none;
    background: transparent;
    cursor: pointer;
  }
  input::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    border: 3px solid #ffe3a2;
    border-radius: 50%;
    background: #172a31;
    box-shadow: 0 0 0 4px #ffcf7630;
  }
  input::-moz-range-thumb {
    width: 10px;
    height: 10px;
    border: 3px solid #ffe3a2;
    border-radius: 50%;
    background: #172a31;
  }
  .preview {
    bottom: 105%;
    font-size: 0.77rem;
    white-space: nowrap;
    background: #07151e;
    color: white;
    border: 1px solid #566e77;
    border-radius: 0.6rem;
    padding: 0.55rem 0.8rem;
    pointer-events: none;
  }
  .count {
    font: 500 0.8rem var(--font-mono);
    color: #bad0d4;
  }
  select {
    cursor: pointer;
    color: inherit;
    font: inherit;
    background: #182c35;
    border-radius: 0.65rem;
    padding: 0.55rem;
  }
  @media (max-width: 760px) {
    .player {
      gap: 1.55rem;
      padding: 0 0.55rem;
    }
    .transport {
      gap: 0;
    }
    button {
      width: 32px;
    }
    .play {
      width: 36px;
      height: 36px;
    }
    .count span,
    .preview {
      display: none;
    }
    .count select {
      padding: 0.37rem;
      font-size: 0.73rem;
      width: 54px;
    }
    .rail b {
      font-size: 0.65rem;
    }
  }
</style>
