<script lang="ts">
  import { STRIKE_RANGE } from '$lib/combat/resolve'
  import { rangeEvidence, closeEstimate, type Notebook, type Prediction } from '$lib/arena/notebook'
  let {
    book,
    french,
    close,
    choose,
  }: {
    book: Notebook
    french: boolean
    close?: () => void
    choose?: (choice: Prediction) => void
  } = $props()
  const estimate = $derived(closeEstimate(book))
  const ranges = { close: ['En mêlée', 'In melee'], far: ['À distance', 'At range'] }
  const choices: Prediction[] = ['close', 'far']
  const evidence = {
    single: [
      'Portée inconnue · change de distance pour tester cet effet.',
      'Range unknown · change distance to test this effect.',
    ],
    close: [
      'Hypothèse · mêlée requise. Recule pour la tester.',
      'Hypothesis · melee required. Back away to test it.',
    ],
    far: [
      'Hypothèse · distance requise. Rapproche-toi pour la tester.',
      'Hypothesis · distance required. Close in to test it.',
    ],
    both: [
      'Restriction démentie · cet effet a été vu en mêlée et à distance.',
      'Restriction disproved · this effect was seen in melee and at range.',
    ],
  }
  const conditions = {
    free: ['Cible libre à chaque activation', 'Target free on each cast'],
    expired: ['Aucun renforcement déjà actif', 'No active boost before each cast'],
    outside: ['Toujours hors de portée de mêlée', 'Always outside melee range'],
  }
  const labels = {
    bind: ['Entrave', 'Restraint'],
    enhance: ['Renforcement', 'Enhancement'],
    barrage: ['Tir à distance', 'Ranged attack'],
    impact: ['Impact', 'Impact'],
    link: ['Lien élastique', 'Elastic link'],
    unknown: ['Effet indéterminé', 'Unidentified effect'],
  }
  const counters = {
    bind: [
      'Garde tes distances avant la prochaine entrave.',
      'Keep your distance before the next restraint.',
    ],
    enhance: [
      'Temporise pendant le renforcement, puis reviens au contact.',
      'Wait out the boost, then close in.',
    ],
    barrage: ['Passe à couvert ou réduis la distance.', 'Take cover or close the gap.'],
    impact: ['Décale-toi avant le contact.', 'Sidestep before contact.'],
    link: [
      'Surveille le point d’ancrage avant de reculer.',
      'Check the anchor before backing away.',
    ],
    unknown: ['Observe à nouveau avec Gyo.', 'Observe again with Gyo.'],
  }
  const language = $derived(french ? 0 : 1)
  const title = $derived(french ? 'Hatsu adverse' : 'Opponent Hatsu')
  function value(n: number) {
    return n.toFixed(1).replace('.', french ? ',' : '.')
  }
</script>

