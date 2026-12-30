<script lang="ts">
  import ChapterReview from './ChapterReview.svelte'
  import AtomicValidation from './AtomicValidation.svelte'
  import { link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import IndexDesk from '../workspace/IndexDesk.svelte'
  import './backtest.css'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Fiabilité des prédictions' : 'Prediction reliability')
  const format = $derived(new Intl.NumberFormat($locale, { maximumFractionDigits: 4 }))
  function number(value: number | null) {
    return value === null ? '—' : format.format(value)
  }
  function href(id: string, chapter: number) {
    return $link('/theories?chapter=' + chapter + '&q=' + id + '#' + id)
  }
  const statusLabels = {
    pending: { fr: 'En attente', en: 'Pending' },
    superseded: { fr: 'Version remplacée sans verdict', en: 'Superseded without outcome' },
    missing: { fr: 'Version absente', en: 'Missing version' },
    edited: { fr: 'Contenu modifié', en: 'Edited content' },
    retroactive: { fr: 'Verdict antérieur ou simultané', en: 'Outcome at or before registration' },
    unsupported: { fr: 'Preuve décisive manquante', en: 'Missing decisive evidence' },
    reversed: { fr: 'Verdict retiré ou inversé', en: 'Withdrawn or reversed outcome' },
    conflict: { fr: 'Preuves contradictoires', en: 'Conflicting evidence' },
  }
</script>

<svelte:head><title>{title} · Explore Black Whale</title></svelte:head>
{#snippet results(metric: PageData['frozen'], recorded: boolean)}
  {#if metric.count}
    <p>
      {metric.count}
      {fr ? 'prédiction(s) évaluée(s)' : 'prediction(s) evaluated'} · Brier {number(metric.brier)}
      {#if recorded}
        · {fr ? 'Brier ajusté' : 'Adjusted Brier'} {number(metric.adjustedBrier)}{/if}
    </p>
    <table>
      <caption>{fr ? 'Calibration par score initial' : 'Calibration by initial score'}</caption>
      <thead
        ><tr
          ><th>Score</th><th>{fr ? 'Confirmations' : 'Confirmed'}</th><th
            >{fr ? 'Fréquence observée' : 'Observed rate'}</th
          ></tr
        ></thead
      >
      <tbody
        >{#each metric.bands as band (band.score)}
          <tr
            ><td>{band.score}/100</td><td>{band.hits}/{band.count}</td><td
              >{number(band.observed)} %</td
            ></tr
          >
        {/each}</tbody
      >
    </table>
    <h3>{fr ? 'Du plus grand écart au plus petit' : 'Largest errors first'}</h3>
    {#each metric.results as row (row.id + '/' + row.version)}
      <article>
        <a href={href(row.id, row.resolved)}>{row.title[$locale]}</a> · V{row.version}
        <p>
          Ch. {row.chapter} · {row.score}/100
          {#if recorded}({fr ? 'ajusté' : 'adjusted'} {number(row.adjusted)}){/if}
          → Ch. {row.resolved} · {row.outcome
            ? fr
              ? 'Confirmée'
              : 'Confirmed'
            : fr
              ? 'Réfutée'
              : 'Refuted'}
        </p>
        <small>{fr ? 'Erreur quadratique' : 'Squared error'} · {number(row.loss)}</small>
        {#each row.reasons as reason (reason.href + '/' + reason.reason.en)}
          <p><a href={$link(reason.href)}>Ch. {reason.chapter}</a> · {reason.reason[$locale]}</p>
        {/each}
      </article>
    {/each}
  {:else}
    <p>
      {recorded
        ? fr
          ? 'Aucun score enregistré avant une révélation ne peut encore être évalué.'
          : 'No recorded forecast has a later outcome yet.'
        : fr
          ? 'Aucun verdict avec un score antérieur reconstitué.'
          : 'No outcomes with earlier reconstructed scores.'}
    </p>
  {/if}
{/snippet}
<IndexDesk view="backtest" href={$link('/theories?chapter=' + data.chapter)}>
  <section class="bw-panel forecast">
    <header>
      <div>
        <small>Hunter × Hunter · Ch. {data.chapter}</small>
        <h1>{title}</h1>
      </div>
      {#if data.max >= 359}
        <form method="get" action={$link('/theories/backtest')}>
          <label
            >{fr ? 'Jusqu’au chapitre' : 'Through chapter'}
            <input
              type="number"
              min="359"
              max={data.max}
              name="chapter"
              value={data.chapter}
              required
            /></label
          >
          <button>{fr ? 'Recalculer' : 'Recalculate'}</button>
        </form>
      {/if}
    </header>
    <nav aria-label={fr ? 'Sections du bilan' : 'Report sections'}>
      <a href="#ledger">{fr ? 'Registre' : 'Ledger'}</a>
      <a href="#replay">{fr ? 'Historique' : 'Replay'}</a>
      <a href="#pending">{fr ? 'En attente' : 'Pending'} · {data.pending.length}</a>
    </nav>
    <div class="stats">
      <div><b>{data.total}</b>{fr ? 'Versions visibles' : 'Visible versions'}</div>
      <div><b>{data.scored}</b>{fr ? 'Ouvertes avec score' : 'Open and scored'}</div>
      <div><b>{data.unrated}</b>{fr ? 'Sans score actuel' : 'Currently unscored'}</div>
      <div><b>{data.settled}</b>{fr ? 'Verdicts stables' : 'Stable outcomes'}</div>
    </div>
    {#if data.disputed || data.inactive || data.changed}
      <p>
        {fr ? 'Verdicts révisés exclus' : 'Reversed outcomes excluded'} · {data.disputed} · {fr
          ? 'Versions remplacées sans verdict'
          : 'Superseded without outcome'} · {data.inactive} · {fr
          ? 'Empreintes modifiées'
          : 'Changed signatures'} · {data.changed}
      </p>
    {/if}
    {#if data.review}<ChapterReview review={data.review} />{/if}
    {#if data.prospective}
      {@const audit = data.prospective}
      <h2>{fr ? 'Validation prospective' : 'Prospective validation'} · Ch. {audit.baseline}</h2>
      <p>
        {fr
          ? 'Les notes enregistrées sont comparées à une variante figée selon P13. Seuls les verdicts stables appuyés par une preuve après le chapitre de départ entrent dans le bilan.'
          : 'Recorded scores are compared with a fixed P13 variant. Only stable, evidenced outcomes after the starting chapter count.'}
      </p>
      <div class="stats">
        <div><b>{audit.count}/{audit.total}</b>{fr ? 'Évaluées' : 'Evaluated'}</div>
        <div><b>{audit.pending}</b>{fr ? 'En attente' : 'Pending'}</div>
        <div>
          <b>{audit.confirmed} / {audit.refuted}</b>{fr
            ? 'Confirmées / réfutées'
            : 'Confirmed / refuted'}
        </div>
        <div><b>{audit.excluded}</b>{fr ? 'Écartées du calcul' : 'Excluded'}</div>
      </div>
      <p>
        {audit.adjustedCount}/{audit.total}
        {fr
          ? 'notes diffèrent dans la variante. Les autres gardent la note enregistrée faute de précédent au même score.'
          : 'scores differ in the variant. The rest keep their recorded score because no matching score was available.'}
      </p>
      {#if audit.count}
        <table>
          <caption
            >{fr
              ? 'Erreur de Brier · plus bas = meilleur · référence à 50/100'
              : 'Brier error · lower is better · 50/100 baseline'}
            {number(0.25)}</caption
          >
          <thead
            ><tr
              ><th>{fr ? 'Verdicts' : 'Outcomes'}</th><th>{fr ? 'Note enregistrée' : 'Recorded'}</th
              ><th>P13</th></tr
            ></thead
          >
          <tbody>
            <tr
              ><td>{fr ? 'Tous' : 'All'} ({audit.count})</td><td>{number(audit.brier)}</td><td
                >{number(audit.adjustedBrier)}</td
              ></tr
            >
            <tr
              ><td>{fr ? 'Notes différentes' : 'Different scores'} ({audit.affected.count})</td><td
                >{number(audit.affected.brier)}</td
              ><td>{number(audit.affected.adjustedBrier)}</td></tr
            >
          </tbody>
        </table>
      {:else}
        <p>
          {fr
            ? 'Aucun verdict évaluable à ce chapitre. La fiabilité prospective reste inconnue.'
            : 'No eligible outcome by this chapter. Prospective reliability remains unknown.'}
        </p>
      {/if}
      <details>
        <summary
          >{fr
            ? 'Comparer les notes figées et vérifier les verdicts'
            : 'Compare fixed scores and inspect outcomes'}</summary
        >
        {#each audit.rows as row (row.id + '/' + row.version)}
          <article>
            <a href={href(row.id, audit.baseline)}>{row.id} · V{row.version}</a>
            <p>
              {fr ? 'Enregistrée' : 'Recorded'}
              {row.score}/100 · P13 {number(row.adjusted)}/100
            </p>
            {#if row.state === 'resolved'}
              <strong
                >Ch. {row.resolved} · {row.outcome
                  ? fr
                    ? 'Confirmée'
                    : 'Confirmed'
                  : fr
                    ? 'Réfutée'
                    : 'Refuted'}</strong
              >
              {#each row.evidence as proof, i (i)}
                <p><a href={$link(proof.href)}>Ch. {proof.chapter}</a> · {proof.reason[$locale]}</p>
              {/each}
            {:else}
              <small>{statusLabels[row.state][$locale]}</small>
            {/if}
          </article>
        {/each}
      </details>
    {/if}
    {#if data.atoms}<AtomicValidation audit={data.atoms} />{/if}
    <h2 id="ledger">{fr ? 'Registre complet des prévisions' : 'Full forecast ledger'}</h2>
    <p>
      {fr
        ? 'Chaque version compte une fois. Le score doit avoir été enregistré avant le chapitre du verdict.'
        : 'Each version counts once. The score must have been recorded before the chapter that settles it.'}
    </p>
    {@render results(data.frozen, true)}
    <details>
      <summary
        >{fr ? 'Comment interpréter les mesures ?' : 'How to interpret these numbers'}</summary
      >
      <p>
        {fr
          ? 'Pour ce test, un score de 60/100 est traité comme une estimation de 0,60. Le score de Brier mesure la moyenne des erreurs au carré. Plus il est bas, mieux c’est. Prédire systématiquement 50/100 donne 0,25.'
          : 'For this test, 60/100 is treated as an estimate of 0.60. The Brier score averages squared errors. Lower is better. Always predicting 50/100 gives 0.25.'}
      </p>
      <p>
        {fr
          ? 'La fréquence observée regroupe les confirmations par score. Pour ajuster les nouvelles estimations, le score initial pèse autant que dix résultats. Seuls les verdicts déjà connus pour le même score participent au calcul. Les petits groupes restent fragiles. Cet essai ne modifie pas les fiches publiques.'
          : 'Observed rates group confirmations by score. For new estimates, the initial score carries the weight of ten results. Only outcomes already known for that score enter the adjustment. Small groups are uncertain. This experiment leaves public scores unchanged.'}
      </p>
    </details>
    <h2 id="replay">{fr ? 'Reconstitution historique' : 'Historical replay'}</h2>
    <p>
      {fr
        ? 'Le barème actuel est rejoué chapitre par chapitre. Le premier score disponible avant le verdict sert au test. Cette simulation ne prouve pas ce que le moteur savait à l’époque.'
        : 'Today’s scoring rules are replayed chapter by chapter. The test uses the first available score before the outcome. This simulation cannot establish what the engine knew at the time.'}
    </p>
    {@render results(data.replay, false)}
    {#if data.abstentions.length}
      <h3>
        {fr ? 'Verdicts sans score préalable' : 'Outcomes without a prior score'} · {data
          .abstentions.length}
      </h3>
      <p>
        {fr
          ? 'Ces abstentions sont exclues du calcul des erreurs.'
          : 'These abstentions are excluded from error calculations.'}
      </p>
      {#each data.abstentions as item (item.id + '/' + item.version)}
        <article>
          <a href={href(item.id, item.chapter)}>{item.title[$locale]}</a> · V{item.version}
          <small
            >{item.outcome ? (fr ? 'Confirmée' : 'Confirmed') : fr ? 'Réfutée' : 'Refuted'} · Ch. {item.chapter}</small
          >
          {#each item.reasons as reason (reason.href + '/' + reason.reason.en)}<p>
              <a href={$link(reason.href)}>Ch. {reason.chapter}</a> · {reason.reason[$locale]}
            </p>{/each}
        </article>
      {/each}
    {/if}
    {#if data.historical.count}
      {@const audit = data.historical}
      <h2>{fr ? 'Hypothèses de fans datées' : 'Dated fan hypotheses'}</h2>
      <p>
        {fr
          ? 'Les discussions précèdent les révélations. Nous avons attribué les notes après coup avec le barème des hypothèses isolées. Cet échantillon choisi à la main ne mesure pas la fiabilité en conditions réelles. Il reste séparé du catalogue, car certaines révélations se recoupent.'
          : 'Discussions predate the reveals. We reconstructed standalone hypothesis scores after the fact. This handpicked sample cannot establish live reliability. It is separate from the catalogue because some reveals overlap.'}
      </p>
      <p>
        {audit.count}
        {fr ? 'cas' : 'cases'} · Brier {number(audit.brier)} → {number(audit.adjustedBrier)} · {fr
          ? 'Référence à 50/100'
          : '50/100 baseline'}
        {number(0.25)}
      </p>
      <p>
        {fr
          ? 'Cas avec un verdict antérieur au même score'
          : 'Cases with an earlier outcome at the same score'} · {audit.trained.count}
        {#if audit.trained.count}
          · Brier {number(audit.trained.brier)} → {number(audit.trained.adjustedBrier)}{/if}
      </p>
      <p>
        {fr
          ? 'Chaque chapitre passé compte au plus une fois par note pour l’ajustement. Les dates indiquent le fil de discussion ou, au mois près, la publication du chapitre. Des commentaires peuvent avoir été modifiés.'
          : 'For adjustment, each earlier chapter counts at most once per score. Dates identify the thread or, at month precision, chapter publication. Comments may have been edited.'}
      </p>
      <p>
        {fr
          ? 'Une seule hypothèse par chapitre de verdict, la plus ancienne'
          : 'Earliest hypothesis per outcome chapter'} · {audit.balanced.count} · Brier {number(
          audit.balanced.brier,
        )} → {number(audit.balanced.adjustedBrier)}
      </p>
      {#if audit.later.count}
        <p>
          {fr
            ? 'À partir du chapitre 391, ajustement figé au chapitre 390'
            : 'From chapter 391, adjustment frozen at chapter 390'} · {audit.later.count} · Brier {number(
            audit.later.brier,
          )} → {number(audit.later.adjustedBrier)}
        </p>
      {/if}
      {#if audit.original.count}
        <p>
          {fr ? 'Sous-ensemble P12 rejoué seul' : 'Original P12 subset in isolation'} · {audit
            .original.count} · Brier {number(audit.original.brier)} → {number(
            audit.original.adjustedBrier,
          )}
        </p>
      {/if}
      <table>
        <caption
          >{fr
            ? 'Confirmations par note reconstituée'
            : 'Confirmations by reconstructed score'}</caption
        >
        <thead
          ><tr
            ><th>Score</th><th>{fr ? 'Confirmations' : 'Confirmed'}</th><th
              >{fr ? 'Fréquence' : 'Rate'}</th
            ></tr
          ></thead
        >
        <tbody
          >{#each audit.bands as band (band.score)}
            <tr
              ><td>{band.score}/100</td><td>{band.hits}/{band.count}</td><td
                >{number(band.observed)} %</td
              ></tr
            >
          {/each}</tbody
        >
      </table>
      {#snippet cases(rows: typeof audit.results)}
        {#each rows as row (row.claim.en)}
          <details>
            <summary
              >{row.claim[$locale]} · {row.outcome
                ? fr
                  ? 'Confirmée'
                  : 'Confirmed'
                : fr
                  ? 'Réfutée'
                  : 'Refuted'}</summary
            >
            <a
              href={'https://www.reddit.com/r/HunterXHunter/comments/' + row.source + '/'}
              rel="noreferrer"
              >{fr
                ? 'Discussion externe avec spoilers possibles'
                : 'External discussion with possible spoilers'} · {row.date}</a
            >
            <p>Ch. {row.chapter} · {row.rationale[$locale]}</p>
            <p>
              {row.score}/100 → {number(row.adjusted)}/100 · {row.training}
              {fr ? 'verdict(s) antérieur(s) au même score' : 'prior result(s) at this score'}
            </p>
            <p>Ch. {row.resolved} · {row.verdict[$locale]}</p>
          </details>
        {/each}
      {/snippet}
      <details>
        <summary
          >{fr ? 'Consulter les hypothèses et leurs sources' : 'Inspect hypotheses and sources'} ({audit.count})</summary
        >
        {@render cases(audit.results)}
      </details>
      {#if audit.pacing.count}
        <details>
          <summary
            >{fr
              ? 'Hors bilan · Paris sur le rythme du récit'
              : 'Separate sample · Narrative pacing'} ({audit.pacing.count})</summary
          >
          <p>Brier {number(audit.pacing.brier)} → {number(audit.pacing.adjustedBrier)}</p>
          {@render cases(audit.pacing.results)}
        </details>
      {/if}
    {/if}
    <h2 id="pending">{fr ? 'Prédictions en attente' : 'Pending predictions'}</h2>
    {#each data.pending as item (item.id + '/' + item.version)}
      <article>
        <a href={href(item.id, data.chapter)}>{item.title[$locale]}</a> · V{item.version}
        <p>
          {fr ? 'Score actuel' : 'Current score'} · {item.score === null
            ? '—'
            : item.score + '/100'}
        </p>
        {#if item.first}<small
            >{fr ? 'Premier score reconstitué' : 'First replay score'} · Ch. {item.first.chapter} · {item
              .first.score}/100</small
          >{/if}
        {#if item.forecast}
          <small
            >{fr ? 'Enregistré' : 'Recorded'} · Ch. {item.forecast.chapter} · {item.forecast
              .score}/100 · {fr ? 'Ajusté' : 'Adjusted'}
            {number(item.forecast.adjusted)}/100 · {item.forecast.training}
            {fr ? 'résultat(s) antérieur(s)' : 'prior result(s)'}</small
          >
        {:else}<small
            >{fr
              ? 'Aucun enregistrement à ce chapitre.'
              : 'No forecast recorded by this chapter.'}</small
          >{/if}
      </article>
    {:else}<p>
        {fr
          ? 'Aucune prédiction ouverte avec un score à ce chapitre.'
          : 'No open scored predictions at this chapter.'}
      </p>{/each}
  </section>
</IndexDesk>
