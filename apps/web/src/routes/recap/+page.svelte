<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import type { PageData } from './$types'
  import Recap from './Recap.svelte'
  let { data }: { data: PageData } = $props()
</script>

<Seo
  title={data.fr ? 'Récapitulatif' : 'Recap'}
  description={data.fr
    ? 'Retrouvez les moments clés du voyage, les personnages et les intrigues du Black Whale jusqu’à votre dernier chapitre lu.'
    : 'Catch up with the voyage, characters and storylines on the Black Whale up to your last chapter.'}
/>
{#key data}<Recap {data} />{/key}
