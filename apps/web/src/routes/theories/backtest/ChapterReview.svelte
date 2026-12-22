<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  type Report = NonNullable<PageData['review']>
  type Signals = Report['candidates'][number]['signals']
  let { review }: { review: Report } = $props()
  const fr = $derived($locale === 'fr')
  const automatic = $derived(review.chapter > 420)
  const outcomes = $derived(
    review.candidates.flatMap((t) => [t.outcome, ...t.atoms.map((a) => a.outcome)]),
  )
  const changed = $derived(
    outcomes.filter((o) => o && 'state' in o && o.state === 'changed').length,
  )
  const unrated = $derived(outcomes.filter((o) => o?.after == null).length)
  const reviewed = $derived(
    review.candidates.length > 0 &&
      review.candidates.every((x) => x.outcome && x.atoms.every((a) => a.outcome)),
  )
  const levels = $derived(
    fr
      ? ['', 'Preuve ou évaluation', 'Scène à vérifier', 'Lien indirect']
      : ['', 'Evidence or assessment', 'Scene to check', 'Indirect link'],
  )
  const worldLabels = $derived({
    compatible: fr ? 'Compatible' : 'Compatible',
    excluded: fr ? 'Condition exclue' : 'Condition excluded',
    unknown: fr ? 'Indéterminé' : 'Unknown',
    outside: fr ? 'Hors périmètre' : 'Outside scope',
  })
  const labels = $derived({
    world: fr ? 'Condition du World Model modifiée' : 'World Model condition changed',
    observation: fr ? 'Présence datée à vérifier' : 'Dated sighting to review',
    anchor: fr ? 'Scène du World Model' : 'World Model scene',
    reading: fr ? 'Chapitre cité dans l’analyse' : 'Chapter cited in the review',
    rating: fr ? 'Évaluation individuelle modifiée' : 'Individual rating changed',
    decision: fr ? 'Décision enregistrée' : 'Outcome recorded',
    scene: fr ? 'Indices communs' : 'Matching clues',
    pair: fr ? 'Personnages dans la même scène' : 'Characters in the same scene',
    assessment: fr ? 'Preuves ou note de la théorie modifiées' : 'Theory evidence or score changed',
    related: fr ? 'Hypothèse liée' : 'Related hypothesis',
    requires: fr ? 'Théorie requise' : 'Required theory',
  })
  const relations = $derived(
    new Map([
      ['requires', fr ? 'dépend de' : 'requires'],
      ['reinforces', fr ? 'renforce' : 'reinforces'],
      ['conflict', fr ? 'contredit' : 'conflicts with'],
      ['same', fr ? 'équivaut à' : 'equivalent to'],
    ]),
  )
</script>

