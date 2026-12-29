<script lang="ts">
  import { visitWalk } from '$lib/tour/visitWalk.svelte'
  import { viewpointUrl } from '$lib/tour/pageNavigation'
  import { walkWords } from '$lib/tour/walkWords'
  import WalkIcon from './WalkIcon.svelte'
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
  const walk = visitWalk()
  let drawer = $state<HTMLDetailsElement>()
  const chapters = $derived([...new Set(log.stops.map((stop) => stop.chapter))])
  function outside(event: PointerEvent) {
    if (expanded && event.target instanceof Node && !drawer?.contains(event.target))
      expanded = false
  }
  function escape(event: KeyboardEvent) {
    if (!expanded || event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    expanded = false
    drawer?.querySelector('summary')?.focus()
  }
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
      walk?.cancel()
      const pose = walk?.pose()
      const url = pose
        ? viewpointUrl({ current: $page.url, spaceId: pose.space, tierId: '', pose })
        : $page.url
      await goto(voyageHref(url, stop.id), {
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

<svelte:document
  onvisibilitychange={() => (hidden = document.hidden)}
  onpointerdown={outside}
  onkeydown={escape}
/>
<details bind:this={drawer} bind:open={expanded}>
  <summary
    aria-label={text[0] + ' · ' + $walkWords.chapter + ' ' + current.chapter}
    title={text[0]}
  >
    <WalkIcon name="clock" /><strong>{$walkWords.short} {current.chapter}</strong>
  </summary>
  {#if expanded}
    <section>
      <header>
        <strong>{text[0]}</strong><span class="index">{log.index + 1} / {log.stops.length}</span>
      </header>
      <div class="strip" aria-busy={busy}>
        <select
          aria-label={$walkWords.chapter}
          value={current.chapter}
          disabled={busy}
          onchange={(e) =>
            void jump(log.stops.findIndex((s) => s.chapter === Number(e.currentTarget.value)))}
        >
          {#each chapters as chapter (chapter)}<option value={chapter}
              >{$walkWords.chapter} {chapter}</option
            >{/each}
        </select>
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
          <button disabled={busy || last} onclick={() => void jump(log.index + 1)}>{text[3]}</button
          >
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
    </section>
  {/if}
</details>

<style>
  summary,
  button,
  select {
    cursor: pointer;
    min-height: 44px;
  }
  summary {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-width: 44px;
    padding-inline: 12px;
    white-space: nowrap;
    border-radius: 11px;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary:hover,
  details[open] summary {
    background: #ffffff18;
  }
  section {
    position: absolute;
    inset: auto 0 auto auto;
    top: calc(100% + 6px);
    padding: 16px;
    width: min(440px, calc(100vw - 24px));
    max-height: calc(100dvh - 90px);
    overflow: auto;
    background: #101518fa;
    box-shadow: 0 12px 30px #0006;
    color: #fffcf3;
    border: 1px solid #ffffff24;
    border-radius: 15px;
  }
  header,
  .strip,
  nav,
  .facts {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  header {
    justify-content: space-between;
    margin-bottom: 12px;
    font-size: 15px;
  }
  .index,
  .facts {
    color: #c6c6c0;
    font-size: 12px;
  }
  .strip {
    flex-direction: column;
    align-items: stretch;
  }
  .facts {
    flex-wrap: wrap;
    gap: 4px 14px;
    margin-top: 12px;
  }
  select,
  button {
    background: #080b0f;
    border: 1px solid #ffffff29;
    color: inherit;
    border-radius: 8px;
    padding: 8px;
    font-size: 13px;
  }
  select {
    min-width: 0;
    width: 100%;
    text-overflow: ellipsis;
  }
  button {
    flex: 1;
  }
  button:disabled {
    opacity: 0.45;
  }
  .play {
    background: #efd082;
    color: #16130c;
    font-weight: 600;
  }
  @media (max-width: 980px) {
    summary strong {
      display: none;
    }
    summary {
      padding: 0;
    }
  }
  @media (max-width: 600px) {
    section {
      position: fixed;
      inset: calc(123px + env(safe-area-inset-top)) 10px auto auto;
      max-height: calc(100dvh - 136px);
      width: calc(100vw - 20px);
    }
  }
</style>
