<script lang="ts">
  import { dialogTrigger } from '$lib/components/navigationDialog'
  import { onDestroy } from 'svelte'
  import { locale, t } from '$lib/i18n'
  import { reconstructionWords } from '$lib/reconstruction/workspaceWords'
  import { Ambience } from '$lib/reconstruction/film/ambience'
  import type { Player, Panel } from '$lib/reconstruction/film/player.svelte'
  import { elapsed } from '$lib/reconstruction/film/itinerary'
  import Icon from './film/Icon.svelte'
  let {
    player: p,
    open,
    outside,
  }: {
    player: Player
    open: (key: Panel) => void
    outside: boolean
  } = $props()
  const fr = $derived($locale === 'fr')
  const sound = new Ambience()
  let unavailable = $state(false)
  const cut = $derived(p.take >= 0)
  const ruler = $derived(p.ruler)
  const trip = $derived(p.trip)
  const size = $derived(trip?.duration ?? (cut ? ruler.length : p.entries.length))
  const back = $derived(
    trip
      ? fr
        ? 'Étape précédente'
        : 'Previous stop'
      : cut
        ? fr
          ? 'Plan précédent'
          : 'Previous shot'
        : $t.reconstruction.previous,
  )
  const next = $derived(
    trip
      ? fr
        ? 'Étape suivante'
        : 'Next stop'
      : cut
        ? fr
          ? 'Plan suivant'
          : 'Next shot'
        : $t.reconstruction.next,
  )
  const current = $derived(
    trip
      ? p.progress * trip.duration
      : cut
        ? ruler.marks[p.take].i + p.progress * p.duration
        : p.index + p.progress,
  )
  const marks = $derived(
    trip
      ? trip.stops.map((step) => ({ i: step.start }))
      : cut
        ? ruler.marks
        : p.entries
            .map(({ chapter }, i) => ({ number: chapter.number, i }))
            .filter(({ number, i }) => !i || number !== p.entries[i - 1].chapter.number),
  )
  $effect(() =>
    sound.update(
      p.audio && p.running && p.mode !== 'walk',
      outside,
      trip ? current : (p.index + p.progress) * 4,
    ),
  )
  onDestroy(() => sound.dispose())
  async function audio() {
    try {
      if (!p.audio) await sound.start()
      p.audio = !p.audio
    } catch {
      unavailable = true
    }
  }
  function seek(e: Event) {
    p.seek(Number((e.currentTarget as HTMLInputElement).value))
  }
</script>

