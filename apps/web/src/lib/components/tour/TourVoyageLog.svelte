<script lang="ts">
  import { page } from '$app/stores'
  import { goto } from '$app/navigation'
  import { arabicWalk, portugueseWalk, spanishWalk, locale } from '$lib/i18n'
  import { logWords, voyageHref, type VoyageLog } from '$lib/tour/voyageLog'
  import type { CastPayload } from '$lib/tour/cast/types'

  let { cast, log, blocked }: { cast: CastPayload; log: VoyageLog; blocked: boolean } = $props()
  const text = $derived(
    logWords[$arabicWalk ? 'ar' : $portugueseWalk ? 'pt' : $spanishWalk ? 'es' : $locale],
  )
  const current = $derived(log.stops[log.index])
  const last = $derived(log.index === log.stops.length - 1)
  let expanded = $state(false)
  let playing = $state(false)
  let busy = $state(false)
  let hidden = $state(false)
  async function jump(index: number, auto = false) {
    const stop = log.stops[index]
    if (!stop || busy) return
    if (!auto) playing = false
    busy = true
    try {
      await goto(voyageHref($page.url, stop.id), {
        keepFocus: true,
        noScroll: true,
        replaceState: auto,
      })
      if ($page.url.searchParams.get('eventId') !== stop.id) playing = false
    } catch {
      playing = false
    } finally {
      busy = false
    }
  }
  $effect(() => {
    if (!expanded || last || hidden || blocked) {
      playing = false
      return
    }
    if (!playing || busy) return
    const next = log.index + 1
    const timer = setTimeout(() => void jump(next, true), 8000)
    return () => clearTimeout(timer)
  })
</script>

<svelte:document onvisibilitychange={() => (hidden = document.hidden)} />
<details bind:open={expanded}>
  <summary>
    <strong>{text[0]}</strong>
    <span class="title">{current.chapter} · {current.title}</span>
    <span class="index">{log.index + 1} / {log.stops.length}</span>
  </summary>
  {#if expanded}
    <div class="strip" aria-busy={busy}>
      <select
        aria-label={text[1]}
        value={log.index}
        disabled={busy}
        onchange={(event) => void jump(Number(event.currentTarget.value))}
      >
        {#each log.stops as stop, i (stop.id)}
          <option value={i}>{stop.chapter} · {stop.title}</option>
        {/each}
      </select>
      <nav aria-label={text[0]}>
        <button disabled={busy || log.index === 0} onclick={() => void jump(log.index - 1)}
          >{text[2]}</button
        >
        <button
          class="play"
          disabled={busy}
          onclick={() => (last ? void jump(0) : (playing = !playing))}
          >{last ? text[10] : playing ? text[5] : text[4]}</button
        >
        <button disabled={busy || last} onclick={() => void jump(log.index + 1)}>{text[3]}</button>
      </nav>
    </div>
    <div class="facts" aria-live="polite">
      {#if log.time}<strong>{log.time}</strong>{/if}
      {#if log.catalogueOnly}<span>{text[9]}</span>{:else}
        <span>{text[6]} · {cast.members.length}</span><span
          >{text[7]} · {cast.auraTraces.length}</span
        >
      {/if}
      <span>{text[8]} · {Object.keys(cast.vestiges).length}</span>
    </div>
  {/if}
</details>

<style>
  details {
    background: #101419;
    border: 1px solid var(--line-default);
    border-radius: 6px;
    margin-block: 0 0.55rem;
    font-size: 0.81rem;
    min-width: 0;
  }
  summary,
  .strip,
  .facts,
  nav {
    display: flex;
    align-items: center;
    gap: 0.65rem;
  }
  summary {
    cursor: pointer;
    min-height: 44px;
    padding: 0.5rem 0.85rem;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  strong,
  .index {
    color: var(--accent-gold-bright);
    flex: none;
  }
  summary::before {
    content: '▸';
    color: var(--accent-gold-bright);
  }
  details[open] summary::before {
    transform: rotate(90deg);
  }
  details[open] .title {
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .title {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }
  .index {
    font-variant-numeric: tabular-nums;
  }
  .strip,
  .facts {
    padding: 0 0.75rem 0.65rem;
  }
  .facts {
    flex-wrap: wrap;
    gap: 0.3rem 1rem;
    color: var(--text-secondary);
  }
  select,
  button {
    background: #080b0f;
    border: 1px solid var(--line-default);
    color: var(--text-primary);
    border-radius: 4px;
    padding: 0.45rem 0.7rem;
    min-height: 44px;
    cursor: pointer;
  }
  select {
    min-width: 0;
    flex: 1;
    width: 100%;
    text-overflow: ellipsis;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .play {
    color: #171410;
    background: #e6c989;
    font-weight: 600;
  }
  @media (max-width: 780px) {
    .strip {
      align-items: stretch;
      flex-direction: column;
    }
    nav {
      gap: 0.35rem;
    }
    button {
      flex: auto;
      padding-inline: 0.35rem;
    }
    summary {
      gap: 0.35rem;
      padding-inline: 0.5rem;
    }
    .facts {
      font-size: 0.73rem;
    }
  }
</style>
