<script lang="ts">
  import { theoryEditions } from '$lib/i18n/theoryPath'
  import Dossier from './Dossier.svelte'
  import TheoryGraph from './TheoryGraph.svelte'
  import ScoreHistory from '../ScoreHistory.svelte'
  import Picker from './Picker.svelte'
  import EvidenceLinks from '../EvidenceLinks.svelte'
  import { theoryChapter, theoryEdition, link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import '../workspace/analysis.css'
  let {
    data,
    heading,
    arenaName,
    section,
  }: { data: PageData; heading: string; arenaName: string; section: string } = $props()
  const fr = $derived($locale === 'fr')
  const edition = $derived(section === 'edition')
  const lang = $derived(fr ? 0 : 1)
  const match = $derived(data.match)
  let left = $derived(match?.sides[0].id ?? '')
  let right = $derived(match?.sides[1].id ?? '')
  let scope = $derived(data.match ? 'all' : 'none')
  const scenes = $derived(match?.scenes ?? [])
  const shared = $derived(scenes.filter((s) => s.a.length && s.b.length))
  const visible = $derived(scope === 'shared' ? shared : scenes)
  const labels = [
    ['Incompatibles', 'Incompatible'],
    ['Dépendance', 'Dependency'],
    ['Complémentaires', 'Complementary'],
    ['Accord partiel', 'Partial agreement'],
    ['Personnages communs', 'Shared characters'],
    ['Même thème', 'Same topic'],
    ['Aucun lien établi', 'No established link'],
  ]
  const kinds = {
    conflict: ['Contradiction conditionnelle', 'Conditional conflict'],
    same: ['Même hypothèse', 'Same claim'],
    requires: ['A nécessite B', 'A requires B'],
    neededBy: ['B nécessite A', 'B requires A'],
    reinforces: ['Renforcement mutuel', 'Mutual support'],
  }
  const effects = {
    support: ['Indice favorable', 'Supporting clue'],
    objection: ['Objection', 'Objection'],
    context: ['Contexte', 'Context'],
    confirm: ['Confirmation', 'Confirmation'],
    refute: ['Réfutation', 'Refutation'],
  }
  const verdicts = {
    unknown: ['Indices insuffisants', 'Insufficient evidence'],
    open: ['En débat', 'Open'],
    confirmed: ['Confirmée', 'Confirmed'],
    refuted: ['Réfutée', 'Refuted'],
    conflict: ['Preuves contradictoires', 'Conflicting evidence'],
  }
  const base = $derived('/theories/arena?chapter=' + data.chapter)
  function pair(a: string, b: string) {
    return $link(base + '&a=' + a + '&b=' + b)
  }
</script>

<section
  class:theory-arena={edition}
  class:bw-analysis={!edition}
  id={edition ? 'analysis' : undefined}
>
  {#if edition}
    <a href={$link('/theories?chapter=' + data.chapter)}
      >← {fr ? 'Registre des théories' : 'Theory registry'}</a
    >
    <h1>{heading}</h1>
  {:else}
    <div class="bw-heading">
      <h2>
        {section === 'duel'
          ? fr
            ? 'Configurer le duel'
            : 'Set up duel'
          : (data.feature?.[$locale] ?? (fr ? 'Comparaison des pistes' : 'Theory comparison'))}
      </h2>
      <small>Ch. {data.chapter}</small>
    </div>
    {#if match && section !== 'duel' && section !== 'cases'}
      <div class="pair summary-pair">
        {#each match.sides as side, i (side.id)}
          <a href={$link(side.path + '?chapter=' + data.chapter)}
            ><b>{i ? 'B' : 'A'}</b>{side.current.title[$locale]}</a
          >
        {/each}
      </div>
    {/if}
  {/if}
  {#if edition || section === 'duel'}
    {#if data.feature}
      <a href={$link(base)}>{arenaName} {$theoryEdition === 'ar' ? '←' : '→'}</a>
    {/if}
    <p>
      {fr
        ? 'Confrontez deux théories avec les seuls indices disponibles à votre chapitre.'
        : 'Compare two theories using only the evidence available at your chapter.'}
    </p>
    {#if data.max >= 359}
      <form method="get" action={$link('/theories/arena')}>
        {#if match}
          {#key data}
            <Picker choices={data.choices} name="a" bind:selected={left} other={right} />
            <Picker choices={data.choices} name="b" bind:selected={right} other={left} />
          {/key}
        {/if}
        <label
          >{fr ? 'Chapitre' : 'Chapter'}
          <input
            type="number"
            name="chapter"
            min="359"
            max={data.max}
            value={data.chapter}
            required
          />
        </label>
        <button>{fr ? 'Comparer' : 'Compare'}</button>
      </form>
    {/if}
    {#if !edition}
      <details class="languages">
        <summary>{fr ? 'Autres langues' : 'Other languages'}</summary>
        <div class="bw-chips">
          {#each theoryEditions as { code, tag, name } (code)}<a
              data-sveltekit-reload
              href={'/' +
                code +
                (data.feature?.path ?? '/theories/arena') +
                '?chapter=' +
                data.chapter +
                (match ? '&a=' + match.sides[0].id + '&b=' + match.sides[1].id : '')}
              hreflang={tag}>{name}</a
            >
          {/each}
        </div>
      </details>
    {/if}
  {/if}
  {#if match}
    {@const [a, b] = match.sides}
    {@const relation = match.relation}
    {#if edition || section === 'comparison'}
      <div class="tools" class:bw-chips={!edition}>
        <a href={pair(b.id, a.id) + (edition ? '' : '#comparison')}
          >B ⇄ A · {fr ? 'Inverser' : 'Swap'}</a
        >
        <a href="#scenes"
          >{fr ? 'Scènes communes' : 'Shared scenes'} · {shared.length}/{scenes.length}</a
        >
        <a href="#graph">{fr ? 'Explorer les liens' : 'Explore connections'}</a>
      </div>
      <div class="finding" id={edition ? 'comparison' : undefined}>
        <strong
          >{relation.rank === 6 && (match.checks.length || match.prompt)
            ? fr
              ? 'Comparaison ciblée'
              : 'Focused comparison'
            : labels[relation.rank][lang]}</strong
        >
        {#if relation.complement}<p>{relation.complement[$locale]}</p>{/if}
        {#if relation.requiredBy}<p>
            {relation.requiredBy === 'a' ? 'A' : 'B'}
            {fr ? 'nécessite' : 'requires'}
            {relation.requiredBy === 'a' ? 'B' : 'A'}.
          </p>{/if}
        {#if data.names.length}<p>
            {fr ? 'En commun' : 'In common'} · {data.names.join(' · ')}
          </p>{/if}
        {#if match.prompt}<h3>{fr ? 'Question de comparaison' : 'Comparison question'}</h3>
          <p>{match.prompt[$locale]}</p>{/if}
        {#if match.checks.length}
          <h3>{fr ? 'Liens entre hypothèses' : 'Links between claims'}</h3>
          <p>
            {fr
              ? 'Ces liens concernent uniquement les propositions citées. Ils ne modifient pas les scores.'
              : 'These links apply only to the claims shown. Scores are unchanged.'}
          </p>
          {#each match.checks as check (check)}
            <div class="claim">
              <small>{kinds[check.kind][lang]}</small>
              <div class="pair">
                <p>A · {check.a[$locale]}</p>
                <p>B · {check.b[$locale]}</p>
              </div>
              <strong>{check.reason[$locale]}</strong>
            </div>
          {/each}
        {/if}
        {#if relation.rank >= 4 && !match.checks.length && !match.prompt}
          <p>
            {fr
              ? 'Aucune opposition logique documentée. Un personnage commun ne suffit pas à établir un accord.'
              : 'No documented logical conflict. A shared character alone does not establish agreement.'}
          </p>
        {/if}
      </div>
      {#each relation.answers as point (point.question.en)}
        <h3>{point.question[$locale]}</h3>
        <div class="pair">
          {#each [point.a, point.b] as answer, i (i)}
            <b>{i ? 'B' : 'A'} · {answer ? (fr ? 'Oui' : 'Yes') : fr ? 'Non' : 'No'}</b>
          {/each}
        </div>
      {/each}
      <h2>{fr ? 'Ce qu’il faudrait vérifier' : 'What would settle each claim?'}</h2>
      <div class="pair">
        {#each match.sides as side, i (side.id)}
          <div>
            {#each side.current.hypotheses as claim, j (claim.id)}
              <div class="claim">
                <small
                  >{i ? 'B' : 'A'}{j + 1} · {verdicts[side.assessment.claims[j].verdict][
                    lang
                  ]}</small
                >
                <strong>{claim.claim[$locale]}</strong>
                <p>{claim.test[$locale]}</p>
              </div>
            {/each}
          </div>
        {/each}
      </div>
    {/if}
    {#if edition || section === 'cases'}
      <div class="pair">
        {#each match.sides as side, i (side.id)}
          <article>
            <small
              >{i ? 'B' : 'A'} · {side.id.startsWith('bw-')
                ? side.id.toUpperCase() + ' · '
                : ''}V{side.version} · {$theoryChapter(side.current.chapter)}</small
            >
            <h2>
              <a href={$link(side.path + '?chapter=' + data.chapter)}
                >{side.current.title[$locale]}</a
              >
            </h2>
            <b
              >{#if side.assessment.score !== null}{side.assessment.score}/100 ·
              {/if}{verdicts[side.assessment.verdict][lang]}</b
            >
            <p>{side.current.summary[$locale]}</p>
            <ScoreHistory
              history={side.history}
              chapter={data.chapter}
              assessment={side.assessment}
            />
            {#each side.current.sources as source (source.url)}
              <a href={source.url} rel="noreferrer">{source.author} · {source.published} ↗</a>
              {#if source.credit}<small>{source.credit[$locale]}</small>{/if}
            {/each}
            <Dossier {side} chapter={data.chapter} />
            <a href={$link(base + '&a=' + side.id + '#comparison')}>
              {fr
                ? 'Voir la comparaison proposée pour cette théorie'
                : 'See the suggested comparison for this theory'} →
            </a>
          </article>
        {/each}
      </div>
      <p>
        {fr
          ? 'Scores éditoriaux indépendants. Les liens externes peuvent contenir des spoilers.'
          : 'Independent editorial scores. External links may contain spoilers.'}
      </p>
    {/if}
    {#if edition || section === 'scenes'}
      <h2 id={edition ? 'scenes' : undefined}>
        {fr ? 'Les scènes à l’épreuve des deux théories' : 'Evidence by scene'}
      </h2>
      {#if scenes.length}
        <div class="tools">
          <button type="button" aria-pressed={scope === 'all'} onclick={() => (scope = 'all')}
            >{fr ? 'Toutes' : 'All'} · {scenes.length}</button
          >
          <button type="button" aria-pressed={scope === 'shared'} onclick={() => (scope = 'shared')}
            >{fr ? 'Communes' : 'Shared'} · {shared.length}</button
          >
        </div>
      {/if}
      {#each visible as scene (scene)}
        <div class="scene">
          <a href={$link(scene.href + '?chapter=' + data.chapter)}
            >{#if $theoryEdition === 'ja'}{$theoryChapter(scene.chapter)}{:else}{fr
                ? 'Chapitre'
                : 'Chapter'}
              {scene.chapter}{/if} ↗</a
          >
          <div class="pair">
            {#each [scene.a, scene.b] as evidence, i (i)}
              <div>
                {#each evidence as item (item)}
                  <small>{i ? 'B' : 'A'} · {effects[item.effect][lang]}</small>
                  <p>
                    {item.reason[$locale]}
                    <EvidenceLinks links={item.links} suffix={'?chapter=' + data.chapter} />
                  </p>
                {:else}
                  <p>
                    {i ? 'B' : 'A'} · {fr
                      ? 'Aucun argument associé à cette scène.'
                      : 'No argument linked to this scene.'}
                  </p>
                {/each}
              </div>
            {/each}
          </div>
        </div>
      {:else}
        {#if scope === 'shared'}<p role="status">
            {fr
              ? 'Aucune scène commune à ces deux théories.'
              : 'These theories share no indexed scenes.'}
          </p>{:else}
          <p>
            {fr ? 'Aucune scène indexée pour cette paire.' : 'No scenes indexed for this pair.'}
          </p>{/if}
      {/each}
    {/if}
    {#if edition || section === 'graph'}
      <h2 id={edition ? 'graph' : undefined}>
        {fr ? 'Graphe des relations' : 'Relationship graph'}
      </h2>
      <p>
        {fr
          ? 'Comparez une piste à A ou recentrez le graphe sur cette piste.'
          : 'Compare a branch with A or recenter the graph on that theory.'}
      </p>
      <p>
        {fr
          ? 'Les oppositions et les complémentarités reposent sur les propositions annotées par la rédaction. Les thèmes et personnages partagés servent à explorer le registre.'
          : 'Conflicts and complementary explanations rely on editorial annotations. Shared subjects and characters help you browse the registry.'}
      </p>
      <a class="swap" href={pair(b.id, a.id) + (edition ? '' : '#graph')}
        >B ⇄ A · {fr ? 'Inverser' : 'Swap'}</a
      >
      {#key match}<TheoryGraph {match} chapter={data.chapter} {labels} />{/key}
    {/if}
  {:else}
    <p role="status">
      {fr
        ? 'Il faut au moins deux théories visibles pour les comparer.'
        : 'At least two visible theories are needed for comparison.'}
    </p>
  {/if}
  {#if (edition || section === 'duel') && data.comparisons.length}
    <nav class="comparisons" aria-label={fr ? 'Comparaisons' : 'Comparisons'}>
      <h2>
        {fr
          ? 'Comparer les théories de la guerre de succession'
          : 'Compare Succession War theories'}
      </h2>
      {#each data.comparisons as item (item.slug)}
        {#if item.slug !== data.feature?.slug}
          <a href={$link(item.path + (data.historical ? '?chapter=' + data.chapter : ''))}
            >{item[$locale]} →</a
          >
        {/if}
      {/each}
    </nav>
  {/if}
</section>

<style>
  .comparisons {
    display: grid;
    gap: 0.8rem;
    margin-top: 2rem;
  }
  .comparisons a {
    padding: 0.6rem 0;
    border-bottom: 1px solid var(--line);
  }
</style>
