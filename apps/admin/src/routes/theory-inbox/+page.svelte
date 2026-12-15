<script lang="ts">
  import FullSource from './FullSource.svelte'
  import Draft from './Draft.svelte'
  import type { PageData, ActionData } from './$types'
  let { data, form }: { data: PageData; form: ActionData } = $props()
  const views = [
    ['pending', 'À examiner'],
    ['selected', 'À rédiger'],
    ['dismissed', 'Écartées'],
  ]
  function link(page: number) {
    return '?view=' + data.view + '&page=' + page
  }
</script>

<svelte:head><title>Collecte de théories · Black Whale</title></svelte:head>
<section class="max-w-3xl space-y-5">
  <h1 class="text-xl font-bold">Collecte de théories</h1>
  <p>
    {data.enabled ? 'Collecte toutes les six heures' : 'Collecte désactivée'} · {data.sources.join(
      ', ',
    ) || 'Aucune source configurée'}
  </p>
  <p>
    {!data.ai
      ? 'IA désactivée'
      : data.auto && data.enabled
        ? 'IA automatique sur les titres YouTube et Reddit'
        : 'IA à la demande'} · Limite du canon · Ch. {data.cap}
  </p>
  {#if data.last}<p>
      Dernier passage · {data.last.createdAt.toISOString()} · {data.last.report}
    </p>{/if}
  <p>
    Vérifiez la source, les reprises et les spoilers avant de rédiger la fiche bilingue dans le
    registre. La sélection reste privée. Les pistes expirent après 28 jours, celles de Reddit après
    24 h environ.
  </p>
  <nav class="flex gap-4">
    {#each views as [value, label] (value)}
      <a
        href={'?view=' + value}
        aria-current={value === data.view ? 'page' : undefined}
        class={value === data.view ? 'font-bold text-bw-gold' : 'underline'}>{label}</a
      >
    {/each}
  </nav>
  {#if form && 'stale' in form}<p role="alert">Cette piste a changé. Actualisez la page.</p>{/if}
  {#each data.items as item (item.key)}
    <article id={item.key} class="rounded border border-gray-700 p-4 space-y-3">
      <small>{item.platform} · {item.author} · {item.published}</small>
      <h2>
        <a class="underline" target="_blank" rel="noreferrer" href={item.url}
          >{item.title || 'Consulter la publication'} ↗</a
        >
      </h2>
      {#if item.platform === 'Discord'}<p>
          Confirmer séparément le droit de publier le message et son lien.
        </p>{/if}
      <details>
        <summary>Référence pour la rédaction</summary>
        <pre class="whitespace-pre-wrap break-all">{JSON.stringify(
            {
              platform: item.platform,
              author: item.author,
              published: item.published,
              url: item.url,
              originalTitle: item.title || undefined,
            },
            null,
            2,
          )}</pre>
      </details>
      <FullSource {item} {data} />
      <Draft {item} {form} enabled={data.ai} cap={data.cap} />
      <form method="POST" class="flex gap-4">
        <input type="hidden" name="key" value={item.key} /><input
          type="hidden"
          name="from"
          value={data.view}
        />
        {#each views as [value, label] (value)}
          {#if value !== data.view}<button name="state" {value} class="underline">{label}</button
            >{/if}
        {/each}
      </form>
    </article>
  {:else}<p>Aucune piste sur cette page.</p>{/each}
  <nav class="flex gap-4 underline">
    {#if data.page > 1}<a href={link(data.page - 1)}>Précédent</a>{/if}
    {#if data.more}<a href={link(data.page + 1)}>Suivant</a>{/if}
  </nav>
</section>
