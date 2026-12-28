<script lang="ts">
  import { theoryChapter, locale, theoryEdition } from '$lib/i18n'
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
  const unrated = {
    zh: '尚未評分',
    ko: '미평가',
    de: 'Ohne Wertung',
    it: 'Senza valutazione',
    id: 'Belum dinilai',
    ar: 'بلا تقييم',
    ja: '未評価',
    ru: 'без оценки',
    'pt-br': 'sem avaliação',
    es: 'sin evaluar',
    fr: 'non évaluée',
    en: 'unrated',
  }
  const trace = $derived(
    points
      .map(
        (p) =>
          $theoryChapter(p.chapter) +
          ' · V' +
          p.version +
          ' · ' +
          (p.score ?? unrated[$theoryEdition ?? $locale]),
      )
      .join(', '),
  )
</script>

<div class:compact>
  <div class="counts">
    {#if $theoryEdition === 'zh'}<span>已評估的主張 · {assessment.covered}/{assessment.total}</span
      >{:else if $theoryEdition === 'ko'}<span
        >평가한 주장 · {assessment.covered}/{assessment.total}</span
      >{:else if $theoryEdition === 'de'}<span
        >Bewertete Thesen · {assessment.covered}/{assessment.total}</span
      >{:else if $theoryEdition === 'it'}<span
        >Ipotesi valutate · {assessment.covered}/{assessment.total}</span
      >{:else if $theoryEdition === 'id'}<span
        >Hipotesis yang dinilai · {assessment.covered}/{assessment.total}</span
      >{:else if $theoryEdition === 'ar'}<span
        >الفرضيات المقيّمة · <bdi dir="ltr">{assessment.covered}/{assessment.total}</bdi></span
      >{:else if $theoryEdition === 'ja'}<span
        >評価済みの主張 · {assessment.covered}/{assessment.total}</span
      >{:else if $theoryEdition === 'ru'}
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
    {#if $theoryEdition === 'zh'}
      <span class="for">支持 · {counts.support}</span>
      <span class="against">反駁 · {counts.objection}</span>
      <span>背景 · {counts.context}</span>
    {:else if $theoryEdition === 'ko'}
      <span class="for">지지 · {counts.support}</span>
      <span class="against">반론 · {counts.objection}</span>
      <span>맥락 · {counts.context}</span>
    {:else if $theoryEdition === 'de'}
      <span class="for">Dafür · {counts.support}</span>
      <span class="against">Dagegen · {counts.objection}</span>
      <span>Kontext · {counts.context}</span>
    {:else if $theoryEdition === 'it'}
      <span class="for">A favore · {counts.support}</span>
      <span class="against">Contro · {counts.objection}</span>
      <span>Contesto · {counts.context}</span>
    {:else if $theoryEdition === 'id'}
      <span class="for">Dukungan · {counts.support}</span>
      <span class="against">Sanggahan · {counts.objection}</span>
      <span>Konteks · {counts.context}</span>
    {:else if $theoryEdition === 'ar'}
      <span class="for">تأييد · {counts.support}</span>
      <span class="against">اعتراض · {counts.objection}</span>
      <span>سياق · {counts.context}</span>
    {:else if $theoryEdition === 'ja'}
      <span class="for">支持 · {counts.support}件</span>
      <span class="against">反論 · {counts.objection}件</span>
      <span>背景 · {counts.context}件</span>
    {:else}
      <span class="for">+ {counts.support} {fr ? 'pour' : 'for'}</span>
      <span class="against">− {counts.objection} {fr ? 'contre' : 'against'}</span>
      <span>{fr ? 'Contexte' : 'Context'} · {counts.context}</span>
    {/if}
  </div>
  {#if points.some((p) => p.score !== null) && (!compact || points.length > 1)}
    <figure>
      <figcaption>
        {fr ? 'Évolution du score' : 'Score history'}{#if latest?.delta}
          · {#if $theoryEdition === 'zh'}{$theoryChapter(latest.chapter)} · {latest.delta > 0
              ? '+'
              : ''}{latest.delta} 分{:else if $theoryEdition === 'ko'}{$theoryChapter(
              latest.chapter,
            )} · {latest.delta > 0
              ? '+'
              : ''}{latest.delta}점{:else if $theoryEdition === 'de'}{$theoryChapter(
              latest.chapter,
            )} · {latest.delta > 0 ? '+' : ''}{latest.delta}
            {Math.abs(latest.delta) === 1
              ? 'Punkt'
              : 'Punkte'}{:else if $theoryEdition === 'it'}{$theoryChapter(latest.chapter)} · {latest.delta >
            0
              ? '+'
              : ''}{latest.delta}
            {Math.abs(latest.delta) === 1
              ? 'punto'
              : 'punti'}{:else if $theoryEdition === 'id'}{$theoryChapter(latest.chapter)} · {latest.delta >
            0
              ? '+'
              : ''}{latest.delta} poin{:else if $theoryEdition === 'ar'}{$theoryChapter(
              latest.chapter,
            )} ·
            <bdi dir="ltr">{latest.delta > 0 ? '+' : ''}{latest.delta}</bdi
            >{:else if $theoryEdition === 'ja'}{$theoryChapter(latest.chapter)}で{latest.delta > 0
              ? '+'
              : ''}{latest.delta}点{:else}
            {latest.delta > 0 ? '+' : ''}{latest.delta}
            {$theoryEdition === 'ru'
              ? russianPoints(latest.delta) + ' в гл.'
              : $theoryEdition && Math.abs(latest.delta) === 1
                ? $theoryEdition === 'pt-br'
                  ? 'ponto no cap.'
                  : 'punto en el cap.'
                : fr
                  ? 'points au ch.'
                  : 'points at ch.'}
            {latest.chapter}{/if}{/if}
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
                ><title>{$theoryChapter(p.chapter)} · {p.score}/100</title></circle
              >
            {/if}
          {/each}
        </svg>
        <div class="axis">
          <span>{$theoryChapter(points[0].chapter)} · {points[0].score ?? '—'}</span><span
            >{$theoryChapter(chapter)} · {latest?.score ?? '—'}</span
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
