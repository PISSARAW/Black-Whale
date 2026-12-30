<script lang="ts">
  import { page } from '$app/stores'
  import { resultCard } from '$lib/seo/appCard'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { link, t, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import type { PageData, ActionData } from './$types'
  import type { Lab } from './model'
  import Gallery from './Gallery.svelte'
  import Workspace from './Workspace.svelte'
  import './lab.css'
  let { data, form }: { data: PageData; form: ActionData } = $props()
  let fr = $derived($locale === 'fr')
</script>

<Seo
  card={resultCard('simulations', $page.url)}
  title={$t.simulations.seoTitle}
  description={$t.simulations.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.simulations.breadcrumb, path: $link('/simulations') },
  ])}
/>
<div class="lab">
  {#if data.branchError}<aside role="alert" class="lab-error">
      {fr ? 'Simulation expirée ou hors des chapitres accessibles.' : data.branchError}
    </aside>{/if}
  {#if form?.message}<aside role="alert" class="lab-error">
      {fr
        ? form.message.startsWith('Too many')
          ? 'Trop de tentatives. Réessaie dans une minute.'
          : 'Action impossible. Vérifie les conditions ou actualise la simulation.'
        : form.message}
    </aside>{/if}
  {#if data.branch && data.history}
    {#key data.history.shared ? $page.url.searchParams.get('watch') : data.branch.branch.id}
      <Workspace data={data as Lab} />
    {/key}
  {:else}
    <Gallery {data} />
  {/if}
</div>
