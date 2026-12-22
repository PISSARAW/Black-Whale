<script lang="ts">
  import type { ConnectedHypothesis } from '$lib/server/theories/crosschecks'
  let {
    points,
    fr,
    chapterHref,
  }: { points: ConnectedHypothesis[]; fr: boolean; chapterHref: (path: string) => string } =
    $props()
  const lang = $derived(fr ? 'fr' : 'en')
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
  <p>
    {fr
      ? 'Explore Black Whale examine chaque piste séparément à votre chapitre de lecture. Un indice peut étayer une hypothèse sans la prouver. Les objections sont celles de la rédaction. Une question reste indécidable si les scènes disponibles ne permettent pas de trancher.'
      : 'Explore Black Whale checks each claim separately up to your reading limit. Evidence can support a claim without proving it. The counterarguments are our editorial assessments. A question remains undecided when available scenes cannot settle it.'}
  </p>
  <p>
    {fr
      ? 'Le World Model teste la condition indiquée, à partir des positions et des horaires depuis le départ. Un lieu commun ne prouve ni rencontre ni action. Une condition exclue laisse ouvertes les autres versions.'
      : 'The World Model checks the stated condition using positions and times since departure. A shared place proves neither interaction nor action. An excluded condition leaves other variants open.'}
  </p>
  <ol>
    {#each points as point (point.id)}
      {@const result = point.feasibility}
      <li id={point.id}>
        <small>{fr ? 'Dès le chapitre' : 'From chapter'} {point.since}</small>
        <h3><a href={'#' + point.id}>{point.claim[lang]} <span aria-hidden="true">#</span></a></h3>
        {#if point.review}
          <div class="finding">
            <strong class={point.review.verdict}>{labels[point.review.verdict][lang]}</strong>
            {#each point.review.references as ref (ref.number)}
              {#if ref.path}
                <a href={chapterHref(ref.path)}>Ch. {ref.number}</a>
              {:else if ref.number === 'volume-0'}
                <span
                  >{fr ? 'Volume 0 · Le passé de Kurapika' : 'Volume 0 · Kurapika’s Memories'}</span
                >
              {:else}
                <span>Ch. {ref.number}</span>
              {/if}
            {/each}
          </div>
          <p>{point.review.reason[lang]}</p>
          <div class="objection">
            <strong>{fr ? 'Objection ou limite' : 'Counterargument or limitation'}</strong>
            <p>{point.review.objection[lang]}</p>
          </div>
        {:else}
          <p>
            {fr
              ? 'Aucune analyse disponible à ce chapitre.'
              : 'No review available at this chapter.'}
          </p>
        {/if}
        <p><strong>{fr ? 'Critère de vérification' : 'Test'}</strong> · {point.test[lang]}</p>
        <div class="objection">
          <strong>World Model · {outcomes[result.status][lang]}</strong>
          <p>{result.label[lang]}</p>
          {#each result.anchors as ref, index (index)}
            <small>Ch. {ref.chapter} {ref.clock}</small>
          {/each}
          {#if result.seconds !== undefined}
            <small
              >{fr ? 'Temps disponible au maximum' : 'Maximum available time'} · {result.seconds} s. {result.status ===
              'compatible'
                ? fr
                  ? 'Trajet possible sur le plan.'
                  : 'Route feasible on the map.'
                : fr
                  ? 'Itinéraire non vérifié.'
                  : 'Route unverified.'}</small
            >
          {/if}
        </div>
        {#if point.links.length}
          <details>
            <summary
              >{fr ? 'Liens entre hypothèses' : 'Related claims'} · {point.links.length}</summary
            >
            <p>
              {fr
                ? 'Ces rapprochements décrivent des scénarios possibles. Le verdict affiché concerne la piste liée. Aucun lien ne modifie les scores.'
                : 'These links describe possible scenarios. The verdict applies to the linked claim. Links do not change scores.'}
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
                        .map((n) => (n === 'volume-0' ? 'Vol. 0' : 'Ch. ' + n))
                        .join(', ')}</small
                    >
                  {/if}
                </li>
              {/each}
            </ul>
          </details>
        {:else}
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
