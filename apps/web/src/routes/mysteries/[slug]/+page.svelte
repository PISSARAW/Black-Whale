<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { locale } from '$lib/i18n'
  import { mysteryMetadata } from '$lib/seo/mystery'
  import type { PageData } from './$types'
  import Notebook from '../../theories/workspace/Notebook.svelte'
  let { data }: { data: PageData } = $props()
  const meta = $derived(
    mysteryMetadata(
      {
        path: data.path,
        title: data.question[$locale],
        description: data.intro[$locale],
        items: data.cards.map((c) => ({ name: c.title[$locale], path: c.path })),
      },
      $locale,
    ),
  )
</script>

<Seo {...meta} canonicalPath={data.path} translateJsonLd={false} />
<Notebook {data} />
