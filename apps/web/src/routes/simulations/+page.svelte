<script lang="ts">
  import { page } from '$app/stores'
  import { resultCard } from '$lib/seo/appCard'
  import SimulationShare from '$lib/components/simulations/SimulationShare.svelte'
  import ScenarioFacts from '$lib/nen/ScenarioFacts.svelte'
  import ForkEvent from '$lib/components/simulations/ForkEvent.svelte'
  import type { PageData, ActionData } from './$types'
  import Seo from '$lib/components/Seo.svelte'
  import PlanMap from '$lib/components/map/PlanMap.svelte'
  import { NenWhyPanel } from '$lib/nen'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { link, t, locale } from '$lib/i18n'
  import MorenaBranchPanel from '$lib/components/simulations/MorenaBranchPanel.svelte'
  import ContagionDashboard from '$lib/nen/ContagionDashboard.svelte'

  let { data, form }: { data: PageData; form: ActionData } = $props()
  let entities = $derived(Object.values(data.branch?.snapshot?.entities || {}))
  let effects = $derived(Object.values(data.branch?.snapshot?.effects || {}))
  let selectedAction = $derived(
    data.actions.find((action) => action.id === data.selection.actionId) ?? null,
  )
</script>

<Seo
  card={resultCard('simulations', $page.url)}
  title={$t.simulations.seoTitle}
  description={$t.simulations.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.simulations.breadcrumb, path: $link('/simulations') },
  ])}
/>

