<script lang="ts">
  import type { GameId } from '$lib/games/library'
  let { id, size = 36 }: { id: GameId; size?: number } = $props()
</script>

<img
  src={'/games/art/' + id + '.svg'}
  width={size}
  height={size}
  style:height={size + 'px'}
  alt=""
  loading="lazy"
/>

<style>
  img {
    display: block;
    flex: none;
    border-radius: 4px;
    object-fit: cover;
    object-position: center top;
  }
</style>
