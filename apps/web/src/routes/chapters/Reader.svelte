<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import { locale } from '$lib/i18n'
  import { watchBookmarks } from './bookmarks'
  import '$lib/guide/toolbar.css'
  import './reader.css'
  import './index.css'
  import './detail.css'
  import './mobile.css'

  let { children }: { children: Snippet } = $props()
  let scrollY = $state(0)
  onMount(watchBookmarks)
  $effect(() => {
    document.documentElement.lang = $locale
  })
</script>

<svelte:window bind:scrollY />
<div class="chapter-reader guide-toolbar" class:scrolled={scrollY > 24} data-hatsu-pass>
  {@render children()}
</div>
