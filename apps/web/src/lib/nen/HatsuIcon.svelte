<script lang="ts">
  import type { HatsuInteractionKind } from './hatsuRegistry'
  import { hatsuArtwork } from './hatsuArtwork'
  let { kind, size = 36 }: { kind: HatsuInteractionKind; size?: number } = $props()
</script>

<svg
  width={size}
  height={size}
  viewBox="-1 -1 50 50"
  aria-hidden="true"
  focusable="false"
  fill-rule="evenodd"
>
  {#each hatsuArtwork[kind] as [fill, d] (d)}
    <path {fill} {d} />
  {/each}
</svg>

<style>
  svg {
    flex: none;
  }
</style>
