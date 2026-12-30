<script lang="ts">
  import type { Desk } from './desk.svelte'
  import Story from './Story.svelte'
  import Icon from '$lib/components/editorial/Icon.svelte'
  let { desk }: { desk: Desk } = $props()
  let origin: [number, number] | undefined
  function move(step: number) {
    desk.view.slide = (desk.view.slide + step + 4) % 4
  }
  function start(e: TouchEvent) {
    const t = e.touches[0]
    origin = e.touches.length === 1 ? [t.clientX, t.clientY] : undefined
  }
  function swipe(e: TouchEvent) {
    if (!origin) return
    const t = e.changedTouches[0]
    const dx = t.clientX - origin[0]
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(t.clientY - origin[1]))
      move(dx < 0 ? 1 : -1)
    origin = undefined
  }
</script>

<section class="df-feature" aria-label={desk.fr ? 'À la une' : 'Top stories'}>
  <div
    class="df-lead"
    role="group"
    aria-labelledby="df-spotlight"
    ontouchstart={start}
    ontouchend={swipe}
    ontouchcancel={() => (origin = undefined)}
  >
    <h2 id="df-spotlight"><Icon name="spark" size={17} />{desk.fr ? 'À la une' : 'Spotlight'}</h2>
    {#if desk.lead}
      {#key desk.lead.path}<Story item={desk.lead} {desk} place="lead" />{/key}
    {/if}
    <div class="df-step">
      <button
        class="df-icon"
        disabled={!desk.ready}
        aria-label={desk.fr ? 'Sujet précédent' : 'Previous story'}
        onclick={() => move(-1)}><Icon name="left" size={17} /></button
      >
      <span class="df-dots">
        {#each [0, 1, 2, 3] as n (n)}<i class:active={desk.view.slide === n}></i>{/each}
      </span>
      <span class="sr-only" aria-live="polite">{desk.view.slide + 1} / 4 · {desk.lead?.title}</span>
      <button
        class="df-icon"
        disabled={!desk.ready}
        aria-label={desk.fr ? 'Sujet suivant' : 'Next story'}
        onclick={() => move(1)}><Icon name="right" size={17} /></button
      >
    </div>
  </div>
  <div class="df-side">
    <h2>{desk.fr ? 'À ne pas manquer' : 'Don’t miss'}</h2>
    {#each desk.side as item (item.path)}<Story {item} {desk} place="side" />{/each}
  </div>
</section>
