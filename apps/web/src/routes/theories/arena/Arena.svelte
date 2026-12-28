<script lang="ts">
  import { absoluteUrl } from '$lib/seo/config'
  import Seo from '$lib/components/Seo.svelte'
  import { tools } from '$lib/guide/tools'
  import Dossier from './Dossier.svelte'
  import TheoryGraph from './TheoryGraph.svelte'
  import ScoreHistory from '../ScoreHistory.svelte'
  import Picker from './Picker.svelte'
  import EvidenceLinks from '../EvidenceLinks.svelte'
  import { theoryChapter, theoryEdition, link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import './arena.css'
  let { data }: { data: PageData } = $props()
  const arena = tools.find((tool) => tool.path === '/theories/arena')!
  const fr = $derived($locale === 'fr')
  const intro = $derived(
    $theoryEdition
      ? $theoryEdition === 'ko'
        ? '읽은 회차까지 공개된 헌터×헌터의 장면과 각 가설의 출처, 논거를 바탕으로 두 가설을 비교해 보세요.'
        : $theoryEdition === 'de'
          ? 'Vergleiche zwei Theorien zu Hunter × Hunter anhand ihrer Quellen, Argumente und der Hinweise im Manga bis zu deinem Lesestand.'
          : $theoryEdition === 'it'
            ? 'Confronta due teorie di Hunter × Hunter. Esamina le fonti, gli argomenti e gli indizi del manga fino al capitolo che hai letto.'
            : $theoryEdition === 'id'
              ? 'Bandingkan dua teori Hunter × Hunter. Telusuri sumber, argumen, dan bukti dari manga hingga bab yang sudah kamu baca.'
              : $theoryEdition === 'ar'
                ? 'قارن بين نظريتين عن «هانتر × هانتر» واستعرض مصادرهما وحججهما وشواهد المانغا حتى الفصل الذي بلغته.'
                : $theoryEdition === 'ja'
                  ? '『HUNTER×HUNTER』の2つの考察を、読んだ話までの描写や出典、論拠に基づいて比較します。'
                  : $theoryEdition === 'ru'
                    ? 'Сравните две теории по Hunter × Hunter, их источники и аргументы с учётом прочитанных глав.'
                    : $theoryEdition === 'pt-br'
                      ? 'Compare duas teorias de Hunter × Hunter, suas fontes e as pistas do mangá até o capítulo que você leu.'
                      : 'Compara dos teorías de Hunter × Hunter, sus fuentes y los indicios del manga hasta tu capítulo de lectura.'
      : arena[$locale][1],
  )
  const heading = $derived(
    data.feature?.[$locale] ??
      ($theoryEdition
        ? $theoryEdition === 'ko'
          ? '헌터×헌터 가설 아레나'
          : $theoryEdition === 'de'
            ? 'Theorien-Arena zu Hunter × Hunter'
            : $theoryEdition === 'it'
              ? 'Arena delle teorie di Hunter × Hunter'
              : $theoryEdition === 'id'
                ? 'Arena Teori Hunter × Hunter'
                : $theoryEdition === 'ar'
                  ? 'ساحة نظريات هانتر × هانتر'
                  : $theoryEdition === 'ja'
                    ? '『HUNTER×HUNTER』考察アリーナ'
                    : $theoryEdition === 'ru'
                      ? 'Сравнение теорий по Hunter × Hunter'
                      : $theoryEdition === 'pt-br'
                        ? 'Comparador de teorias de Hunter × Hunter'
                        : 'Comparador de teorías de Hunter × Hunter'
        : fr
          ? 'Comparateur de théories Hunter × Hunter'
          : 'Hunter × Hunter theory comparison'),
  )
  const description = $derived(
    data.feature && data.match
      ? data.match.sides.map((side) => side.current.title[$locale]).join(' · ') + ' — ' + intro
      : intro,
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

<Seo
  title={heading + ' · Theory Arena'}
  {description}
  translateJsonLd={false}
  jsonLd={{
    '@context': 'https://schema.org',
    '@type': data.feature ? 'WebPage' : 'WebApplication',
    name: heading,
    description,
    inLanguage: $theoryEdition === 'pt-br' ? 'pt-BR' : ($theoryEdition ?? $locale),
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
  {#if !$theoryEdition}{#each ['es', 'pt-br', 'ru', 'ja', 'ar', 'id', 'it', 'de', 'ko'] as code (code)}<a
        data-sveltekit-reload
        href={'/' +
          code +
          (data.feature?.path ?? '/theories/arena') +
          '?chapter=' +
          data.chapter +
          (match ? '&a=' + match.sides[0].id + '&b=' + match.sides[1].id : '')}
        hreflang={code === 'pt-br' ? 'pt-BR' : code}
        >{code === 'ko'
          ? '한국어'
          : code === 'de'
            ? 'Deutsch'
            : code === 'it'
              ? 'Italiano'
              : code === 'id'
                ? 'Bahasa Indonesia'
                : code === 'ar'
                  ? 'العربية'
                  : code === 'ja'
                    ? '日本語'
                    : code === 'ru'
                      ? 'Русский'
                      : code === 'es'
                        ? 'Español'
                        : 'Português (Brasil)'}</a
      >
    {/each}{/if}
  {#if data.feature}<a href={$link(base)}
      >{$theoryEdition
        ? $theoryEdition === 'ko'
          ? '가설 아레나'
          : $theoryEdition === 'de'
            ? 'Theorien-Arena'
            : $theoryEdition === 'it'
              ? 'Arena delle teorie'
              : $theoryEdition === 'id'
                ? 'Arena Teori'
                : $theoryEdition === 'ar'
                  ? 'ساحة النظريات'
                  : $theoryEdition === 'ja'
                    ? '考察アリーナ'
                    : $theoryEdition === 'ru'
                      ? 'Арена теорий'
                      : $theoryEdition === 'pt-br'
                        ? 'Arena de teorias'
                        : 'Arena de teorías'
        : 'Theory Arena'} →</a
    >{/if}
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
    <div class="finding" id="comparison">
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
    <div class="pair">
      {#each match.sides as side, i (side.id)}
        <article>
          <small
            >{i ? 'B' : 'A'} · {side.id.startsWith('bw-')
              ? side.id.toUpperCase() + ' · '
              : ''}V{side.version} · {$theoryChapter(side.current.chapter)}</small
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
    {#key match}<TheoryGraph {match} chapter={data.chapter} {labels} />{/key}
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
