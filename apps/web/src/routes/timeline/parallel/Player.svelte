<script lang="ts">
  import type { Desk } from './desk.svelte'
  import { scales, type Scale } from './score'
  import Icon from '../../theories/workspace/Icon.svelte'
  let { desk }: { desk: Desk } = $props()
  const fr = $derived(desk.fr)
  const play = $derived(desk.playing ? 'Pause' : fr ? 'Lecture' : 'Play')
  const speed = $derived(fr ? 'Vitesse de lecture' : 'Playback speed')
  const earlier = $derived(
    desk.constrained
      ? fr
        ? 'Lien précédent'
        : 'Previous link'
      : fr
        ? 'Scène précédente'
        : 'Previous scene',
  )
  const later = $derived(
    desk.constrained ? (fr ? 'Lien suivant' : 'Next link') : fr ? 'Scène suivante' : 'Next scene',
  )
  function move(n: number) {
    if (desk.constrained) desk.moveLink(n)
    else desk.step(n)
  }
</script>

<div class="transport">
  <div class="scale-picker">
    {#each Object.entries(scales) as [id, names] (id)}
      <button aria-pressed={desk.scale === id} onclick={() => desk.setScale(id as Scale)}
        >{names[desk.lang]}</button
      >
    {/each}
  </div>
  <div class="transport-center">
    <button
      aria-label={earlier}
      title={earlier}
      disabled={!desk.constrained && desk.cursor <= 0}
      onclick={() => move(-1)}
    >
      <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"
        ><path d="M4 3H6V17H4zM16 3 6 10l10 7z" /></svg
      >
    </button>
    <button
      class="run"
      aria-label={play}
      title={play}
      aria-pressed={desk.playing}
      disabled={desk.items.length < 2}
      onclick={() => desk.toggle()}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"
        ><path d={desk.playing ? 'M4 3h4v14H4zm8 0h4v14h-4z' : 'M5 2l13 8L5 18Z'} /></svg
      >
    </button>
    <button
      aria-label={later}
      title={later}
      disabled={!desk.constrained && desk.cursor >= desk.items.length - 1}
      onclick={() => move(1)}
    >
      <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"
        ><path d="M16 3H14V17H16zM4 3l10 7-10 7z" /></svg
      >
    </button>
    <label title={speed}
      >{desk.speed}×<select aria-label={speed} bind:value={desk.speed}
        >{#each [0.5, 1, 1.5, 2, 3] as rate (rate)}<option value={rate}>{rate}×</option
          >{/each}</select
      ></label
    >
  </div>
  <div class="count">
    {#if desk.active}<span>{desk.cursor + 1} / {desk.items.length}</span>{/if}
    {#if desk.related.length}<button
        class="jump-link"
        aria-label={fr ? 'Scènes liées' : 'Linked scenes'}
        onclick={() => desk.open('detail')}
        ><Icon name="shuffle" size={17} /><span>{fr ? 'Scènes liées' : 'Linked scenes'}</span
        ></button
      >{/if}
    {#if !desk.expanded}<a
        href="#parallel-index"
        aria-label={fr ? 'Index des chapitres' : 'Chapter index'}
        onclick={() => desk.stop()}><Icon name="list" size={17} /><span>Index</span></a
      >{/if}
  </div>
</div>
