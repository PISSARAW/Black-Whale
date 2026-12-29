<script lang="ts">
  import type { Person } from './tracks'
  let { person }: { person: Person } = $props()
</script>

<span aria-hidden="true">
  {#if person.src}<img src={person.src} width="36" height="36" alt="" loading="lazy" />
  {:else}{person.name.charAt(0)}{/if}
</span>

<style>
  span {
    display: grid;
    place-items: center;
    width: var(--portrait, 2rem);
    height: var(--portrait, 2rem);
    flex: none;
    overflow: hidden;
    border-radius: 50%;
    border: 1px solid var(--track-color, var(--line-strong));
    background: var(--surface-raised);
    color: var(--track-color, var(--text-secondary));
    font: 500 0.9rem var(--font-sans);
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 24%;
  }
</style>
