<script lang="ts">
  import type { Revision } from '$lib/server/theories/registry'
  import type { SourceArgument } from '$lib/server/theories/sourceArguments'
  let {
    points,
    source,
    fr,
  }: { points: SourceArgument[]; source: Revision['sources'][number]; fr: boolean } = $props()
  const lang = $derived(fr ? 'fr' : 'en')
  const labels = {
    support: { fr: 'Argument', en: 'Argument' },
    objection: { fr: 'Objection', en: 'Objection' },
    alternative: { fr: 'Autre lecture', en: 'Alternative' },
  }
</script>

<section aria-labelledby="written-passages">
  <h2 id="written-passages">
    {fr ? 'Arguments de la publication' : 'Arguments in the publication'}
  </h2>
  <p><a href={source.url} rel="noreferrer"><bdi>{source.author}</bdi> · {source.platform} ↗</a></p>
  {#if source.credit}<p><strong>{source.credit[lang]}</strong></p>{/if}
  <p>
    {fr
      ? 'Ces reformulations ne modifient pas le score éditorial.'
      : 'These paraphrases do not affect the editorial score.'}
    {#if source.platform === 'note'}{fr
        ? 'Les repères japonais indiquent un titre ou un terme à rechercher dans le texte.'
        : 'Japanese pointers identify a heading or search term in the text.'}{/if}
  </p>
  <ol>
    {#each points as point (point.id)}
      {#if point.passage.kind === 'text'}
        <li>
          <strong>{labels[point.stance][lang]}</strong> ·
          <bdi lang={source.platform === 'note' ? 'ja' : 'fr'}>{point.passage.section}</bdi>
          <p>{point.premise[lang]} {point.reasoning[lang]}</p>
        </li>
      {/if}
    {/each}
  </ol>
</section>

<style>
  ol {
    padding: 0;
    list-style: none;
  }
  li {
    border-top: 1px solid var(--line-subtle);
    padding: 0.9rem 0;
  }
  a {
    color: inherit;
    text-underline-offset: 0.2em;
  }
  p {
    color: var(--text-secondary);
    max-width: 70ch;
    margin: 0.4rem 0;
  }
</style>
