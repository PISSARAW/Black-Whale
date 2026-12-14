<script lang="ts">
  import CausalChain from '../CausalChain.svelte'
  import { link, locale } from '$lib/i18n'
  import type { PageProps } from './$types'
  import EvidenceLinks from '../EvidenceLinks.svelte'
  let { data, form }: PageProps = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Tester ma théorie' : 'Test my theory')
  const result = $derived(form?.result)
  const chapter = $derived(result?.chapter ?? data.chapter)
  const review = $derived(result?.review)
  const draft = $derived.by(() => {
    if (!result || !form?.text) return ''
    let cursor = 0
    let value = ''
    for (const [i, point] of result.points.entries()) {
      const start = form.text.indexOf(point.text, cursor)
      if (start < 0) return form.text
      const edits = review?.proposals.filter((row) => row.part === i).map((row) => row[$locale])
      const separator = result.path.length ? ($locale === 'fr' ? ' et ' : ' and ') : '\n'
      value += form.text.slice(cursor, start) + (edits?.length ? edits.join(separator) : point.text)
      cursor = start + point.text.length
    }
    return value + form.text.slice(cursor)
  })
  const index = $derived(fr ? 0 : 1)
  const reasons = {
    undated: [
      'Une scène différente ne suffit pas à écarter cette possibilité. Précise le chapitre.',
      'A different scene cannot exclude this possibility. Specify a chapter.',
    ],
    unparsed: [
      'Formulation ou nom non reconnu à cette limite de lecture.',
      'Wording or name not recognized at this reading limit.',
    ],
    missing: ['Aucune observation suffisante.', 'Insufficient observations.'],
    mixed: [
      'Les scènes donnent des indices opposés. Précise le chapitre.',
      'Scenes point in different directions. Specify a chapter.',
    ],
  }
  const kinds = {
    room: ['Chambre', 'Room'],
    pair: ['Présence commune', 'Co-presence'],
    nen: ['Nen', 'Nen'],
    state: ['État ou action', 'State or action'],
  }
  const example = $derived(
    fr
      ? 'Kurapika était dans la chambre 1014 au chapitre 370. Belerainte et Loberry étaient dans la même chambre au chapitre 370.'
      : 'Kurapika was in room 1014 in chapter 370. Belerainte and Loberry were in the same room in chapter 370.',
  )
</script>