{#snippet reasons(signals: Signals)}
  {#if signals.length}
    <ul>
      {#each signals as signal, i (i)}
        <li>
          {labels[signal.kind]}
          {#if signal.source}
            · <a href={$link(signal.source.href)}>{signal.source.title}</a>{/if}
          {#if signal.actors?.length}
            · {signal.actors.join(', ')}{/if}
          {#if signal.terms?.length}
            · {signal.terms.join(', ')}{/if}
          {#if signal.via}
            · {relations.get(signal.relation ?? '') ?? ''} {signal.via}{/if}
        </li>
      {/each}
    </ul>
  {/if}
{/snippet}
{#snippet result(note: Report['candidates'][number]['outcome'])}
  {#if note}<p>
      <b>{note.before ?? '—'} → {note.after == null ? '—' : note.after + '/100'}</b> · {note[
        $locale
      ]}
      {#if 'source' in note && note.source}
        <a href={$link(note.source.href)}>Ch. {note.source.chapter}</a>
      {/if}
      {#if 'needsReview' in note && note.needsReview}
        <strong> · {fr ? 'À vérifier' : 'Check evidence'}</strong>
      {/if}
    </p>{/if}
{/snippet}
<section>
  <h2>
    {automatic
      ? fr
        ? 'Réévaluation automatique'
        : 'Automatic reassessment'
      : reviewed
        ? fr
          ? 'Réévaluation terminée'
          : 'Review complete'
        : fr
          ? 'À réévaluer'
          : 'Review queue'} · Ch. {review.chapter}
  </h2>
  <p>
    {review.candidates.length}/{review.theories}
    {fr ? 'théories' : 'theories'} · {review.flagged}/{review.hypotheses}
    {fr ? 'hypothèses' : 'hypotheses'}
  </p>
  {#if review.world}
    <p>
      World Model · {review.world.test}
      {fr ? 'tests exécutés' : 'tests run'} · {review.world.gap}
      {fr ? 'résultats indéterminés' : 'undetermined results'} · {review.world.outside}
      {fr ? 'hors périmètre' : 'outside scope'} · {review.world.changed}
      {fr ? 'réévaluations modifiées' : 'changed assessments'} · {review.world.affected}
      {fr ? 'notes influencées' : 'scores affected'}
    </p>
  {/if}
  <p>
    {#if automatic}
      {fr ? 'Notes modifiées' : 'Changed scores'} · {changed} / {outcomes.length}
      · {fr ? 'Sans note' : 'Unrated'} · {unrated}.
      {fr
        ? 'Les indices textuels restent à vérifier. Les prévisions initiales sont conservées.'
        : 'Text matches still need review. Original forecasts are preserved.'}
    {:else if reviewed}
      {fr
        ? 'Notes avant et après relecture du chapitre. Les prévisions initiales restent gelées.'
        : 'Scores before and after chapter review. Original forecasts remain locked.'}
    {:else}
      {fr
        ? 'Ces rapprochements automatiques servent à orienter la relecture. Ils ne changent aucune note ni aucun verdict.'
        : 'These automatic matches guide review. They do not change scores or verdicts.'}{/if}
  </p>
  {#each [1, 2, 3] as level (level)}
    {@const items = review.candidates.filter((x) => x.priority === level)}
    {#if items.length}
      <details>
        <summary>{levels[level]} · {items.length}</summary>
        {#each items as item (item.id)}
          <article>
            <h3><a href={$link(item.href)}>{item.id} · {item.title[$locale]}</a></h3>
            {@render result(item.outcome)}
            {@render reasons(item.signals)}
            {#each item.atoms as atom (atom.id)}
              <p><strong>{atom.claim[$locale]}</strong> · {atom.test[$locale]}</p>
              {#if atom.world}
                {@const check = atom.world.feasibility}
                <p>
                  World Model · {worldLabels[check.status]} · {check.label[$locale]}
                  {#if check.measurement}
                    {#each check.anchors as ref (ref.eventId ?? ref.chapter)}
                      {#if ref.eventId}<a href={$link('/events/' + encodeURIComponent(ref.eventId))}
                          >Ch. {ref.chapter}</a
                        >{:else}<a href={$link('/chapters/' + ref.chapter)}>Ch. {ref.chapter}</a
                        >{/if}
                    {/each}
                  {/if}
                  {#if atom.world.impact}
                    · {fr ? 'Effet sur la note' : 'Score impact'}
                    {atom.world.impact > 0 ? '+' : ''}{atom.world.impact}
                  {/if}
                  {#if check.encounter}
                    <a href={$link('/events/' + encodeURIComponent(check.encounter.eventId))}
                      >Ch. {check.encounter.chapter}</a
                    >
                  {/if}
                </p>
              {/if}
              {@render result(atom.outcome)}
              {@render reasons(atom.signals)}
            {/each}
          </article>
        {/each}
      </details>
    {/if}
  {/each}
  {#if !review.scenes}<p>
      {fr
        ? 'Aucune scène indexée pour ce chapitre. Vérifier les données du chapitre.'
        : 'No scenes indexed for this chapter. Check chapter data.'}
    </p>{/if}
</section>

<style>
  section {
    overflow-wrap: anywhere;
  }
  summary {
    cursor: pointer;
    padding: 0.6rem 0;
  }
  article {
    border-top: 1px solid var(--line-subtle);
    padding: 0.5rem 0;
  }
  ul {
    color: var(--text-secondary);
    padding-left: 1.2rem;
  }
  li {
    margin-block: 0.35rem;
  }
</style>
