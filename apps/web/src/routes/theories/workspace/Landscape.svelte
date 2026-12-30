<script lang="ts">
  import { base } from '$app/paths'
  let { earth }: { earth: boolean } = $props()
</script>

<div class="bw-landscape" aria-hidden="true">
  <img
    src={base + (earth ? '/earth/globe-preview.webp' : '/voyage/la-traversee-affiche.webp')}
    alt=""
  />
</div>