<aside class:review={!close} aria-label={title} data-arena-intel>
  <header>
    <b>{title}</b>
    {#if close}<button type="button" onclick={close}>{french ? 'Reprendre' : 'Resume'}</button>{/if}
  </header>
  {#if book.lastTest?.prediction}
    {@const test = book.lastTest}
    <div data-test-result={test.actual === test.prediction ? 'correct' : 'wrong'} class="result">
      <b
        >{test.actual === test.prediction
          ? french
            ? 'Prévision juste'
            : 'Correct prediction'
          : french
            ? 'Prévision démentie'
            : 'Prediction disproved'}</b
      >
      · {book.correct}/{book.tests}
      <div>
        {ranges[book.lastTest.prediction][language]} → {labels[test.nature][language]} · {value(
          test.gap,
        )} m · {value(test.at)} s
      </div>
    </div>
  {/if}
  {#if choose}
    <section>
      <div>
        {french
          ? 'Où aura lieu la prochaine activation visible ?'
          : 'Where will the next visible cast happen?'}
      </div>
      <div class="choices">
        {#each choices as choice (choice)}
          <button
            type="button"
            aria-pressed={book.pending === choice}
            onclick={() => choose?.(choice)}
            >{ranges[choice][language]}<small
              >{choice === 'close' ? '≤' : '>'} {value(STRIKE_RANGE)} m</small
            ></button
          >
        {/each}
      </div>
      {#if book.pending}<div role="status">
          {french ? 'Hypothèse retenue' : 'Prediction saved'} · {ranges[book.pending][language]}
        </div>{/if}
    </section>
  {:else if book.pending}
    <div>
      {french ? 'Hypothèse non vérifiée' : 'Untested prediction'} · {ranges[book.pending][language]}
    </div>
  {/if}
  {#if estimate !== null}
    <details>
      <summary>{french ? 'Estimation en mêlée' : 'Estimated melee chance'} · {estimate}%</summary>
      {book.close}/{book.total}
      {french
        ? 'activations visibles en mêlée. On ajoute un cas fictif par option pour limiter les certitudes sur petit échantillon.'
        : 'visible casts in melee. One extra sample per option limits overconfidence with little evidence.'}
    </details>
  {/if}
  {#each book.notes as note (note.nature)}
    {@const evidenceKey = rangeEvidence(note)}
    <article>
      <b>{labels[note.nature][language]} × {note.count}</b>
      <div>{french ? 'Dernière activation à' : 'Last activation at'} {value(note.gap)} m</div>
      {#if note.reach !== null}<div>
          {french ? 'Contact observé jusqu’à' : 'Contact seen up to'}
          {value(note.reach)} m
        </div>{/if}
      {#if note.interval !== null}<div>
          {french ? 'Intervalle observé' : 'Observed interval'} · {value(note.interval)} s
        </div>{/if}
      {#if note.cost !== null && note.recovery !== null}
        <div>
          {french ? 'Mesure confirmée' : 'Confirmed reading'} · Gyo · −{value(note.cost)} aura · {french
            ? 'récupération'
            : 'recovery'}
          {value(note.recovery)} s
        </div>
        {#if note.duration !== null}<div>
            {french ? 'Durée de l’effet' : 'Effect duration'} · {value(note.duration)} s
          </div>{/if}
      {:else}
        <div class="unknown">
          {french
            ? 'Coût et récupération inconnus · observe avec Gyo'
            : 'Cost and recovery unknown · watch with Gyo'}
        </div>
      {/if}
      {#if evidenceKey}
        <div class="evidence">{evidence[evidenceKey][language]}</div>
      {/if}
      {#if note.count > 1 && note.condition}
        <div>{french ? 'Tendance' : 'Pattern'} · {conditions[note.condition][language]}</div>
      {/if}
      {#if note.count > 1 || note.cost !== null}
        <div class="tip">{french ? 'À essayer' : 'Try'} · {counters[note.nature][language]}</div>
      {:else}
        <div class="tip">
          {french
            ? 'Observe encore ou active Gyo pour trouver une parade.'
            : 'Watch again or use Gyo to find a counter.'}
        </div>
      {/if}
    </article>
  {:else}
    <div>
      {french
        ? 'Aucune activation observée. Garde ton adversaire en vue. Gyo permet de voir à travers In et de mesurer la dépense d’aura.'
        : 'No activation observed. Keep your opponent in sight. Gyo reveals In and measures aura use.'}
    </div>
  {/each}
  {#if book.recent.length}
    <details>
      <summary
        >{french ? 'Dernières observations' : 'Recent sightings'} · {book.recent.length}</summary
      >
      {#each book.recent as entry (entry)}
        <div class="row">
          <time>{value(entry.at)} s</time><span
            >{labels[entry.nature][language]}{entry.cost !== null ? ' · Gyo' : ''}</span
          ><span>{value(entry.gap)} m</span>
        </div>
      {/each}
    </details>
  {/if}
</aside>

<style>
  aside {
    position: absolute;
    z-index: 45;
    top: 51%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: min(26rem, 90vw);
    max-height: 58dvh;
    overscroll-behavior: contain;
    overflow: auto;
    pointer-events: auto;
    background: #081318f7;
    border: 1px solid #426064;
    border-radius: 12px;
    padding: 0 1rem 1rem;
    color: #e5efee;
    font: 0.9rem/1.5 system-ui;
    box-sizing: border-box;
  }
  aside.review {
    position: static;
    transform: none;
    width: 100%;
    max-height: none;
    overflow: visible;
    text-align: left;
  }
  header {
    position: sticky;
    top: 0;
    background: #081318;
    padding: 0.65rem 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.6rem;
  }
  button {
    background: #b3f5de;
    color: #082321;
    padding: 0.55rem 0.75rem;
    border-radius: 6px;
    cursor: pointer;
    border: none;
  }
  article {
    padding: 0.5rem 0;
    border-top: 1px solid #34474a;
  }
  b {
    color: #f7ce8c;
  }
  .tip {
    color: #a6e8d2;
    margin-top: 0.4rem;
  }
  .choices,
  .row {
    display: flex;
    gap: 0.45rem;
    justify-content: space-between;
    margin: 0.4rem 0;
  }
  .row {
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
  }
  .choices button {
    flex: 1;
    background: #13272e;
    color: #dbedef;
    border: 1px solid #44616c;
  }
  .choices button[aria-pressed='true'] {
    background: #a6e8d2;
    color: #09221e;
    border-color: #a6e8d2;
    font-weight: 700;
  }
  .choices small {
    display: block;
  }
  .result {
    border-left: 3px solid #a6e8d2;
    padding-left: 0.6rem;
    margin-bottom: 0.6rem;
  }
  .result[data-test-result='wrong'] {
    border-color: #ff977c;
  }
  .evidence {
    color: #f7ce8c;
    margin-top: 0.35rem;
  }
  .unknown {
    color: #c6cad1;
  }
  summary {
    cursor: pointer;
    color: #a6e8d2;
    padding: 0.45rem 0;
  }
  section {
    margin-bottom: 0.65rem;
  }
  [role='status'] {
    color: #a6e8d2;
  }
</style>
