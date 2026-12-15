<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import ResultShare from '$lib/components/ResultShare.svelte'
  import { scenarioQuery } from '$lib/seo/resultShare'
  import { link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import '../war/war.css'
  let { data }: { data: PageData } = $props()
  const panel = $derived(data.panel)
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Scénarios politiques' : 'Political scenarios')
  const signed = (n: number) => (n > 0 ? '+' + n : String(n))
  const changed = $derived(panel?.rows.filter((row) => row.delta !== 0).length ?? 0)
  const query = $derived(
    panel?.model.source && data.chapter !== undefined
      ? scenarioQuery(data.chapter, panel.model)
      : '',
  )
</script>

<Seo
  {title}
  noindex
  card={{
    app: 'scenarios',
    query,
    result: query ? [data.chapter, changed, panel?.rows.length].join('.') : undefined,
  }}
/>
<div class="war-desk" data-hatsu-pass>
  <header>
    <small>Black Whale 01 / {fr ? 'Guerre de succession' : 'Succession War'}</small>
    <h1>{title}</h1>
    <p>
      {fr
        ? 'Si un acteur soutenait ou rejetait une proposition, qui suivrait sa position ? Comparez deux hypothèses à partir des relations documentées.'
        : 'If one participant backed or opposed a proposal, who would follow? Compare two hypotheses using documented relationships.'}
    </p>
  </header>
  {#if panel && data.chapter !== undefined}
    {@const m = panel.model}
    {#key data}
      <form action={$link('/scenarios')} method="GET">
        <label
          >{fr ? 'Chapitre' : 'Chapter'}<input
            type="number"
            name="chapter"
            min="0"
            max={data.max}
            value={data.chapter}
            required
          /></label
        >
        {#if panel.actors.length}
          <label
            >{fr ? 'Acteur initial' : 'Initiator'}<select name="source" required>
              {#if !m.source}<option value="" selected disabled>{fr ? 'Choisir' : 'Choose'}</option
                >{/if}
              {#each panel.actors as actor (actor.id)}<option
                  value={actor.id}
                  selected={actor.id === m.source}>{actor.name}</option
                >{/each}
            </select></label
          >
          <label
            >{fr ? 'Position' : 'Stance'}<select name="stance"
              ><option value="for" selected={m.stance > 0}>{fr ? 'Pour' : 'For'} (+100)</option
              ><option value="against" selected={m.stance < 0}
                >{fr ? 'Contre' : 'Against'} (−100)</option
              ></select
            ></label
          >
          <label
            >{fr ? 'Réaction du réseau' : 'Network response'}<select name="response">
              {#each [0.25, 0.5, 0.75] as rate, i (rate)}<option
                  value={rate}
                  selected={m.response === rate}
                  >{(fr ? ['Prudente', 'Modérée', 'Rapide'] : ['Cautious', 'Moderate', 'Rapid'])[i]} ·
                  {rate * 100}%</option
                >{/each}
            </select></label
          >
          <label
            >{fr ? 'Étapes' : 'Steps'}<input
              type="number"
              min="1"
              max="6"
              name="steps"
              value={m.steps}
              required
            /></label
          >
          <label
            >{fr ? 'Lien à retirer du scénario' : 'Link to remove in scenario'}<select name="omit">
              <option value="">{fr ? 'Aucun' : 'None'}</option>
              {#each panel.ties as t (t.id)}<option value={t.id} selected={m.omitted === t.id}
                  >{t.from} → {t.to} · {t.chapter}</option
                >{/each}
            </select></label
          >
        {/if}
        <button>{fr ? 'Comparer' : 'Compare'}</button>
        <a href={$link('/scenarios')}>{fr ? 'Réinitialiser' : 'Reset'}</a>
      </form>
    {/key}
    {#if !panel.actors.length}
      <p>
        {fr
          ? 'Aucune relation exploitable à ce chapitre.'
          : 'No usable relationships at this chapter.'}
      </p>
    {:else if !m.source}
      <p>
        {fr
          ? 'Acteur indisponible à ce chapitre. Choisissez un autre acteur.'
          : 'Participant unavailable at this chapter. Select another participant.'}
      </p>
    {:else}
      <small
        >{fr ? 'Simulation hypothétique' : 'Hypothetical simulation'} · Ch. {data.chapter}</small
      >
      <h2>{fr ? 'Position après' : 'Position after'} {m.steps} {fr ? 'étape(s)' : 'step(s)'}</h2>
      <p>
        {fr
          ? 'De −100 (opposition) à +100 (soutien). La référence conserve tous les liens avec une réaction de 50 %. Le scénario applique vos réglages.'
          : 'From −100 (opposition) to +100 (support). The reference keeps all links with a 50% response. The scenario uses your settings.'}
      </p>
      {@const scenarioPath = $link('/scenarios') + query}
      {#key scenarioPath}
        <ResultShare
          path={scenarioPath}
          summary={(fr ? 'Simulation hypothétique' : 'Hypothetical simulation') +
            ' · Ch. ' +
            data.chapter +
            ' · ' +
            (fr ? 'Positions différentes de la référence' : 'Positions differing from baseline') +
            ' · ' +
            changed +
            '/' +
            panel.rows.length}
        />
      {/key}
      <div class="grid">
        {#each panel.rows as row (row.id)}
          <section>
            <h3>{row.name}</h3>
            <small
              >{row.id === m.source
                ? fr
                  ? 'Position fixe'
                  : 'Fixed stance'
                : (fr ? 'Écart' : 'Difference') + ' ' + signed(row.delta)}</small
            >
            {#each [row.baseline, row.values] as series, i (i)}
              {@const score = series[m.steps]}
              <div class="score">
                {i === 0 ? (fr ? 'Référence' : 'Reference') : fr ? 'Scénario' : 'Scenario'}
                <strong>{signed(score)}</strong>
              </div>
              <div class="track">
                <span class:negative={score < 0} style:width={Math.abs(score) / 2 + '%'}></span>
              </div>
            {/each}
            <details>
              <summary>{fr ? 'Étapes depuis le départ' : 'Steps from start'}</summary>
              {#each row.values as value, k (k)}
                <div class="score">
                  <b>{k}</b><span>{signed(row.baseline[k])} → {signed(value)}</span>
                </div>
              {/each}
            </details>
          </section>
        {/each}
      </div>
      {#if panel.rows.length === 1}<p>
          {fr ? 'Aucune autre position ne change.' : 'No other position changes.'}
        </p>{/if}
      <details>
        <summary>{fr ? 'Comment lire ces valeurs ?' : 'How to read these values'}</summary>
        <p>
          {fr
            ? 'Les autres acteurs partent de zéro. À chaque étape, chacun se rapproche de la moyenne des positions reçues à l’étape précédente selon le taux choisi. Un conflit inverse le signe. Le contrôle et le patronage agissent dans le sens de la flèche, les autres liens dans les deux sens. Seules les trajectoires non nulles sont affichées.'
            : 'Others start at zero. At each step they move toward the average of incoming positions from the previous step at the selected rate. Conflict reverses the sign. Control and patronage follow the arrow, other links work both ways. Only nonzero trajectories are shown.'}
        </p>
        <p>
          {fr
            ? 'Les liens historiques sont supposés actifs. Les coefficients sont illustratifs. Ces scores ne mesurent ni une probabilité ni les intentions réelles des personnages.'
            : 'Historical links are assumed active. Coefficients are illustrative. Scores measure neither probabilities nor characters’ actual intentions.'}
        </p>
      </details>
    {/if}
    {#if panel.ties.length}
      <h2>{fr ? 'Relations documentées' : 'Documented relationships'}</h2>
      {#each panel.ties as t (t.id)}
        <details>
          <summary
            >{t.from} → {t.to} · {t.label} · Ch. {t.chapter}
            {t.id === m.omitted
              ? fr
                ? '(retiré du scénario)'
                : '(removed from scenario)'
              : ''}</summary
          >
          <p>{t.evidence}</p>
          <a href={$link('/war?view=network&since=' + t.chapter + '&chapter=' + t.chapter)}
            >{fr ? 'Voir le réseau' : 'View network'} · Ch. {t.chapter} →</a
          >
        </details>
      {/each}
    {/if}
  {:else}<p>
      {fr ? 'Catalogue temporairement indisponible.' : 'Catalogue temporarily unavailable.'}
    </p>{/if}
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
    gap: 1rem;
    margin: 1.5rem 0;
  }
  section {
    padding: 1.2rem;
    background: var(--surface-panel);
    border: 1px solid var(--line-default);
  }
  h3 {
    margin: 0 0 0.4rem;
  }
  small,
  a,
  strong {
    color: var(--accent-gold-bright);
  }
  .score {
    display: flex;
    justify-content: space-between;
    margin: 0.9rem 0 0.4rem;
    font-variant-numeric: tabular-nums;
  }
  .track {
    height: 0.45rem;
    background: var(--line-default);
    position: relative;
  }
  .track::after {
    content: '';
    position: absolute;
    left: 50%;
    top: -0.15rem;
    bottom: -0.15rem;
    border-left: 1px solid var(--text-secondary);
  }
  .track span {
    position: absolute;
    height: 100%;
    left: 50%;
    background: #76c5bd;
  }
  .track .negative {
    left: auto;
    right: 50%;
    background: #e58d76;
  }
  details {
    border-top: 1px solid var(--line-default);
    padding: 0.9rem 0;
  }
  section details {
    margin-top: 1.3rem;
    padding-bottom: 0;
  }
  summary {
    cursor: pointer;
  }
  p {
    max-width: 76ch;
    line-height: 1.6;
    color: var(--text-secondary);
  }
</style>
