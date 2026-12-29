<script lang="ts">
  import { locale } from '$lib/i18n'
  import { commentLink } from '$lib/redditComment'
  import type { Revision } from '$lib/server/theories/registry'
  import type { SourceArgument } from '$lib/server/theories/sourceArguments'

  let { row, chapter }: { row: Revision; chapter: number } = $props()
  const fr = $derived($locale === 'fr')
  const points = $derived([...(row.sourceArguments ?? []), ...(row.redditReview?.supplement ?? [])])
  const primary = $derived(row.sources[0])
  const timed = $derived(points.some((p) => p.passage.kind === 'timed-summary'))
  const captions = $derived(points.some((p) => p.passage.kind === 'transcript'))
  const labels = {
    alternative: { fr: 'Autre interprétation', en: 'Alternative reading' },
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
  {#if row.redditReview?.note}<p>{row.redditReview.note[$locale]}</p>{/if}
  {#if timed}
    <p class="origin">
      {fr
        ? 'Ces arguments et minutages proviennent d’un résumé fourni à la rédaction. La vidéo n’a pas pu être vérifiée directement.'
        : 'These arguments and timestamps come from a supplied summary. The video could not be verified directly.'}
    </p>
  {/if}
  {#each points as point, index (point.id)}
    {@const ref = pointer(point)}
    <p>
      {#if point.stance !== 'support'}<strong>{labels[point.stance][$locale]} · </strong>{/if}
      {point.premise[$locale]}
      {point.reasoning[$locale]}<sup
        ><a
          href={ref.href}
          target="_blank"
          rel="noreferrer"
          title={ref.text}
          aria-label={'Passage ' + (index + 1) + ' · ' + ref.text}>{index + 1}</a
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
          ? 'Les arguments sont reformulés à partir des sources citées.'
          : 'Arguments are paraphrased from the cited sources.'}
        {#if captions}{fr
            ? 'Les minutages issus des sous-titres automatiques sont approximatifs.'
            : 'Timestamps from automatic captions are approximate.'}{/if}
      </p>
      {#if row.redditReview?.comment}
        <a
          href={commentLink(primary.url, row.redditReview.comment)}
          target="_blank"
          rel="noreferrer">{fr ? 'Commentaire d’origine' : 'Original comment'} ↗</a
        >
      {/if}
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
