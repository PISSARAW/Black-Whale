<script lang="ts">
  import { onMount } from 'svelte'
  import { videoType, type Framing } from '$lib/fighting/replayVideo'
  import type { ReplayDirector } from '$lib/fighting/replayDirector'
  export let director: ReplayDirector
  export let canRecord: boolean
  export let language: 'fr' | 'en'
  export let resume: () => void
  let shot = { ...director.shot },
    seconds = 15,
    format = ''
  $: fr = language === 'fr'

  onMount(() => {
    format = videoType()
  })
  function preview(canvas: HTMLCanvasElement, value: Framing) {
    let binding = director.preview(canvas, value)
    return {
      update(next: Framing) {
        binding = director.preview(canvas, next)
      },
      destroy() {
        binding.destroy()
      },
    }
  }
  function record() {
    if (!canRecord || !director.start(seconds)) return

    resume()
  }
</script>

<section aria-label={fr ? 'Mode réalisateur' : 'Director mode'}>
  <h3>{fr ? 'Mode réalisateur' : 'Director mode'}</h3>
  {#if format}
    <div class="studio">
      <canvas use:preview={shot} aria-label={fr ? 'Aperçu du cadrage' : 'Framing preview'}></canvas>
      <div class="settings">
        <label
          >{fr ? 'Cadre' : 'Frame'}<select bind:value={shot.vertical}>
            <option value={false}>16:9 · 1280 × 720</option>
            <option value={true}>9:16 · 720 × 1280</option>
          </select></label
        >
        <label
          >Zoom · {shot.zoom.toFixed(1)}×<input
            type="range"
            min="1"
            max="2"
            step="0.1"
            bind:value={shot.zoom}
          /></label
        >
        <label
          >{fr ? 'Position horizontale' : 'Horizontal focus'}<input
            type="range"
            min="0"
            max="1"
            step="0.01"
            bind:value={shot.focus}
          /></label
        >
        <label
          >{fr ? 'Durée maximale' : 'Maximum length'}<select bind:value={seconds}>
            {#each [5, 15, 30, 60] as limit (limit)}<option value={limit}>{limit} s</option>{/each}
          </select></label
        >
      </div>
    </div>
    <p>
      {fr
        ? 'Choisis le départ et la vitesse dans le replay. La capture locale sans son ni interface s’arrête à la pause ou à la fin de la lecture.'
        : 'Set the start and speed in the replay. Silent local capture excludes the interface and stops on pause or at the end of playback.'}
    </p>
    <button
      type="button"
      disabled={!$director.ready || $director.phase === 'saving' || !canRecord}
      onclick={record}
    >
      {fr ? 'Enregistrer depuis ce point' : 'Record from here'}</button
    >
    {#if $director.phase === 'saving'}<span role="status">{fr ? 'Finalisation…' : 'Saving…'}</span
      >{/if}
    {#if $director.phase === 'error'}<p role="alert">
        {fr ? 'Échec de la capture.' : 'Capture failed.'}
      </p>{/if}
    {#if $director.take && $director.phase !== 'saving'}
      <a href={$director.take.url} download={'clash-replay.' + $director.take.extension}
        >{fr ? 'Télécharger la dernière vidéo' : 'Download last video'} · {$director.take.extension.toUpperCase()}</a
      >
      <p>
        {fr
          ? 'Télécharge la vidéo avant une nouvelle capture ou de quitter le combat.'
          : 'Download before another take or leaving the battle.'}
      </p>
    {/if}
  {:else}<p>
      {fr
        ? 'Ce navigateur ne permet pas l’export vidéo local.'
        : 'Local video export is unavailable in this browser.'}
    </p>{/if}
</section>

<style>
  section {
    padding: 1rem;
    border: 1px solid #53667e;
    background: #101b2c;
    color: #e3efff;
    border-radius: 0.6rem;
    overflow-wrap: anywhere;
  }
  h3 {
    margin: 0 0 0.8rem;
  }
  .studio {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: 1rem;
    align-items: center;
  }
  canvas {
    width: 100%;
    height: 13rem;
    object-fit: contain;
    background: #070e17;
  }
  .settings,
  label {
    display: grid;
    gap: 0.45rem;
    min-width: 0;
  }
  input,
  select {
    width: 100%;
    min-width: 0;
    accent-color: #6bf1dd;
  }
  select,
  button,
  a {
    font: inherit;
    padding: 0.45rem;
    background: #253852;
    color: inherit;
    border: 1px solid #708bad;
    border-radius: 0.3rem;
  }
  button,
  a {
    display: inline-block;
    margin: 0.3rem 0.4rem 0.3rem 0;
    cursor: pointer;
  }
  button {
    background: #84e4d7;
    color: #091720;
    font-weight: 700;
  }
  button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  p {
    line-height: 1.45;
    font-size: 0.9rem;
  }
</style>
