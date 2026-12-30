<script lang="ts">
  import { chapterArt } from './art'
  let { number, lazy = false }: { number: number; lazy?: boolean } = $props()
</script>

<span class="cp-frame">
  <img src={chapterArt(number)} alt="" width="376" height="213" loading={lazy ? 'lazy' : 'eager'} />
</span>
