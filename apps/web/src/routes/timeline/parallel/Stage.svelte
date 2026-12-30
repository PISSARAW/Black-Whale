<script lang="ts">
  import { link } from '$lib/i18n'
  import { base } from '$app/paths'
  import { onMount } from 'svelte'
  import Icon from '$lib/components/ship/ShipIcon.svelte'
  import { parallelCopy } from '$lib/reading/parallelCopy'
  import { readingCopy } from '$lib/reading/copy'
  import type { Desk } from './desk.svelte'
  import { moment } from './score'
  import Room from './Room.svelte'
  let { desk }: { desk: Desk } = $props()
  const fr = $derived(desk.fr),
    copy = $derived(parallelCopy[fr ? 'fr' : 'en']),
    reading = $derived(readingCopy[fr ? 'fr' : 'en'])
  const current = $derived(desk.active)
  const shot = $derived(desk.preview ?? current)
  const sea = $derived(shot?.code === '359.2')
  let chapter = $state(0),
    reduced = $state(true)
  let start = $derived(chapter || desk.data.chapter)
  onMount(() => {
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  const heading = $derived(shot?.name ?? '')
  const compact = $derived(heading.length > 56)
  function summary(text: string) {
    if (text.length < 173) return text
    const parts = text.match(/^.{36,162}?[.!?](?=\s)/u)
    return parts?.[0] ?? text.slice(0, 157).replace(/\s+\S*$/, '') + '…'
  }
  function swipe(node: HTMLElement) {
    let x = 0,
      y = 0
    function down(e: TouchEvent) {
      x = e.touches[0]!.clientX
      y = e.touches[0]!.clientY
    }
    function end(e: TouchEvent) {
      const t = e.changedTouches[0]!
      if (desk.inspect || Math.abs(t.clientY - y) > 48) return
      if (Math.abs(t.clientX - x) > 62) desk.step(t.clientX < x ? 1 : -1)
    }
    node.addEventListener('touchstart', down, { passive: true })
    node.addEventListener('touchend', end)
    return {
      destroy() {
        node.removeEventListener('touchstart', down)
        node.removeEventListener('touchend', end)
      },
    }
  }
</script>

<section class="screen" class:inspect={desk.inspect} class:sea use:swipe>
  {#if shot}
    <div class="picture">
      {#key shot.image}
        <img src={base + shot.image} alt="" decoding="async" fetchpriority="high" />
      {/key}
      {#if sea && !reduced && !desk.preview}
        <video
          src={base + '/voyage/la-traversee-boucle.mp4'}
          aria-hidden="true"
          muted
          playsinline
          loop
          autoplay
        ></video>
      {/if}
      {#if current}<Room {desk} entry={current} />{/if}
    </div>
  {/if}
  <div class="shade"></div>
  <div class="captionbar">
    <a href={$link('/timeline')}>{fr ? 'Chronologie' : 'Timeline'}</a><span>/</span>
    <h1>{copy.title}</h1>
    <form action={$link('/timeline/parallel')} method="get">
      <label
        ><span class="wide">{fr ? 'Lu jusqu’au chapitre' : 'Read through chapter'}</span><span
          class="narrow">Ch.</span
        >
        {start}
        <svg width="12" height="9" viewBox="0 0 12 9" aria-hidden="true"
          ><path d="m1 2 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.25" /></svg
        >
        <select
          aria-label={reading.chapter}
          name="chapter"
          disabled={!desk.ready}
          value={start}
          onchange={(e) => (chapter = Number(e.currentTarget.value))}
        >
          {#if desk.data.chapter < 340}<option value={desk.data.chapter}
              >{reading.before(340)}</option
            >{/if}
          {#each desk.data.options as n (n)}<option value={n}>{reading.chapterName} {n}</option
            >{/each}
        </select>
      </label>
      {#if start !== desk.data.chapter}<button type="submit" aria-label={copy.show}
          >{fr ? 'Afficher' : 'Show'} →</button
        >{/if}
    </form>
  </div>
  {#if shot}
    <div class="legend" class:compact>
      <div class="place">
        {#if desk.preview}<span>{fr ? 'Aperçu' : 'Preview'}</span><i></i>{/if}
        <span>{reading.chapterName} {shot.number}</span>
        {#if shot.time.day}<i></i>{moment(shot, fr)}{/if}
      </div>
      <h2><button onclick={() => desk.open('detail')}>{heading}</button></h2>
      <p>{summary(shot.text)}</p>
      <div class="story-links">
        <button onclick={() => desk.open('detail')}
          ><Icon name="guide" />{fr ? 'Lire la scène' : 'Read scene'}</button
        >
        {#if shot.number >= 358}
          <a href={$link(shot.ship)}
            ><Icon name="place" />{shot.where || (fr ? 'Voir sur le navire' : 'Show on ship')} ↗</a
          >
        {:else}<a href={$link('/earth?chapter=' + shot.issue)}>Hunter Earth ↗</a>{/if}
      </div>
    </div>
  {:else}
    <div class="legend">
      <h2>
        {desk.data.scenes.length
          ? fr
            ? 'Aucune scène'
            : 'No matching scene'
          : fr
            ? 'Avant le départ'
            : 'Before departure'}
      </h2>
      {#if desk.data.scenes.length}<button onclick={() => desk.reset()}
          >{fr ? 'Rétablir les pistes' : 'Reset tracks'} ↗</button
        >
      {:else}<p>{reading.empty(340)}</p>{/if}
    </div>
  {/if}
</section>
