<script lang="ts">
  import ScoreHistory from '../ScoreHistory.svelte'
  import { theoryChapter, theoryEdition, locale, link as localLink } from '$lib/i18n'
  import type { PageData } from './$types'
  import { verdicts } from '../workspace/notebook'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const result = $derived(data.entry.assessment)
  const chapter = $derived('?chapter=' + data.chapter)
</script>

<section class="reader-assessment" id="assessment">
  <small
    >{#if $theoryEdition === 'ja'}{$theoryChapter(data.chapter)}時点の確からしさ{:else}{fr
        ? 'Plausibilité au chapitre'
        : 'Plausibility at chapter'}
      {data.chapter}{/if}</small
  >
  <h2>
    {verdicts[result.verdict][$locale]}{#if result.score !== null}
      · {result.score}/100{/if}
  </h2>
  <p>
    {fr
      ? 'Évaluation éditoriale des indices disponibles à ce chapitre. Ce score ne mesure pas une probabilité.'
      : 'An editorial assessment of the evidence available at this chapter. The score is not a probability.'}
  </p>
  {#if result.credibility}
    {@const audit = result.credibility}
    <details>
      <summary>{fr ? 'Calcul de la crédibilité' : 'Credibility calculation'}</summary>
      <p>
        {fr ? 'Bilan des scènes' : 'Scene assessment'} · {audit.original ?? '—'} / 100<br />
        {fr ? 'Hypothèses centrales' : 'Central claims'} · {audit.core} / 100 ({audit.mode === 'all'
          ? fr
            ? 'minimum requis'
            : 'weakest requirement'
          : fr
            ? 'meilleure alternative'
            : 'strongest alternative'})
      </p>
      <p>
        {fr
          ? 'Pour une théorie ouverte, on prend la moyenne arrondie des deux notes, ou la note centrale seule si le bilan des scènes est vide. Une preuve décisive prime. Les prérequis de la théorie peuvent ensuite limiter le résultat.'
          : 'Open theories use the rounded mean of both ratings, or the central rating alone when the scene assessment is empty. Decisive evidence takes priority. Theory prerequisites may then cap the result.'}
      </p>
      <p>
        {fr
          ? 'Une hypothèse étayée part de 75, une piste indécidable de 50 et une piste contredite de 15. Une limite de portée coûte 0, une autre explication 5 et un obstacle concret 10. Une contradiction déjà comptée ne subit aucune déduction supplémentaire.'
          : 'Supported claims start at 75, undecided ones at 50 and contradicted ones at 15. Scope limits cost 0, competing explanations 5 and specific obstacles 10. Contradictions incur no second deduction.'}
      </p>
      <p>
        {fr
          ? 'Pour une piste indécidable, on distingue l’absence d’indice propre à la piste (−4), le simple contexte (0), un précédent comparable (+2), une étape observée (+5) et un indice ciblé mais ambigu (+7). Si le scénario exige en plus une étape non démontrée, on retire 3 points, ou 6 pour plusieurs étapes. Deux pistes de même force peuvent garder la même note.'
          : 'For undecided claims we distinguish no claim-specific clue (−4), context alone (0), a comparable precedent (+2), an observed step (+5) and a specific but ambiguous clue (+7). We subtract 3 points for one additional unproven step or 6 for several. Equally strong claims can remain tied.'}
      </p>
      <p>
        {fr
          ? 'Une condition exclue plafonne la note à 35. Une simple compatibilité ne rapporte rien. Un renfort étayé provenant d’une autre source sans chapitre cité en commun vaut au plus 3 points. Le prérequis le plus faible fixe ensuite le plafond.'
          : 'An excluded condition caps the rating at 35. Compatibility earns no points. Supported links from a different source with no shared cited chapter add at most 3 points. The weakest prerequisite then caps the result.'}
      </p>
    </details>
  {/if}
  <details>
    <summary>{fr ? 'Évolution du score' : 'Score history'}</summary>
    <ScoreHistory history={data.entry.history} chapter={data.chapter} assessment={result} />
  </details>
  {#if data.votes}
    <p>
      {fr ? 'Avis de la communauté' : 'Community votes'} · {data.votes.yes}
      {fr ? 'pour' : 'for'} · {data.votes.no}
      {fr ? 'contre' : 'against'}
    </p>
  {/if}
  <div class="reader-links">
    <a href={$localLink('/theories/arena' + chapter + '&a=' + data.entry.id)}
      >{fr ? 'Comparer cette théorie' : 'Compare this theory'} →</a
    >
    <a href={$localLink('/theories/arena' + chapter + '&a=' + data.entry.id + '#graph')}
      >{fr ? 'Explorer le graphe' : 'Explore graph'} →</a
    >
  </div>
</section>
