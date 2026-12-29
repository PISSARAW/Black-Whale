<script lang="ts">
  import { theoryChapter, theoryEdition } from '$lib/i18n'
  import type { ConnectedHypothesis } from '$lib/server/theories/crosschecks'
  import type { Rating } from '$lib/server/theories/credibility'
  let {
    reader = false,
    ratings = {},
    points,
    fr,
    chapterHref,
  }: {
    reader?: boolean
    ratings?: Record<string, Rating>
    points: ConnectedHypothesis[]
    fr: boolean
    chapterHref: (path: string) => string
  } = $props()
  const lang = $derived(fr ? 'fr' : 'en')
  const signals = {
    absent: { fr: 'Aucun indice propre à la piste', en: 'No claim-specific clue' },
    context: { fr: 'Contexte seulement', en: 'Context only' },
    precedent: { fr: 'Précédent comparable', en: 'Comparable precedent' },
    partial: { fr: 'Une étape observée', en: 'One observed step' },
    clue: { fr: 'Indice ciblé mais ambigu', en: 'Specific but ambiguous clue' },
  }
  const assumptions = {
    none: { fr: 'Aucune étape supplémentaire', en: 'No additional step' },
    step: { fr: 'Une étape supplémentaire non démontrée', en: 'One additional unproven step' },
    chain: {
      fr: 'Plusieurs étapes supplémentaires non démontrées',
      en: 'Several additional unproven steps',
    },
  }
  const costs = {
    limit: { fr: 'Limite de portée', en: 'Scope limitation' },
    alternative: { fr: 'Explication concurrente', en: 'Alternative explanation' },
    challenge: { fr: 'Obstacle concret', en: 'Specific obstacle' },
  }
  const relations = {
    conflict: { fr: 'Contradiction sous condition', en: 'Conditional conflict' },
    requires: { fr: 'Nécessite', en: 'Requires' },
    neededBy: { fr: 'Prérequis pour', en: 'Required by' },
    reinforces: { fr: 'Renforcement mutuel', en: 'Mutual support' },
    same: { fr: 'Même hypothèse', en: 'Same claim' },
  }
  const outcomes = {
    compatible: { fr: 'Condition compatible', en: 'Compatible condition' },
    excluded: { fr: 'Condition exclue', en: 'Condition excluded' },
    unknown: { fr: 'Données insuffisantes', en: 'Insufficient evidence' },
    outside: { fr: 'Hors du modèle spatial et temporel', en: 'Outside spatial and temporal scope' },
  }
  const labels = {
    supported: { fr: 'Étayée', en: 'Supported' },
    contradicted: { fr: 'Contredite', en: 'Contradicted' },
    undecided: { fr: 'Indécidable', en: 'Undecided' },
  }
</script>