<div class="lab">
  <header>
    <h1>{$t.simulations.title}</h1>
    <span>{$t.simulations.intro}</span>
    <a href={$link('/scenarios')}
      >{$locale === 'fr' ? 'Scénarios politiques' : 'Political scenarios'} →</a
    >
  </header>

  {#if data.branchError}
    <aside class="error">
      <strong>{$t.simulations.branchUnavailable}</strong><span>{data.branchError}</span>
    </aside>
  {/if}
  {#if form?.message}<aside class="error"><span>{form.message}</span></aside>{/if}

  <section class="panel create-panel">
    <div>
      <h2>{$t.simulations.forkTitle}</h2>
    </div>
    <form method="POST" action="?/create">
      <input type="hidden" name="ability" value={data.selection.abilityId} />
      <input type="hidden" name="action" value={data.selection.actionId ?? ''} />
      <label>
        {$t.simulations.canonicalEvent}
        <ForkEvent events={data.events} selected={data.selectedForkId} />
      </label>
      <label>
        {$t.simulations.rulePolicy}
        <select name="mode">
          <option value="rule-compatible">{$t.simulations.policies.ruleCompatible}</option>
          <option value="strict-canon">{$t.simulations.policies.strictCanon}</option>
          <option value="sandbox">{$t.simulations.policies.sandbox}</option>
        </select>
      </label>
      <button type="submit" disabled={!data.events.length}>{$t.simulations.createBranch}</button>
    </form>
  </section>

  {#if data.branch}
    <section class="branch-grid">
      <article class="panel branch-state">
        <div class="heading">
          <h2>{$t.simulations.branchStateTitle}</h2>
        </div>
        <dl>
          <div>
            <dt>{$t.simulations.id}</dt>
            <dd>{data.branch.branch.id}</dd>
          </div>
          <div>
            <dt>{$t.simulations.policy}</dt>
            <dd>{data.branch.branch.rulePolicy}</dd>
          </div>
          <div>
            <dt>{$t.simulations.fork}</dt>
            <dd>
              {$t.simulations.forkValue(
                data.branch.branch.forkCursor.chapterNumber,
                data.branch.branch.forkCursor.ordinal,
              )}
            </dd>
          </div>
          <div>
            <dt>{$t.simulations.currentCursor}</dt>
            <dd>{data.branch.snapshot.cursor.ordinal}</dd>
          </div>
          <div>
            <dt>{$t.simulations.entities}</dt>
            <dd>{entities.length}</dd>
          </div>
          <div>
            <dt>{$t.simulations.activeEffects}</dt>
            <dd>{effects.filter((effect) => effect.state === 'ACTIVE').length}</dd>
          </div>
        </dl>
        <SimulationShare branch={data.branch} />
      </article>

      <article class="panel ability-panel">
        <div class="heading">
          <h2>{$t.simulations.executeTitle}</h2>
        </div>
        <p>{$t.simulations.executeCopy}</p>

        <!-- A GET form: the selection lives in the URL, so the plan is computed
             server-side and the panel works without any client-side JavaScript. -->
        <form method="GET" action={$link('/simulations')}>
          <input type="hidden" name="branch" value={data.branch.branch.id} />
          <label>
            {$t.simulations.ability}
            <select name="ability">
              {#each data.abilities as ability (ability.id)}
                <option value={ability.id} selected={ability.id === data.selection.abilityId}
                  >{ability.name}{ability.owner ? ` · ${ability.owner}` : ''}</option
                >
              {/each}
            </select>
          </label>
          <label>
            {$t.simulations.action}
            <select name="action">
              {#each data.actions as action (action.id)}
                <option value={action.id} selected={action.id === data.selection.actionId}
                  >{action.label}{action.visibility === 'available'
                    ? ''
                    : ` · ${action.visibility}`}</option
                >
              {/each}
              {#if data.actions.length === 0}
                <option value="">{$t.simulations.noActions}</option>
              {/if}
            </select>
          </label>
          <label
            >{$t.simulations.actorReference}<input
              name="actor"
              value={data.selection.actorId}
              required
            /></label
          >
          <label>
            {$t.simulations.targetEntity}
            <select name="target">
              <option value="">{$t.simulations.selectTarget}</option>
              {#each entities.filter((entity) => entity.id !== data.selection.actorId) as entity (entity.id)}
                <option value={entity.id} selected={entity.id === data.selection.targetId}
                  >{entity.label} · {entity.kind}</option
                >
              {/each}
            </select>
          </label>
          <ScenarioFacts
            ability={data.selection.abilityId}
            action={data.selection.actionId}
            {entities}
            effects={data.branch.snapshot.effects}
            abilities={data.abilities}
          />
          <button type="submit">{$t.simulations.planAction}</button>
        </form>

        {#if selectedAction?.hint}
          <p class="hint">{selectedAction.hint}</p>
        {/if}

        {#if data.plan}
          <NenWhyPanel plan={data.plan} />
        {/if}

        <form method="POST" action="?/activate">
          <input type="hidden" name="branchId" value={data.branch.branch.id} />
          <input type="hidden" name="abilityId" value={data.selection.abilityId} />
          <input type="hidden" name="actionId" value={data.selection.actionId ?? ''} />
          <input type="hidden" name="actorId" value={data.selection.actorId} />
          <input type="hidden" name="targetId" value={data.selection.targetId ?? ''} />
          <ScenarioFacts
            ability={data.selection.abilityId}
            action={data.selection.actionId}
            {entities}
            effects={data.branch.snapshot.effects}
            abilities={data.abilities}
            hidden
          />
          <button type="submit" disabled={data.plan?.status !== 'AVAILABLE'}
            >{selectedAction
              ? $t.simulations.runAction(selectedAction.label)
              : $t.simulations.planAction}</button
          >
        </form>
      </article>
    </section>

    <section class="panel move-panel">
      <div class="heading">
        <h2>{$t.simulations.moveTitle}</h2>
      </div>
      <p>{$t.simulations.moveCopy}</p>
      <form method="POST" action="?/move">
        <input type="hidden" name="branchId" value={data.branch.branch.id} />
        <label>
          {$t.simulations.moveEntity}
          <select name="entityId" required>
            {#each entities as entity (entity.id)}
              <option value={entity.id}>{entity.label} · {entity.kind}</option>
            {/each}
          </select>
        </label>
        <label>
          {$t.simulations.moveDestination}
          <select name="locationId" required>
            {#each data.locations as location (location.id)}
              <option value={location.id}>{location.name}</option>
            {/each}
          </select>
        </label>
        <button type="submit" disabled={!entities.length}>{$t.simulations.moveSubmit}</button>
      </form>
    </section>

    {#if data.morena}
      <MorenaBranchPanel
        branchId={data.branch.branch.id}
        actorId="morena-prudo"
        targetId={data.selection.targetId}
        {entities}
        state={data.morena}
      />
      <ContagionDashboard
        game={data.morena.game}
        members={data.morena.members}
        progress={{
          witnessedMurder: data.morena.witnessed,
          member: data.morena.members[0] ?? null,
        }}
      />
    {/if}

    <section class="panel scene-panel">
      <div class="heading">
        <h2>{$t.simulations.sceneTitle}</h2>
      </div>

      <PlanMap
        markers={data.markers}
        tier={data.tier}
        emptyLabel={$t.simulations.noMarkers}
        elsewhereLabel={$t.simulations.markersElsewhere}
      />

      <div class="metrics">
        <span>{data.scene?.markers || 0}<small>{$t.simulations.markers}</small></span>
        <span>{data.scene?.effectLinks || 0}<small>{$t.simulations.effectLinks}</small></span>
        <span>{data.scene?.auraLayers || 0}<small>{$t.simulations.auraLayers}</small></span>
      </div>
      {#if effects.length}
        <div class="effects">
          {#each effects as effect (effect.id)}
            <article>
              <strong>{effect.kind}</strong><span>{effect.abilityId}</span><code
                >{effect.state}</code
              >
            </article>
          {/each}
        </div>
      {:else}
        <p class="empty">{$t.simulations.noEffects}</p>
      {/if}
    </section>
  {/if}
</div>

<style>
  .lab {
    max-width: 1280px;
    margin: 0 auto;
    padding: clamp(2rem, 4vw, 3.5rem) var(--page-gutter) 5rem;
    color: var(--text-primary);
  }
  header {
    margin-bottom: 2rem;
    border-left: 0;
    padding-left: 0;
  }
  header h1 {
    margin: 0 0 0.8rem;
    font-size: clamp(2.5rem, 5vw, 3.5rem);
    font-weight: 500;
    line-height: 1.1;
  }
  header span,
  .ability-panel > p,
  .empty {
    color: var(--text-muted);
    font-size: 0.8rem;
  }
  .panel {
    border: 0;
    border-radius: 0;
    background: none;
    padding: 1.5rem 0;
    border-top: 1px solid var(--line-subtle);
  }
  .create-panel > div,
  .heading {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    margin-bottom: 1rem;
  }
  .panel h2 {
    margin: 0;
    font-size: 1rem;
  }
  .create-panel form,
  .ability-panel form {
    display: grid;
    grid-template-columns: minmax(12rem, 2fr) minmax(10rem, 1fr) auto;
    gap: 0.8rem;
    align-items: end;
  }
  label {
    display: grid;
    gap: 0.35rem;
    color: var(--text-muted);
    font: 400 0.8rem/1.5 var(--font-sans);
    letter-spacing: 0;
    text-transform: none;
  }
  .create-panel :global(select),
  select,
  input {
    width: 100%;
    min-height: 2.6rem;
    border: 1px solid var(--line-strong);
    border-radius: 0.3rem;
    background: var(--surface-void);
    padding: 0.6rem;
    color: var(--text-primary);
  }
  button {
    min-height: 2.6rem;
    border: 1px solid var(--accent-gold);
    border-radius: 0.3rem;
    background: rgba(200, 169, 86, 0.1);
    padding: 0.6rem 1rem;
    color: var(--accent-gold-bright);
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  .branch-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    margin-top: 1rem;
  }
  .branch-state dl {
    display: grid;
    gap: 0.5rem;
    margin: 0;
  }
  .branch-state dl div {
    display: grid;
    grid-template-columns: 8rem 1fr;
    border-top: 1px solid var(--line-subtle);
    padding-top: 0.5rem;
  }
  .branch-state dt {
    color: var(--text-muted);
    font: 0.58rem var(--font-mono);
    text-transform: uppercase;
  }
  .branch-state dd {
    overflow-wrap: anywhere;
    margin: 0;
    font: 0.68rem var(--font-mono);
  }
  .ability-panel form {
    grid-template-columns: 1fr;
    margin-top: 1rem;
  }
  .ability-panel {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }
  .scene-panel,
  .move-panel {
    margin-top: 1rem;
  }
  .move-panel > p,
  .hint {
    color: var(--text-muted);
    font-size: 0.8rem;
  }
  .hint {
    margin: 0.2rem 0 0;
  }
  .metrics {
    margin-top: 1rem;
  }
  .metrics {
    display: flex;
    gap: 1rem;
  }
  .metrics > span {
    display: grid;
    min-width: 7rem;
    padding: 1rem;
    border: 1px solid var(--line-subtle);
    font: 1.8rem var(--font-mono);
  }
  .metrics small {
    color: var(--text-muted);
    font-size: 0.55rem;
    text-transform: uppercase;
  }
  .effects {
    display: grid;
    gap: 0.5rem;
    margin-top: 1rem;
  }
  .effects article {
    display: grid;
    grid-template-columns: 1fr 1fr auto;
    gap: 1rem;
    padding: 0.7rem;
    border-left: 2px solid #f06bb5;
    background: rgba(240, 107, 181, 0.06);
    font: 0.65rem var(--font-mono);
  }
  .effects span {
    color: var(--text-muted);
  }
  .effects code {
    color: #f06bb5;
  }
  .error {
    display: grid;
    gap: 0.25rem;
    margin-bottom: 1rem;
    border: 1px solid #8e3f43;
    border-radius: 0.4rem;
    background: rgba(142, 63, 67, 0.12);
    padding: 0.8rem;
    color: #ffaaaa;
    font-size: 0.7rem;
  }
  @media (max-width: 800px) {
    .create-panel form,
    .branch-grid {
      grid-template-columns: 1fr;
    }
    .metrics {
      flex-wrap: wrap;
    }
  }
</style>
