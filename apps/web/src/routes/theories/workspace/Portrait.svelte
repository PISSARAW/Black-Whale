<script lang="ts">
  import { passengerPhoto, isApproximatePortrait } from '$lib/photos'
  import Icon from './Icon.svelte'
  let { actor, size = 34 }: { actor?: string; size?: number } = $props()
  const src = $derived(actor && !isApproximatePortrait(actor) ? passengerPhoto(actor) : undefined)
</script>

<span class="bw-face" style:width={size + 'px'} style:height={size + 'px'}>
  {#if src}<img alt="" {src} width={size} height={size} />{:else}<Icon
      name="book"
      size={size * 0.48}
    />{/if}
</span>

<style>
  .bw-face {
    display: inline-grid;
    flex: none;
    place-items: center;
    overflow: hidden;
    border-radius: 50%;
    background: var(--pale);
    color: var(--blue);
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
    transform: scale(1.24);
    transform-origin: 50% 19%;
    filter: saturate(0.7);
  }
</style>
