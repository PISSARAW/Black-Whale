<script lang="ts">
  import { chapterAbbreviation, locale, theoryEdition } from '$lib/i18n'
  import { russianPoints, scoreHistory, evidenceCounts, type Point } from './scoreHistory'
  let {
    history,
    chapter,
    assessment,
    compact = false,
  }: {
    history: Point[]
    chapter: number
    assessment: {
      covered: number
      total: number
      claims: { evidence: { effect: string; eventId: string }[] }[]
    }
    compact?: boolean
  } = $props()
  const fr = $derived($locale === 'fr')
  const points = $derived(scoreHistory(history, chapter))
  const counts = $derived(evidenceCounts(assessment.claims))
  const latest = $derived(points.at(-1))
  const trace = $derived(
    points
      .map(
        (p) =>
          $chapterAbbreviation +
          ' ' +
          p.chapter +
          ' · V' +
          p.version +
          ' · ' +
          (p.score ??
            ($theoryEdition
              ? $theoryEdition === 'ru'
                ? 'без оценки'
                : $theoryEdition === 'pt-br'
                  ? 'sem avaliação'
                  : 'sin evaluar'
              : fr
                ? 'non évaluée'
                : 'unrated')),
      )
      .join(', '),
  )
</script>

<div class:compact>
  <div class="counts">
    {#if $theoryEdition === 'ru'}
      <span>Проверено тезисов · {assessment.covered}/{assessment.total}</span>
    {:else}
      <span
        >{assessment.covered}/{assessment.total}
        {$theoryEdition && assessment.total === 1
          ? $theoryEdition === 'pt-br'
            ? 'hipótese avaliada'
            : 'hipótesis evaluada'
          : fr
            ? 'hypothèses évaluées'
            : 'claims assessed'}</span
      >
    {/if}
    <span class="for">+ {counts.support} {fr ? 'pour' : 'for'}</span>
    <span class="against">− {counts.objection} {fr ? 'contre' : 'against'}</span>
    <span>{fr ? 'Contexte' : 'Context'} · {counts.context}</span>
  </div>
  {#if points.some((p) => p.score !== null) && (!compact || points.length > 1)}
    <figure>
      <figcaption>
        {fr ? 'Évolution du score' : 'Score history'}{#if latest?.delta}
          · {latest.delta > 0 ? '+' : ''}{latest.delta}
          {$theoryEdition === 'ru'
            ? russianPoints(latest.delta) + ' в гл.'
            : $theoryEdition && Math.abs(latest.delta) === 1
              ? $theoryEdition === 'pt-br'
                ? 'ponto no cap.'
                : 'punto en el cap.'
              : fr
                ? 'points au ch.'
                : 'points at ch.'}
          {latest.chapter}{/if}
      </figcaption>
      {#if points[0].chapter !== chapter}
        <svg viewBox="0 0 320 112" role="img" aria-label={trace}>
          {#each [5, 55, 105] as y (y)}<path
              d={'M8 ' + y + 'H312'}
              stroke="currentColor"
              opacity=".22"
              stroke-dasharray="3 4"
            />{/each}
          {#each points as p (p.chapter)}
            {#if p.y !== null}
              <path
                d={'M' + p.x + ' ' + p.y + 'H' + p.end + (p.joinY === null ? '' : 'V' + p.joinY)}
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
              />
              <circle cx={p.x} cy={p.y} r="4" fill="currentColor"
                ><title>{$chapterAbbreviation} {p.chapter} · {p.score}/100</title></circle
              >
            {/if}
          {/each}
        </svg>
        <div class="axis">
          <span>{$chapterAbbreviation} {points[0].chapter} · {points[0].score ?? '—'}</span><span
            >{$chapterAbbreviation} {chapter} · {latest?.score ?? '—'}</span
          >
        </div>
      {:else}
        <small
          >{fr ? 'Première évaluation à ce chapitre.' : 'First assessment at this chapter.'}</small
        >
      {/if}
    </figure>
  {:else if !compact}
    <p>
      {fr
        ? 'Pas encore de score. Les éléments de contexte seuls ne permettent pas de trancher.'
        : 'No score yet. Context alone cannot settle the claim.'}
    </p>
  {/if}
</div>

<style>
  .counts,
  .axis {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem 1rem;
    font-size: 0.86rem;
    color: var(--text-secondary);
  }
  .counts {
    margin: 0.75rem 0;
  }
  .for {
    color: #92d8c0;
  }
  .against {
    color: #ffb29f;
  }
  figure {
    margin: 0.85rem 0;
    max-width: 31rem;
  }
  figcaption {
    font-size: 0.92rem;
  }
  svg {
    display: block;
    width: 100%;
    color: var(--accent-gold-bright);
  }
  .axis {
    justify-content: space-between;
    font-variant-numeric: tabular-nums;
  }
  .compact .counts {
    margin: 0;
    font-size: 0.8rem;
  }
  .compact figure {
    margin: 0.3rem 0;
  }
</style>
