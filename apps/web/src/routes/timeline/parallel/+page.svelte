<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { parallelCopy } from '$lib/reading/parallelCopy'
  import { locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import Workspace from './Workspace.svelte'
  let { data }: { data: PageData } = $props()
</script>

<Seo
  title={parallelCopy[$locale].title}
  description={data.fr
    ? 'Suivez les intrigues du Black Whale, chapitre par chapitre ou à l’heure du navire. Comparez les personnages et retrouvez les scènes reliées.'
    : 'Follow the Black Whale’s storylines by chapter or ship time. Compare characters and explore connected events.'}
/>
{#key data}<Workspace {data} />{/key}
