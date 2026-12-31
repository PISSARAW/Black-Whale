<script lang="ts">
  import { base } from '$app/paths'
  import type { FighterId } from '@black-whale/clash/types'
  import { fighterDefinition } from '@black-whale/clash/roster'
  export let id: FighterId
  $: model = fighterDefinition(id).modelId
  $: source =
    id === 'gon' ? '/nen-academy/clash/gon-thumb.webp' : '/photos/portraits/' + model + '.webp'
</script>

<span class="roster-portrait" aria-hidden="true"
  ><img src={base + source} alt="" decoding="async" draggable="false" /></span
>

<style>
  .roster-portrait {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 38%;
    transition: transform 0.19s ease;
  }
  @media (prefers-reduced-motion: no-preference) {
    :global(button:hover) img,
    :global(button:focus-visible) img {
      transform: scale(1.09);
    }
  }
</style>
