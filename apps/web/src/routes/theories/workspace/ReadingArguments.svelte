<script lang="ts">
  import { theoryLabel } from './labels'
  import { locale } from '$lib/i18n'
  import { commentLink } from '$lib/redditComment'
  import type { Revision } from '$lib/server/theories/registry'
  import type { SourceArgument } from '$lib/server/theories/sourceArguments'

  let { row, chapter }: { row: Revision; chapter: number } = $props()
  const fr = $derived($locale === 'fr')
  const points = $derived([...(row.sourceArguments ?? []), ...(row.redditReview?.supplement ?? [])])
  const primary = $derived(row.sources[0])
  const firstVideo = $derived(points.find((point) => 'startSeconds' in point.passage))
  const firstWritten = $derived(points.find((point) => point.passage.kind === 'text'))
  const timed = $derived(points.some((p) => p.passage.kind === 'timed-summary'))
  const labels = {
    alternative: { fr: 'Autre interprétation', en: 'Alternative' },
    objection: { fr: 'Objection', en: 'Objection' },
    support: { fr: 'Argument', en: 'Argument' },
  }
  function pointer({ passage, sourceUrl }: SourceArgument) {
    if ('section' in passage) {
      return { text: passage.section, href: commentLink(sourceUrl, passage.comment) }
    }
    const seconds = passage.startSeconds
    const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
    const separator = sourceUrl.includes('?') ? '&' : '?'
    return { text: time, href: sourceUrl + separator + 't=' + seconds + 's' }
  }
</script>

<section class="reasoning" aria-labelledby="reader-arguments">
  <h2 id="reader-arguments">{fr ? 'Le raisonnement' : 'The reasoning'}</h2>
  {#if row.redditReview}
    <p class="origin" id="reddit-passages">
      {fr
        ? 'Les repères § comptent les blocs de texte du billet, titres et listes compris, hors images seules. Ces reformulations ne changent pas le score.'
        : '§ counts text blocks in the post including headings and list items, excluding standalone images. These paraphrases do not affect the score.'}
      {#if row.redditReview.comment}
        <a
          href={commentLink(primary.url, row.redditReview.comment)}
          target="_blank"
          rel="noreferrer">{fr ? 'Commentaire d’origine' : 'Original comment'} ↗</a
        >
      {/if}
    </p>
  {/if}
  {#if primary.platform === 'note'}
    <p class="origin">
      {fr
        ? 'Les repères japonais indiquent un titre ou un terme à rechercher dans le texte.'
        : 'Japanese pointers identify a heading or search term in the text.'}
    </p>
  {/if}
  {#if row.redditReview?.note}<p>{row.redditReview.note[$locale]}</p>{/if}
  {#each points as point, index (point.id)}
    {@const ref = pointer(point)}
    {#if point === firstVideo}
      <p class="origin" id="video-passages">
        {#if timed}
          {fr
            ? 'Ces arguments et minutages viennent d’un résumé fourni à la rédaction. Nous n’avons pas pu vérifier directement la vidéo. Le score éditorial reste inchangé.'
            : 'These arguments and timestamps come from a supplied summary. We could not independently verify the video. The editorial score is unchanged.'}
        {:else}
          {fr
            ? 'Sélection de passages reformulés à partir des sous-titres automatiques. Les minutages sont approximatifs. Ces arguments ne modifient pas le score éditorial.'
            : 'Selected passages paraphrased from automatic captions. Timestamps are approximate. These arguments do not affect the editorial score.'}
        {/if}
      </p>
    {/if}
    <p id={point === firstWritten ? 'written-passages' : undefined}>
      {#if point.stance !== 'support'}<strong>{labels[point.stance][$locale]} · </strong>{/if}
      {point.premise[$locale]}
      {point.reasoning[$locale]}<sup
        ><a
          href={ref.href}
          target="_blank"
          rel="noreferrer"
          title={ref.text}
          aria-label={'startSeconds' in point.passage
            ? (fr ? 'Voir sur YouTube à ' : $theoryLabel('Watch on YouTube at') + ' ') + ref.text
            : 'Passage ' + (index + 1) + ' · ' + ref.text}
          >{'startSeconds' in point.passage ? ref.text : index + 1}</a
        ></sup
      >
    </p>
  {/each}
  {#if points.length}
    <details>
      <summary
        >{fr ? 'Repères dans la publication' : 'Publication references'} · {points.length}</summary
      >
      <p>
        {fr
          ? 'Ces reformulations ne modifient pas le score éditorial.'
          : 'These paraphrases do not affect the editorial score.'}
      </p>
      <ol>
        {#each points as point (point.id)}
          {@const ref = pointer(point)}
          {@const chapters = point.chapters?.filter((n) => n <= chapter)}
          <li>
            {labels[point.stance][$locale]} ·
            <a href={ref.href} target="_blank" rel="noreferrer"><bdi>{ref.text}</bdi> ↗</a>
            {#if chapters?.length}
              · Ch. {chapters.join(', ')}{/if}
          </li>
        {/each}
      </ol>
    </details>
  {/if}
</section>
