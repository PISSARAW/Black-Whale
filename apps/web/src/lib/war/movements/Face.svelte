<script lang="ts">
  import { passengerPhoto } from '$lib/photos'
  let { person, size = 30 }: { person: { id: string; name: string }; size?: number } = $props()
  let src = $derived(passengerPhoto(person.id))
</script>

<span class="face" style:width={size + 'px'} style:height={size + 'px'} aria-hidden="true">
  {#if src}<img {src} alt="" loading="lazy" />{:else}{person.name[0]}{/if}
</span>

<style>
  .face {
    display: inline-grid;
    place-items: center;
    border-radius: 50%;
    flex: none;
    overflow: hidden;
    color: var(--ink-color, #e0e9e9);
    background: #27363c;
    font-weight: 700;
    box-shadow: 0 0 0 1.5px currentColor;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 27%;
  }
</style>
