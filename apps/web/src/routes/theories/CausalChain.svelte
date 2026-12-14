<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { project, type Step, type Scenario, type Assumption } from '$lib/causal'
  let { steps, lab = false }: { steps: Step[]; lab?: boolean } = $props()
  let scenario = $state<Scenario>({})
  const fr = $derived($locale === 'fr')
  const model = $derived(project(steps, scenario))
  const target = $derived(model.focus === undefined ? undefined : steps[model.focus])
  const labels = {
    supported: ['Indice favorable', 'Supported by a clue'],
    opposed: ['Objection', 'Objection'],
    unknown: ['À établir', 'Unresolved'],
    mixed: ['Indices divergents', 'Mixed evidence'],
    confirmed: ['Confirmée', 'Confirmed'],
    refuted: ['Réfutée', 'Refuted'],
  }
  function toggle(i: number, value: Assumption) {
    if (scenario[i] === value) delete scenario[i]
    else scenario[i] = value
  }
</script>

<details open={lab}>
  <summary
    >{fr ? 'Chaîne causale proposée' : 'Proposed causal chain'} · {steps.length}
    {fr ? 'étapes' : 'steps'}</summary
  >
  <p>
    {fr
      ? 'Chaque étape dépend des numéros indiqués. Des indices sur deux événements ne prouvent pas que l’un a causé l’autre.'
      : 'Each step depends on the listed numbers. Evidence for two events does not prove that one caused the other.'}
  </p>
  <div aria-live="polite">
    {#if target && model.focus !== undefined}
      <strong>{fr ? 'Priorité de vérification' : 'Check first'} · {model.focus + 1}</strong>
      <p>{target.title[$locale]}</p>
      <p>{target.watch[$locale]}</p>
      <small
        >{fr ? 'Étapes qui en dépendent' : 'Dependent steps'} · {model.rows[model.focus]
          .impact}</small
      >
    {:else}
      <strong
        >{fr
          ? 'Toutes les étapes sont admises dans cette simulation.'
          : 'All steps are accepted in this simulation.'}</strong
      >
    {/if}
  </div>
  <p>
    {fr
      ? 'Simule une confirmation ou une réfutation. Seul ce scénario change, les scores restent intacts.'
      : 'Simulate confirmation or refutation. Only this scenario changes. Scores stay unchanged.'}
  </p>
  {#if Object.keys(scenario).length}
    <button onclick={() => (scenario = {})} type="button"
      >{fr ? 'Réinitialiser la simulation' : 'Reset simulation'}</button
    >
  {/if}
  <ol>
    {#each steps as step, i}
      {@const row = model.rows[i]}
      <li class:focus={model.focus === i}>
        <b>{step.title[$locale]}</b>
        {#if step.needs.length}
          <small>{fr ? 'Dépend de' : 'Requires'} {step.needs.map((n) => n + 1).join(' + ')}</small>
        {/if}
        <small
          >{labels[step.signal][fr ? 0 : 1]}
          {#each step.sources as source}
            <a href={$link(source.href)}>Ch. {source.chapter} ↗</a>
          {/each}
        </small>
        {#if scenario[i]}<strong>Simulation · {labels[row.signal][fr ? 0 : 1]}</strong>{/if}
        {#if row.blocked}
          <strong
            >{fr
              ? 'Voie bloquée par un prérequis réfuté'
              : 'Path blocked by a refuted prerequisite'}</strong
          >
        {/if}
        <p>{step.watch[$locale]}</p>
        <div role="group" aria-label={step.title[$locale]}>
          <button
            type="button"
            aria-pressed={scenario[i] === 'confirmed'}
            onclick={() => toggle(i, 'confirmed')}>{fr ? 'Si confirmée' : 'If confirmed'}</button
          >
          <button
            type="button"
            aria-pressed={scenario[i] === 'refuted'}
            onclick={() => toggle(i, 'refuted')}>{fr ? 'Si réfutée' : 'If refuted'}</button
          >
        </div>
      </li>
    {/each}
  </ol>
</details>

<style>
  details {
    margin: 1rem 0;
    padding: 0.85rem;
    border: 1px solid var(--line-subtle);
    border-radius: 0.65rem;
    overflow-wrap: anywhere;
    font-size: 0.95rem;
    line-height: 1.55;
  }
  summary,
  button {
    cursor: pointer;
  }
  summary,
  strong,
  a {
    color: var(--accent-gold-bright);
  }
  ol {
    padding-left: 1.45rem;
  }
  li {
    margin-top: 1rem;
    padding-left: 0.65rem;
    border-left: 2px solid var(--line-subtle);
  }
  li.focus {
    border-color: var(--accent-gold-bright);
  }
  p {
    margin: 0.5rem 0;
    color: var(--text-secondary);
  }
  small,
  strong {
    display: block;
    margin: 0.25rem 0;
  }
  a {
    margin-left: 0.3rem;
  }
  button {
    background: transparent;
    color: inherit;
    font: inherit;
    border: 1px solid currentColor;
    padding: 0.45rem 0.65rem;
    border-radius: 0.45rem;
  }
  button[aria-pressed='true'] {
    background: var(--accent-gold-bright);
    color: #171410;
  }
  div[role='group'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }
</style>
