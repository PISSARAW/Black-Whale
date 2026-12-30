<script lang="ts">
  import type { Snippet } from 'svelte'
  import '$lib/guide/toolbar.css'
  import './section.css'

  let {
    view,
    children,
  }: {
    view: 'clash' | 'fighter' | 'knowledge' | 'investigation' | 'hunt-editor' | 'earth' | 'cinema'
    children: Snippet
  } = $props()
  let scrollY = $state(0)
</script>

<svelte:window bind:scrollY />
<div class="archive-reader guide-toolbar" class:scrolled={scrollY > 24} data-archive-view={view}>
  <div class="archive-inner">{@render children()}</div>
</div>