<svelte:head><title>{title} · Black Whale</title></svelte:head>
{#snippet evidence(
  items: NonNullable<NonNullable<PageProps['form']>['result']>['points'][number]['examples'],
)}
  {#each items as item}
    <strong
      >{item.effect === 'support'
        ? fr
          ? 'Indice favorable'
          : 'Supporting clue'
        : fr
          ? 'Objection'
          : 'Objection'}</strong
    >
    <p>{item.reason[$locale]}</p>
    <a href={$link(item.href)}>Ch. {item.chapter} ↗</a>
    <EvidenceLinks links={item.links} />
  {/each}
{/snippet}
<section>
  <a href={$link('/theories?chapter=' + chapter)}>← {fr ? 'Théories de fans' : 'Fan theories'}</a>
  <h1>{title}</h1>
  {#if data.max < 359}
    <p>{fr ? 'Disponible à partir du chapitre 359.' : 'Available from chapter 359.'}</p>
  {:else}
    <p>
      {fr
        ? 'Écris jusqu’à huit affirmations. Sépare-les par des points et répète les noms et les dates. Le texte reste hors du catalogue public.'
        : 'Write up to eight statements. Separate them with periods and repeat names and dates. Your text stays out of the public catalogue.'}
    </p>
    <form method="POST">
      <label for="theory">{fr ? 'Ta théorie' : 'Your theory'}</label>
      <textarea
        id="theory"
        name="theory"
        required
        maxlength="1200"
        rows="5"
        placeholder={chapter >= 370 ? example : ''}
        value={form?.text ?? ''}
      ></textarea>
      {#if data.aiAvailable}
        <label class="semantic"
          ><input type="checkbox" name="semantic" value="yes" />
          {fr ? 'Aider à reformuler avec Ollama' : 'Help rephrase with Ollama'}</label
        >
        <p>
          {fr
            ? 'Les passages non reconnus qui ont des pistes de vérification seront envoyés au modèle du site. Tu pourras vérifier ses propositions avant de recalculer le score.'
            : 'Unrecognized passages with possible checks will be sent to the site’s model. You can review suggestions before rescoring.'}
        </p>
      {/if}
      <div class="controls">
        <label
          >{fr ? 'Lire jusqu’au chapitre' : 'Read through chapter'}
          <input
            name="chapter"
            type="number"
            min="359"
            max={data.max}
            required
            value={Math.max(359, chapter)}
          /></label
        >
        <button>{fr ? 'Vérifier les indices' : 'Check evidence'}</button>
      </div>
    </form>
    {#if form?.issue}
      <p role="alert">
        {form.issue === 'busy'
          ? fr
            ? 'Réessaie dans une minute.'
            : 'Try again in a minute.'
          : fr
            ? 'Saisis entre une et huit affirmations, dans la limite de 1 200 caractères.'
            : 'Enter one to eight statements within 1,200 characters.'}
      </p>
    {/if}
    <details>
      <summary
        >{fr ? 'Quelles phrases sont comprises ?' : 'Which statements are supported?'}</summary
      >
      <p>
        {fr
          ? 'Relie deux affirmations avec « donc » ou « parce que » pour examiner la chaîne proposée. Ajoute « au chapitre 370 » pour cibler les scènes de ce chapitre. Sans date, il recherche les observations disponibles jusqu’à ta limite. Il vérifie chaque affirmation séparément, sans établir de lien de cause à effet.'
          : 'Connect statements with “so” or “because” to inspect the proposed chain. Add “in chapter 370” to select scenes from that chapter. Otherwise it searches observations up to your limit. It checks each statement independently and cannot establish causation.'}
      </p>
      <ul>
        <li>
          {fr
            ? 'A est dans la chambre 1014. A et B sont dans des chambres différentes.'
            : 'A is in room 1014. A and B are in different rooms.'}
        </li>
        <li>
          {fr
            ? 'A a activé X. A maintient X. Utilise le nom du pouvoir dans le catalogue.'
            : 'A activated X. A maintains X. Use the catalogue name for the ability.'}
        </li>
        <li>
          {fr
            ? 'A est infecté. A est mort. A a proclamé la loi martiale.'
            : 'A is infected. A died. A declared martial law.'}
        </li>
      </ul>
    </details>
    {#if result}
      <h2>{fr ? 'Analyse' : 'Analysis'} · Ch. {result.chapter}</h2>
      {#if result?.path.length}{#key result.path}<CausalChain steps={result.path} lab />{/key}{/if}
      <p>
        {result.covered} / {result.points.length}
        {fr ? 'avec indice orienté' : 'with directional evidence'}
      </p>
      <strong
        >{result.score === null
          ? fr
            ? 'Score suspendu'
            : 'Score withheld'
          : (fr ? 'Plausibilité' : 'Plausibility') + ' · ' + result.score + ' / 100'}</strong
      >
      {#if result.path.length}
        <p>
          {fr
            ? 'Les scènes permettent de vérifier chaque point. Le score global reste suspendu tant que le lien causal relève de l’hypothèse.'
            : 'Scenes can support individual points. The overall score stays withheld while causation remains hypothetical.'}
        </p>
      {:else}
        <p>
          {fr
            ? 'Le score part de 50. Chaque scène distincte retenue ajoute ou retire 10 points. Une phrase non résolue suspend le total. Ce repère ne mesure pas une probabilité.'
            : 'The score starts at 50. Each distinct retained scene adds or subtracts 10 points. An unresolved statement suspends the total. This is not a probability.'}
        </p>
      {/if}
      {#each result.points as point, i}
        <article>
          <small>{i + 1} {point.kind ? kinds[point.kind][index] : ''}</small>
          <h3>{point.text}</h3>
          {#if point.reason}<p>{reasons[point.reason][index]}</p>{/if}
          {@render evidence(point.examples)}
          {#each review?.proposals.filter((row) => row.part === i) ?? [] as proposal}
            <div class="suggestion">
              <small>{fr ? 'Proposition IA · hors score' : 'AI suggestion · unscored'}</small>
              <h3>{proposal[$locale]}</h3>
              {#if proposal.reason}<p>{reasons[proposal.reason][index]}</p>{/if}
              {@render evidence(proposal.examples)}
            </div>
          {/each}
        </article>
      {/each}
      {#if review?.status === 'ready'}
        {#if result.path.length}
          <p>
            {fr
              ? 'Vérifie que les liens de cause à effet respectent ton hypothèse.'
              : 'Check that the causal links still reflect your hypothesis.'}
          </p>
        {/if}
        <form method="POST">
          <h2>{fr ? 'Vérifie les prémisses' : 'Review premises'}</h2>
          <p>
            {fr
              ? 'Une reformulation peut changer le sens ou laisser de côté une partie de ta théorie. Compare avec l’original, corrige le texte et garde au plus huit affirmations.'
              : 'Rephrasing may change the meaning or omit parts of your theory. Compare with the original, edit and keep up to eight statements.'}
          </p>
          <label for="draft"
            >{fr ? 'Version à vérifier sans IA' : 'Version to check without AI'}</label
          >
          <textarea id="draft" name="theory" required rows="6" maxlength="1200" value={draft}
          ></textarea>
          <input type="hidden" name="chapter" value={chapter} />
          <button>{fr ? 'Valider et recalculer' : 'Accept and recalculate'}</button>
        </form>
      {:else if review}
        <p role="status">
          {review.status === 'empty'
            ? fr
              ? 'Aucune reformulation à proposer.'
              : 'No rephrasing suggested.'
            : fr
              ? 'IA indisponible ou réponse invalide. L’analyse standard reste affichée.'
              : 'AI unavailable or invalid response. Standard analysis is still shown.'}
        </p>
      {/if}
    {/if}
  {/if}
</section>

<style>
  .suggestion {
    padding: 0.75rem 1rem;
    margin-top: 1rem;
    border-left: 2px solid var(--accent-gold-bright);
  }
  .semantic {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }
  section {
    max-width: 48rem;
    margin: auto;
    padding: 3rem 1.25rem 6rem;
    color: var(--text-primary);
    line-height: 1.55;
    overflow-wrap: anywhere;
  }
  h1,
  h2,
  h3 {
    font-family: var(--font-display);
    line-height: 1.18;
  }
  h1 {
    font-size: clamp(2rem, 6vw, 4rem);
    margin: 1rem 0;
  }
  h2 {
    margin-top: 2rem;
  }
  h3 {
    margin: 0.5rem 0 1rem;
  }
  a,
  small,
  strong {
    color: var(--accent-gold-bright);
  }
  p,
  details {
    color: var(--text-secondary);
  }
  form,
  article {
    margin: 1rem 0;
    padding: 1.2rem;
    border: 1px solid var(--line-subtle);
    border-radius: 0.7rem;
  }
  input,
  textarea,
  button {
    box-sizing: border-box;
    font: inherit;
    color: inherit;
    background: transparent;
    padding: 0.65rem;
    border: 1px solid currentColor;
    border-radius: 0.4rem;
  }
  textarea {
    display: block;
    width: 100%;
    margin: 0.6rem 0 1rem;
    resize: vertical;
  }
  .controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.8rem;
    flex-wrap: wrap;
  }
  button,
  summary {
    cursor: pointer;
  }
  button {
    background: var(--accent-gold-bright);
    color: #171410;
    font-weight: 700;
  }
</style>