<footer class="reconstruction-transport" data-hatsu-pass>
  <div class="seek" style:--progress={`${(100 * current) / size}%`}>
    <div class="ticks">
      {#each marks as mark (mark.i)}<i style:left={`${(100 * mark.i) / size}%`}></i>{/each}
    </div>
    <div class="track"></div>
    {#if !trip && !cut && (p.first !== 0 || p.last !== size - 1)}<div
        class="loop"
        style:left={`${(100 * p.first) / size}%`}
        style:width={`${(100 * (p.last - p.first + 1)) / size}%`}
      ></div>{/if}
    <input
      type="range"
      min="0"
      max={size}
      step="0.01"
      value={current}
      oninput={seek}
      aria-label={trip
        ? fr
          ? 'Position dans le trajet'
          : 'Trip position'
        : cut
          ? fr
            ? 'Position dans le montage'
            : 'Position in cut'
          : $t.reconstruction.timeline}
      aria-valuetext={trip
        ? elapsed(current) + ' / ' + elapsed(size)
        : cut
          ? `${current.toFixed(1)} / ${size} s`
          : `${p.index + 1} / ${size}`}
    />
  </div>
  <div class="controls">
    <button
      aria-label={back}
      disabled={trip ? p.leg === 0 : cut ? !p.take : !p.index}
      onclick={() => p.step(-1)}><Icon name="prev" /></button
    >
    <button
      class="play"
      aria-label={p.running ? $t.reconstruction.pause : $t.reconstruction.play}
      aria-pressed={p.running}
      title="P"
      onclick={() => p.toggle()}><Icon name={p.running ? 'pause' : 'play'} /></button
    >
    <button
      aria-label={next}
      disabled={trip
        ? p.leg === trip.stops.length - 1
        : cut
          ? p.take === p.shots.length - 1
          : p.index === size - 1}
      onclick={() => p.step(1)}><Icon name="next" /></button
    >
    <button
      class="event-count"
      onclick={dialogTrigger(() => open(trip ? 'branch' : cut ? 'studio' : 'timeline'))}
      aria-label={trip
        ? fr
          ? 'Modifier le trajet'
          : 'Edit trip'
        : cut
          ? fr
            ? 'Ouvrir le montage'
            : 'Open cut'
          : $reconstructionWords.timeline}
      >{#if trip}{elapsed(current)} <span>/ {elapsed(size)}</span>{:else if cut}{Math.floor(
          current,
        )} s <span>/ {size} s</span>{:else}{String(p.index + 1).padStart(3, '0')}
        <span>/ {size}</span>{/if}</button
    >
    {#if p.take >= 0}<button class="exit" onclick={() => p.stopEdit()}
        >{fr ? 'Plan' : 'Shot'} {p.take + 1}/{p.shots.length} ×</button
      >{/if}
    <div class="spacer"></div>
    <button
      aria-label={fr ? 'Lecture inversée' : 'Reverse playback'}
      title={fr ? 'Lecture inversée' : 'Reverse playback'}
      aria-pressed={p.direction === -1}
      onclick={() => {
        p.direction = p.direction === 1 ? -1 : 1
        if (!p.running) p.toggle()
      }}><Icon name="reverse" /></button
    >
    <select aria-label={fr ? 'Vitesse de lecture' : 'Playback speed'} bind:value={p.speed}
      >{#each [0.25, 0.5, 1, 1.5, 2, 4] as rate (rate)}<option value={rate}>{rate}×</option
        >{/each}</select
    >
    <button
      aria-label={fr ? 'Lecture en boucle' : 'Loop playback'}
      aria-pressed={p.loop}
      title={fr ? 'Lecture en boucle' : 'Loop playback'}
      onclick={() => (p.loop = !p.loop)}><Icon name="repeat" /></button
    >
    {#if !cut && !trip}<button
        aria-label={fr ? 'Plage de lecture' : 'Playback range'}
        title={fr ? 'Plage de lecture' : 'Playback range'}
        onclick={dialogTrigger(() => open('playback'))}><Icon name="range" /></button
      >{/if}
    <button
      aria-label={fr ? 'Ambiance sonore' : 'Ambient audio'}
      title={fr ? 'Ambiance sonore' : 'Ambient audio'}
      disabled={unavailable || p.mode === 'walk'}
      aria-pressed={p.audio}
      onclick={audio}><Icon name={p.audio ? 'volume' : 'mute'} /></button
    >
  </div>
</footer>

<style>
  footer {
    background: #0b0f13;
    color: #e3e7e9;
    padding: 0 clamp(14px, 2.4vw, 48px) max(10px, env(safe-area-inset-bottom));
    position: relative;
    z-index: 4;
  }
  .controls {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .spacer {
    flex: 1;
  }
  button,
  select {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 40px;
    height: 40px;
    font-size: 13px;
    font-weight: 550;
    cursor: pointer;
    background: transparent;
    color: inherit;
    border: 0;
    border-radius: 4px;
    font-variant-numeric: tabular-nums;
  }
  select {
    color-scheme: dark;
    padding: 0 6px;
  }
  option {
    background: #11181c;
  }
  button:hover,
  select:hover {
    background: #ffffff13;
  }
  button:disabled {
    opacity: 0.33;
  }
  button[aria-pressed='true'],
  .exit {
    color: var(--gold);
  }
  .play {
    color: #121515 !important;
    background: var(--gold) !important;
    border-radius: 50%;
  }
  .event-count {
    margin-left: 12px;
    gap: 7px;
    font:
      13px ui-monospace,
      monospace;
  }
  .event-count span {
    color: #8e9ba4;
  }
  .seek {
    position: relative;
    height: 34px;
  }
  .ticks,
  .track,
  .loop {
    position: absolute;
    left: 0;
    right: 0;
    top: 15px;
    height: 3px;
    background: #46525b;
  }
  .ticks {
    background: repeating-linear-gradient(90deg, #ffffff32 0 1px, transparent 1px 8px);
    height: 4px;
    top: 7px;
  }
  .ticks i {
    position: absolute;
    width: 1px;
    bottom: 0;
    height: 8px;
    background: #89949a;
  }
  .track {
    background: linear-gradient(to right, var(--gold) var(--progress), #455058 var(--progress));
  }
  .loop {
    height: 3px;
    top: 21px;
    background: var(--gold);
  }
  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    appearance: none;
    cursor: pointer;
    background: transparent;
    margin: 0;
  }
  input::-webkit-slider-thumb {
    appearance: none;
    background: var(--gold);
    height: 15px;
    width: 7px;
    border-radius: 2px;
    box-shadow: 0 0 0 1px #0004;
  }
  input::-moz-range-thumb {
    background: var(--gold);
    border: 0;
    width: 8px;
    height: 14px;
  }
  @media (max-width: 620px) {
    footer {
      padding-inline: 10px;
    }
    .controls {
      gap: 0;
      justify-content: space-between;
    }
    button,
    select {
      min-width: 32px;
      height: 36px;
      font-size: 12px;
    }
    select {
      padding: 0;
      width: 53px;
    }
    .event-count {
      margin: 0 4px;
      font-size: 11px;
      gap: 2px;
    }
    .play {
      min-width: 36px;
    }
    .spacer {
      display: none;
    }
    .exit {
      position: absolute;
      bottom: 100%;
      left: 10px;
      background: #0b0f13;
      padding: 0 7px;
    }
    .event-count span {
      display: none;
    }
  }
  .controls {
    padding-left: max(0px, 52px - clamp(14px, 2.4vw, 48px));
  }
  @media (max-width: 620px) {
    .controls {
      padding-left: 36px;
    }
  }
</style>
