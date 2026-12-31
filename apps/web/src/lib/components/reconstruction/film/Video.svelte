<script lang="ts">
  import { onDestroy, onMount } from 'svelte'
  import { format, type Clip } from '$lib/earth/cinema/capture'
  import { reader } from '$lib/reconstruction/film/reader'
  import type { Player } from '$lib/reconstruction/film/player.svelte'
  let { player, fr, busy = $bindable() }: { player: Player; fr: boolean; busy: boolean } = $props()
  const source = reader()
  let available = $state(false),
    height = $state(720),
    progress = $state(0)
  let result = $state.raw<Clip>(),
    error = $state('')
  let task: AbortController | undefined
  onMount(() => {
    available = !!format() && typeof HTMLCanvasElement.prototype.captureStream === 'function'
  })
  function clear() {
    if (result) URL.revokeObjectURL(result.url)
    result = undefined
  }
  onDestroy(() => {
    task?.abort()
    clear()
  })
  $effect(() => {
    if (player.shots) return () => clear()
  })
  async function run() {
    clear()
    error = ''
    busy = true
    progress = 0
    const own = new AbortController()
    task = own
    try {
      const { makeMovie } = await import('$lib/reconstruction/film/movie')
      const clip = await makeMovie(player, source, {
        height,
        signal: own.signal,
        progress: (n) => (progress = n),
      })
      if (own.signal.aborted) URL.revokeObjectURL(clip.url)
      else result = clip
    } catch {
      if (!own.signal.aborted)
        error = fr
          ? 'Export interrompu. Gardez cet onglet ouvert et vérifiez les points de vue du montage.'
          : 'Export interrupted. Keep the tab visible and check shot perspectives.'
    } finally {
      busy = false
    }
  }
</script>

{#if available}
  <div class="row">
    {#if busy}
      <progress value={progress} max="1" aria-label={fr ? 'Export vidéo' : 'Video export'}
      ></progress>
      <span>{Math.floor(progress * 100)} %</span>
      <button onclick={() => task?.abort()}>{fr ? 'Annuler' : 'Cancel'}</button>
    {:else}
      <select aria-label={fr ? 'Définition vidéo' : 'Resolution'} bind:value={height}>
        <option value={720}>HD · 720p</option><option value={1080}>Full HD · 1080p</option>
      </select>
      <button onclick={run}>{fr ? 'Exporter la vidéo' : 'Export video'}</button>
    {/if}
  </div>
  {#if result}
    <video src={result.url} muted controls playsinline></video>
    <a href={result.url} download={'Black-Whale.' + result.extension}
      >{fr ? 'Télécharger' : 'Download'} · {result.extension.toUpperCase()}</a
    >
  {:else}
    <small
      >{fr
        ? 'Image seule, sans menus. Laissez le montage défiler dans cet onglet.'
        : 'Silent video without menus. Keep this tab visible until the cut ends.'}</small
    >
  {/if}
  {#if error}<p role="alert">{error}</p>{/if}
{:else}<small
    >{fr
      ? 'Capture vidéo indisponible sur ce navigateur.'
      : 'Video recording is unavailable in this browser.'}</small
  >{/if}

<style>
  .row span {
    min-width: 5ch;
    font-variant-numeric: tabular-nums;
    text-align: end;
    white-space: nowrap;
  }
  video,
  progress {
    width: 100%;
    min-width: 0;
    accent-color: var(--gold);
  }
</style>