<section aria-labelledby="independent-checks">
  <h2 id="independent-checks">
    {fr ? 'Hypothèses confrontées au manga' : 'Hypotheses checked against the manga'} · {points.length}
  </h2>
  {#snippet method()}
    <p>
      {fr
        ? 'Explore Black Whale examine chaque piste séparément à votre chapitre de lecture. Un indice peut étayer une hypothèse sans la prouver. Les objections sont celles de la rédaction. Une question reste indécidable si les scènes disponibles ne permettent pas de trancher.'
        : 'Explore Black Whale checks each claim separately up to your reading limit. Evidence can support a claim without proving it. The counterarguments are our editorial assessments. A question remains undecided when available scenes cannot settle it.'}
    </p>
    <p>
      {fr
        ? 'Le World Model teste la condition indiquée, à partir des positions, des horaires et des faits documentés dans le manga. Un lieu commun ne prouve ni rencontre ni action. Une condition exclue laisse ouvertes les autres versions.'
        : 'The World Model checks the stated condition using positions, times and documented manga facts. A shared place proves neither interaction nor action. An excluded condition leaves other variants open.'}
    </p>
  {/snippet}
  {#if reader}
    <details>
      <summary>{fr ? 'Méthode d’analyse' : 'Review method'}</summary>{@render method()}
    </details>
  {:else}
    {@render method()}
  {/if}
  <ol>
    {#each points as point (point.id)}
      {@const result = point.feasibility}
      {@const rating = ratings[point.id]}
      <li id={point.id}>
        <small>{fr ? 'Dès le chapitre' : 'From chapter'} {point.since}</small>
        <h3>
          <a href={'#' + point.id}
            >{point.claim[lang]}{#if !reader}
              <span aria-hidden="true">#</span>{/if}</a
          >
        </h3>
        {#if rating}
          <details class="calculation">
            <summary
              >{fr ? 'Crédibilité' : 'Credibility'} · {rating.score}/100{rating.central
                ? fr
                  ? ' · Hypothèse centrale'
                  : ' · Central claim'
                : ''}</summary
            >
            <p>
              {#if rating.decision}
                <a href={chapterHref(rating.decision.href)}
                  >{$theoryChapter(rating.decision.chapter)}</a
                >
                · {rating.decision.reason[lang]}
              {:else}
                {fr ? 'Base manga' : 'Manga baseline'}
                {rating.base}
                {#if rating.evidence}
                  {@const e = rating.evidence}
                  · {signals[e.signal][lang]}
                  {e.points > 0 ? '+' : ''}{e.points}
                  · {assumptions[e.extra][lang]}
                  {e.cost ? '−' + e.cost : '0'}
                {/if}
                · {costs[rating.objection][lang]}
                {rating.deduction ? '−' + rating.deduction : '0'}
                {#if rating.spatial}
                  · {fr ? 'Condition exclue' : 'Excluded condition'} −{rating.spatial}{/if}
                {#if rating.support}
                  · {fr ? 'Renfort' : 'Support'} +3{/if}
                {#if rating.encounter}
                  · <a href={chapterHref('/events/' + encodeURIComponent(rating.encounter.eventId))}
                    >{fr ? 'Même pièce' : 'Same room'} · {$theoryChapter(
                      rating.encounter.chapter,
                    )}</a
                  >
                {/if}
              {/if}
            </p>
            {#each point.links.filter((l) => l.id === rating.support || l.id === rating.ceiling) as l (l.id)}
              <p>
                {l.id === rating.ceiling
                  ? fr
                    ? 'Plafond imposé par'
                    : 'Capped by'
                  : fr
                    ? 'Renfort apporté par'
                    : 'Supported by'}
                <a href={chapterHref(l.path) + '#' + l.id}>{l.claim[lang]}</a>
              </p>
            {/each}
          </details>
        {/if}
        {#if rating?.decision}
          <div class="finding">
            <strong
              >{rating.decision.verdict === 'confirmed'
                ? fr
                  ? 'Confirmée'
                  : 'Confirmed'
                : fr
                  ? 'Réfutée'
                  : 'Refuted'}</strong
            >
            <a href={chapterHref(rating.decision.href)}>{$theoryChapter(rating.decision.chapter)}</a
            >
          </div>
          <p>{rating.decision.reason[lang]}</p>
        {/if}
        {#if point.review && (reader || !rating?.decision)}
          <div class="finding">
            <strong class={point.review.verdict}>{labels[point.review.verdict][lang]}</strong>
            {#each point.review.references as ref (ref.number)}
              {#if ref.path}
                <a href={chapterHref(ref.path)}>{$theoryChapter(ref.number)}</a>
              {:else if ref.number === 'volume-0'}
                <span
                  >{fr ? 'Volume 0 · Le passé de Kurapika' : 'Volume 0 · Kurapika’s Memories'}</span
                >
              {:else}
                <span>{$theoryChapter(ref.number)}</span>
              {/if}
            {/each}
          </div>
          <p>{point.review.reason[lang]}</p>
          <div class="objection">
            <strong>{fr ? 'Objection ou limite' : 'Counterargument or limitation'}</strong>
            <p>{point.review.objection[lang]}</p>
          </div>
        {:else if !rating?.decision}
          <p>
            {fr
              ? 'Aucune analyse disponible à ce chapitre.'
              : 'No review available at this chapter.'}
          </p>
        {/if}
        <p><strong>{fr ? 'Critère de vérification' : 'Test'}</strong> · {point.test[lang]}</p>
        {#snippet conditions()}
          <div class="objection">
            <strong
              >{$theoryEdition
                ? $theoryEdition === 'zh'
                  ? '原作設定的限制'
                  : $theoryEdition === 'ko'
                    ? '작품 속 제약'
                    : $theoryEdition === 'de'
                      ? 'Grenzen der erzählten Welt'
                      : $theoryEdition === 'it'
                        ? 'Vincoli del mondo narrativo'
                        : $theoryEdition === 'id'
                          ? 'Batasan dunia cerita'
                          : $theoryEdition === 'ar'
                            ? 'قيود عالم القصة'
                            : $theoryEdition === 'ja'
                              ? '作中の制約'
                              : $theoryEdition === 'ru'
                                ? 'Модель мира'
                                : $theoryEdition === 'pt-br'
                                  ? 'Modelo do mundo'
                                  : 'Modelo del mundo'
                : 'World Model'} · {outcomes[result.status][lang]}</strong
            >
            <p>{result.label[lang]}</p>
            {#each result.anchors as ref, index (index)}
              {#if ref.eventId}
                <small
                  ><a href={chapterHref('/events/' + encodeURIComponent(ref.eventId))}
                    >{$theoryChapter(ref.chapter)}</a
                  ></small
                >
              {:else if result.measurement}<small
                  ><a href={chapterHref('/chapters/' + ref.chapter)}
                    >{$theoryChapter(ref.chapter)}</a
                  ></small
                >
              {:else}<small>{$theoryChapter(ref.chapter)} {ref.clock}</small>{/if}
            {/each}
            {#if result.measurement && result.status === 'unknown'}
              {#if !result.measurement.applicable && !result.measurement.missing.length && !result.measurement.conflicts.length}
                <small
                  >{fr
                    ? 'Conditions du scénario non réunies'
                    : 'Scenario prerequisites not met'}</small
                >
              {:else}
                <small
                  >{fr ? 'Données manquantes ou incompatibles' : 'Missing or conflicting inputs'} · {result
                    .measurement.missing.length + result.measurement.conflicts.length}</small
                >
              {/if}{/if}
            {#if result.seconds !== undefined}
              <small
                >{fr ? 'Temps disponible au maximum' : 'Maximum available time'} · {result.seconds} s.
                {result.status === 'compatible'
                  ? fr
                    ? 'Trajet possible sur le plan.'
                    : 'Route feasible on the map.'
                  : fr
                    ? 'Itinéraire non vérifié.'
                    : 'Route unverified.'}</small
              >
            {/if}
          </div>
        {/snippet}
        {#if reader}
          <details>
            <summary>{fr ? 'Vérification des conditions' : 'Feasibility check'}</summary
            >{@render conditions()}
          </details>
        {:else}
          {@render conditions()}
        {/if}
        {#if point.links.length}
          <details>
            <summary
              >{fr ? 'Liens entre hypothèses' : 'Related claims'} · {point.links.length}</summary
            >
            <p>
              {fr
                ? 'Ces rapprochements décrivent des scénarios possibles. Le verdict affiché concerne la piste liée. Un prérequis peut plafonner le score. Un renfort étayé peut ajouter trois points une seule fois.'
                : 'These links describe possible scenarios. The verdict applies to the linked claim. A prerequisite can cap the score. Supporting evidence can add three points once.'}
            </p>
            <ul>
              {#each point.links as link (link.id)}
                <li>
                  <strong>{relations[link.kind][lang]}</strong>
                  <a href={chapterHref(link.path) + '#' + link.id}
                    >{link.theory.toUpperCase()} · {link.claim[lang]}</a
                  >
                  <small>{labels[link.verdict][lang]}</small>
                  <p>{link.reason[lang]}</p>
                  {#if link.common.length}
                    <small
                      >{fr ? 'Références communes' : 'Shared references'} · {link.common
                        .map((n) =>
                          n === 'volume-0'
                            ? $theoryEdition === 'zh'
                              ? '第 0 卷'
                              : $theoryEdition === 'ko'
                                ? '0권'
                                : $theoryEdition === 'de'
                                  ? 'Band 0'
                                  : $theoryEdition === 'it'
                                    ? 'Volume 0'
                                    : $theoryEdition === 'id'
                                      ? 'Jilid 0'
                                      : $theoryEdition === 'ar'
                                        ? 'المجلد 0'
                                        : $theoryEdition === 'ja'
                                          ? '第0巻'
                                          : 'Vol. 0'
                            : $theoryChapter(n),
                        )
                        .join(', ')}</small
                    >
                  {/if}
                </li>
              {/each}
            </ul>
          </details>
        {:else if !reader}
          <small
            >{fr
              ? 'Aucun lien direct retenu à ce chapitre.'
              : 'No direct link identified at this chapter.'}</small
          >
        {/if}
        {#if point.distinction}<p>{point.distinction[lang]}</p>{/if}
      </li>
    {/each}
  </ol>
</section>

<style>
  details {
    margin: 0.8rem 0;
  }
  summary {
    cursor: pointer;
    font-weight: 600;
  }
  details ul {
    list-style: none;
    padding: 0;
  }
  details li {
    border-inline-start: 2px solid var(--line-subtle);
    padding-inline-start: 0.9rem;
    margin-block: 1rem;
    overflow-wrap: anywhere;
  }
  details a {
    display: block;
    margin-block: 0.35rem;
  }
  details p {
    margin-block: 0.4rem;
  }
  ol {
    padding-inline-start: 1.75rem;
  }
  li {
    padding: 1rem 0;
    border-top: 1px solid var(--line-subtle);
    scroll-margin-top: 6rem;
  }
  li:target {
    outline: 2px solid currentColor;
    outline-offset: 0.25rem;
  }
  small,
  p,
  span {
    color: var(--text-secondary);
  }
  p {
    max-width: 70ch;
    margin: 0.4rem 0;
  }
  h3 {
    font-size: 1.05rem;
    margin: 0.25rem 0;
  }
  .objection {
    border-inline-start: 3px solid var(--line-subtle);
    padding-inline-start: 0.9rem;
    margin: 0.9rem 0;
  }
  .objection small {
    display: block;
    font-variant-numeric: tabular-nums;
  }
  .objection strong {
    font-size: 0.9rem;
  }
  .finding {
    display: flex;
    align-items: center;
    gap: 0.4rem 0.8rem;
    flex-wrap: wrap;
    font-size: 0.9rem;
    margin: 0.6rem 0;
  }
  .finding strong {
    border: 1px solid var(--line-subtle);
    border-radius: 0.4rem;
    padding: 0.15rem 0.5rem;
  }
  .supported {
    background: rgba(42, 172, 119, 0.16);
  }
  .contradicted {
    background: rgba(223, 83, 91, 0.16);
  }
  .undecided {
    background: rgba(130, 140, 165, 0.12);
  }
  a {
    color: inherit;
    text-underline-offset: 0.2em;
  }
  h3 a {
    text-decoration: none;
  }
  h3 a:hover,
  h3 a:focus-visible {
    text-decoration: underline;
  }
</style>
