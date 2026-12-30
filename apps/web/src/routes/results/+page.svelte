<script lang="ts">
  import { locale } from '$lib/i18n'
  import { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import { onDestroy } from 'svelte'
  import type { PageData } from './$types'
  import Saloon from './Saloon.svelte'
  import './style.css'
  import './mobile.css'
  let { data }: { data: PageData } = $props()
  const fs = new Fullscreen()
  $effect(() => fs.watch())
  onDestroy(() => {
    if (fs.immersive) fs.leave()
  })
</script>

<svelte:head>
  <title
    >{data.query ? data.query + ' · ' : ''}{$locale === 'fr'
      ? 'Assistant de lecture'
      : 'Reading assistant'} · Black Whale</title
  >
  <meta name="robots" content="noindex" />
</svelte:head>
<svelte:window
  onkeydown={(e) => {
    if (e.key === 'Escape' && fs.immersive) void fs.toggle()
  }}
/>
<div class="sillage" class:expanded={fs.immersive} data-hatsu-pass>
  {#key $locale + '-' + data.readingLimit + '-' + data.decks.length}
    <Saloon {data} full={fs.immersive} toggle={() => void fs.toggle()} />
  {/key}
</div>
