<script lang="ts">
  import { commentLink } from '$lib/redditComment'
  import type { Revision } from '$lib/server/theories/registry'
  import VideoPassages from './VideoPassages.svelte'
  let { row, fr }: { row: Revision; fr: boolean } = $props()
  const lang = $derived(fr ? 'fr' : 'en')
  const labels = {
    support: { fr: 'Argument', en: 'Argument' },
    objection: { fr: 'Objection', en: 'Objection' },
    alternative: { fr: 'Autre lecture', en: 'Alternative' },
  }
  const review = $derived(row.redditReview)
</script>

<section aria-labelledby="reddit-passages">
  <h2 id="reddit-passages">{fr ? 'Lecture du billet Reddit' : 'Reddit post review'}</h2>
  <p>
    <a href={row.sources[0].url} rel="noreferrer"
      >{fr ? 'Billet de' : 'Post by'} <bdi>{row.sources[0].author}</bdi> ↗</a
    >
  </p>
  <p>
    {fr
      ? 'Les repères § comptent les blocs de texte du billet, titres et listes compris, hors images seules. Ces reformulations ne changent pas le score.'
      : '§ counts text blocks in the post including headings and list items, excluding standalone images. These paraphrases do not affect the score.'}
  </p>
  {#if review?.comment}<a href={commentLink(row.sources[0].url, review.comment)} rel="noreferrer"
      >{fr ? 'Commentaire d’origine' : 'Original comment'} ↗</a
    >{/if}
  {#if review?.note}<p>{review.note[lang]}</p>{/if}
  {#each row.sourceArguments ?? [] as point (point.id)}
    {#if point.passage.kind === 'text' && point.sourceUrl === row.sources[0].url}
      {@const section = point.passage.section}
      <div>
        <strong>{labels[point.stance][lang]}</strong> · {#if section.startsWith('u/')}{fr
            ? 'Commentaire de'
            : 'Comment by'}
        {/if}
        {#if point.passage.comment}<a
            href={commentLink(point.sourceUrl, point.passage.comment)}
            rel="noreferrer">{section} ↗</a
          >{:else}<bdi>{section}</bdi>{/if}
        <p>{point.premise[lang]} {point.reasoning[lang]}</p>
      </div>
    {/if}
  {/each}
  {#if review?.supplement?.length}<VideoPassages points={review.supplement} {fr} />{/if}
</section>

<style>
  div {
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
