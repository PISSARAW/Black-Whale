<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { link, locale } from '$lib/i18n'
  import { mysteryMetadata } from '$lib/seo/mystery'
  import type { PageData } from './$types'
  import '../theories/community.css'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Les grands mystères du Black Whale' : 'Black Whale mysteries')
  const meta = $derived(
    mysteryMetadata(
      {
        path: '/mysteries',
        title,
        description: fr
          ? 'Comparez les théories de fans sur la guerre de succession de Kakin. Retrouvez les auteurs et les chapitres qui éclairent chaque hypothèse.'
          : 'Compare fan theories about the Kakin Succession War. Find the creators and manga chapters behind each hypothesis.',
        items: data.mysteries.map((m) => ({ path: m.path, name: m.question[$locale] })),
      },
      $locale,
    ),
  )
</script>

<Seo {...meta} translateJsonLd={false} noindex={!data.mysteries.length} />
<section class="community">
  <a href={$link('/theories' + data.suffix)}>← {fr ? 'Théories de fans' : 'Fan theories'}</a>
  <h1>{title}</h1>
  <p>{meta.description}</p>
  <small>Hunter × Hunter · Ch. {data.chapter}</small>
  {#each data.mysteries as mystery (mystery.path)}
    <article>
      <small
        >{mystery.count}
        {fr
          ? mystery.count === 1
            ? 'piste'
            : 'pistes'
          : mystery.count === 1
            ? 'theory'
            : 'theories'}</small
      >
      <h2><a href={$link(mystery.path + data.suffix)}>{mystery.question[$locale]} →</a></h2>
      <p>{mystery.intro[$locale]}</p>
    </article>
  {:else}
    <p>
      {fr ? 'Aucun dossier disponible à ce chapitre.' : 'No mysteries available at this chapter.'}
    </p>
  {/each}
</section>
