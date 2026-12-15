<script lang="ts">
  import Arena from '../Arena.svelte'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
</script>

<Arena {data} />
