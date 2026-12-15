<script lang="ts">
  import ScoreHistory from '../ScoreHistory.svelte'
  import Picker from './Picker.svelte'
  import EvidenceLinks from '../EvidenceLinks.svelte'
  import { link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import './arena.css'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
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
  const base = $derived('/theories/arena?chapter=' + data.chapter)
  function pair(a: string, b: string) {
    return $link(base + '&a=' + a + '&b=' + b)
  }
</script>

<svelte:head><title>Theory Arena · Explore Black Whale</title></svelte:head>

<section class="theory-arena">
  <a href={$link('/theories?chapter=' + data.chapter)}
    >← {fr ? 'Registre des théories' : 'Theory registry'}</a
  >
  <h1>Theory Arena</h1>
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
        ? 'Choisissez une branche pour changer B ou inversez les rôles pour explorer ses liens.'
        : 'Select a branch to change B or swap sides to explore its links.'}
    </p>
    <p>
      {fr
        ? 'Les oppositions et les complémentarités reposent sur les propositions annotées par la rédaction. Les thèmes et personnages partagés servent à explorer le registre.'
        : 'Conflicts and complementary explanations rely on editorial annotations. Shared subjects and characters help you browse the registry.'}
    </p>
    <a class="swap" href={pair(b.id, a.id)}>B ⇄ A · {fr ? 'Inverser' : 'Swap'}</a>
    <nav aria-label={fr ? 'Théories liées' : 'Linked theories'} class="network">
      <strong>A · {a.current.title[$locale]}</strong>
      <div>
        {#each match.links as neighbour (neighbour.id)}
          <a
            href={pair(a.id, neighbour.id)}
            aria-current={neighbour.id === b.id ? 'page' : undefined}
          >
            <small>{labels[neighbour.rank][lang]}</small>{neighbour.title[$locale]}
          </a>
        {:else}
          <p>
            {fr ? 'Aucun lien répertorié à ce chapitre.' : 'No links recorded at this chapter.'}
          </p>
        {/each}
      </div>
    </nav>
  {:else}
    <p role="status">
      {fr
        ? 'Il faut au moins deux théories visibles pour les comparer.'
        : 'At least two visible theories are needed for comparison.'}
    </p>
  {/if}
</section>
