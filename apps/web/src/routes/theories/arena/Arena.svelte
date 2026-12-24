<script lang="ts">
  import { absoluteUrl } from '$lib/seo/config'
  import Seo from '$lib/components/Seo.svelte'
  import { tools } from '$lib/guide/tools'
  import TheoryGraph from './TheoryGraph.svelte'
  import ScoreHistory from '../ScoreHistory.svelte'
  import Picker from './Picker.svelte'
  import EvidenceLinks from '../EvidenceLinks.svelte'
  import { link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import './arena.css'
  let { data }: { data: PageData } = $props()
  const arena = tools.find((tool) => tool.path === '/theories/arena')!
  const fr = $derived($locale === 'fr')
  const heading = $derived(
    data.feature?.[$locale] ??
      (fr ? 'Comparateur de théories Hunter × Hunter' : 'Hunter × Hunter theory comparison'),
  )
  const description = $derived(
    data.feature && data.match
      ? data.match.sides.map((side) => side.current.title[$locale]).join(' · ') +
          ' — ' +
          arena[$locale][1]
      : arena[$locale][1],
  )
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
  const route = $derived(
    data.collection.length && data.feature ? data.feature.path : '/theories/arena',
  )
  const base = $derived(route + '?chapter=' + data.chapter)
  function pair(a: string, b: string) {
    return $link(base + '&a=' + a + '&b=' + b)
  }
</script>

<Seo
  title={heading + ' · Theory Arena'}
  {description}
  translateJsonLd={false}
  jsonLd={{
    '@context': 'https://schema.org',
    '@type': data.feature ? 'WebPage' : 'WebApplication',
    name: heading,
    description,
    inLanguage: $locale,
    url: absoluteUrl($link(data.feature?.path ?? '/theories/arena')),
    ...(data.feature
      ? {
          about: match?.sides.map((side) => ({
            '@type': 'CreativeWork',
            name: side.current.title[$locale],
            url: absoluteUrl($link(side.path)),
          })),
        }
      : {
          applicationCategory: 'ReferenceApplication',
          operatingSystem: 'Web',
          isAccessibleForFree: true,
        }),
  }}
/>

<section class="theory-arena">
  <a href={$link('/theories?chapter=' + data.chapter)}
    >← {fr ? 'Registre des théories' : 'Theory registry'}</a
  >
  <h1>{heading}</h1>
  {#if data.feature}<a href={$link('/theories/arena?chapter=' + data.chapter)}>Theory Arena →</a
    >{/if}
  {#if data.collection.length}
    <p>
      {fr
        ? 'Coventoba a ramassé une pièce. Melody a reçu la sienne du prince. La Bête fera-t-elle une différence entre eux ?'
        : 'Coventoba picked up a coin. Melody received hers from the prince. Will the beast treat them differently?'}
    </p>
    <a href={$link('/mysteries/zhang-lei-coins?chapter=' + data.chapter)}
      >{fr ? 'Voir les fiches et leurs sources' : 'Explore the theories and their sources'} →</a
    >
  {/if}
  <p>
    {fr
      ? 'Confrontez deux théories avec les seuls indices disponibles à votre chapitre.'
      : 'Compare two theories using only the evidence available at your chapter.'}
  </p>
  {#if data.collection.length}
    <details class="coin-list">
      <summary>{fr ? 'Parcourir les pistes' : 'Browse theories'} · {data.collection.length}</summary
      >
      <ol>
        {#each data.collection as item (item.id)}
          <li>
            <small>{item.id.toUpperCase()} · {item.author}</small>
            <a href={$link(item.path + '?chapter=' + data.chapter)}>{item.title[$locale]}</a>
            {#if item.id !== left}
              <a class="versus" href={pair(left, item.id)}
                >{fr ? 'Comparer à' : 'Compare with'} {left.toUpperCase()} ↗</a
              >
            {/if}
          </li>
        {/each}
      </ol>
    </details>
  {/if}
  {#if data.max >= 359}
    <form method="get" action={$link(route)}>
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
          min={data.collection.length ? 403 : 359}
          max={data.max}
          value={data.chapter}
          required
        />
      </label>
      <button>{fr ? 'Comparer' : 'Compare'}</button>
    </form>
  {/if}
  {#if match}
    {@const [a, b] = match.sides}
    {@const relation = match.relation}
    <div class="tools">
      <a href={pair(b.id, a.id)}>B ⇄ A · {fr ? 'Inverser' : 'Swap'}</a>
      <a href="#scenes"
        >{fr ? 'Scènes communes' : 'Shared scenes'} · {shared.length}/{scenes.length}</a
      >
      <a href="#graph">{fr ? 'Explorer les liens' : 'Explore connections'} ↓</a>
    </div>
    <div class="finding">
      <strong>{labels[relation.rank][lang]}</strong>
      {#if relation.complement}<p>{relation.complement[$locale]}</p>{/if}
      {#if relation.requiredBy}<p>
          {relation.requiredBy === 'a' ? 'A' : 'B'}
          {fr ? 'nécessite' : 'requires'}
          {relation.requiredBy === 'a' ? 'B' : 'A'}.
        </p>{/if}
      {#if data.names.length}<p>
          {fr ? 'En commun' : 'In common'} · {data.names.join(' · ')}
        </p>{/if}
      {#if relation.rank >= 4}
        <p>
          {fr
            ? 'Aucune opposition logique documentée. Un personnage commun ne suffit pas à établir un accord.'
            : 'No documented logical conflict. A shared character alone does not establish agreement.'}
        </p>
      {/if}
    </div>
    <div class="pair">
      {#each match.sides as side, i (side.id)}
        <article>
          <small
            >{i ? 'B' : 'A'} · {side.id.startsWith('bw-')
              ? side.id.toUpperCase() + ' · '
              : ''}V{side.version} · Ch. {side.current.chapter}</small
          >
          <h2>
            <a href={$link(side.path + '?chapter=' + data.chapter)}>{side.current.title[$locale]}</a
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
        </article>
      {/each}
    </div>
    <p>
      {fr
        ? 'Scores éditoriaux indépendants. Les liens externes peuvent contenir des spoilers.'
        : 'Independent editorial scores. External links may contain spoilers.'}
    </p>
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
                >{i ? 'B' : 'A'}{j + 1} · {verdicts[side.assessment.claims[j].verdict][lang]}</small
              >
              <strong>{claim.claim[$locale]}</strong>
              <p>{claim.test[$locale]}</p>
            </div>
          {/each}
        </div>
      {/each}
    </div>
    <h2 id="scenes">{fr ? 'Les scènes à l’épreuve des deux théories' : 'Evidence by scene'}</h2>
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
          >{fr ? 'Chapitre' : 'Chapter'} {scene.chapter} ↗</a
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
    <h2 id="graph">{fr ? 'Graphe des relations' : 'Relationship graph'}</h2>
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
    <a class="swap" href={pair(b.id, a.id)}>B ⇄ A · {fr ? 'Inverser' : 'Swap'}</a>
    {#key match}<TheoryGraph {route} {match} chapter={data.chapter} {labels} />{/key}
  {:else}
    <p role="status">
      {fr
        ? 'Il faut au moins deux théories visibles pour les comparer.'
        : 'At least two visible theories are needed for comparison.'}
    </p>
  {/if}
  {#if data.comparisons.length}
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
  .coin-list {
    margin: 1rem 0;
    border-block: 1px solid var(--line);
    padding: 0.9rem 0;
  }
  .coin-list summary {
    cursor: pointer;
    color: var(--gold);
    font-weight: 600;
  }
  .coin-list ol {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
    gap: 1rem;
    list-style: none;
    padding: 0;
  }
  .coin-list li {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.35rem;
    border-top: 1px solid var(--line);
    padding-top: 0.75rem;
  }
  .coin-list .versus {
    font-size: 0.82rem;
    color: inherit;
    margin-top: auto;
  }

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
