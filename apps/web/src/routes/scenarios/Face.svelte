<script lang="ts">
  import { passengerPhoto } from '$lib/photos'
  import Icon from '../theories/workspace/Icon.svelte'
  let { id, size = 32 }: { id: string; size?: number } = $props()
  const src = $derived(passengerPhoto(id))
</script>

<span class="scenario-face" style:width={size + 'px'} style:height={size + 'px'}>
  {#if src}<img alt="" {src} draggable="false" width={size} height={size} />{:else}<Icon
      name="scale"
      size={size * 0.52}
    />{/if}
</span>

<style>
  .scenario-face {
    display: inline-grid;
    place-items: center;
    overflow: hidden;
    border-radius: 50%;
    background: var(--pale);
    color: var(--blue);
    flex: none;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    pointer-events: none;
    transform: scale(1.055);
  }
</style>
