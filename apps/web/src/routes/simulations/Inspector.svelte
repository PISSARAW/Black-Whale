<script lang="ts">
  import { enhance } from '$app/forms'
  import { finishSubmission } from '$lib/components/simulations/submit'
  import { page } from '$app/stores'
  import { locale, t } from '$lib/i18n'
  import { publicText } from '$lib/i18n/publicText'
  import { onDestroy } from 'svelte'
  import { goto } from '$app/navigation'
  import type { SubmitFunction } from '@sveltejs/kit'
  import ScenarioFacts from '$lib/nen/ScenarioFacts.svelte'
  import { scenarioFields } from '$lib/nen/scenarioFields'
  import {
    actorKey,
    word,
    nameOf,
    searchKey,
    portrait,
    pointFor,
    type Lab,
    type Panel,
  } from './model'
  import Mark from '../nen-academy/Mark.svelte'
  let {
    data,
    panel,
    busy,
    update,
    requestPick,
    moveId,
    dirty = $bindable(false),
    onApplied,
  }: {
    data: Lab
    panel: Panel
    busy: boolean
    update: (changes: Record<string, string>) => Promise<void>
    requestPick: (role: 'actor' | 'target' | 'move') => void
    moveId: string
    dirty?: boolean
    onApplied: () => void
  } = $props()
  let fr = $derived($locale === 'fr')
  let a = $derived(data.selection)
  let ability = $derived(data.abilities.find((item) => item.id === a.abilityId))
  let action = $derived(data.actions.find((item) => item.id === a.actionId))
  let fields = $derived(scenarioFields(a.abilityId, a.actionId))
  let active = $derived(actorKey(data, a.actorId))
  let target = $derived(a.targetId ? nameOf(data, a.targetId) : '')
  let plan = $derived(data.plan)
  let term = $state('')
  let place = $state('')
  let destination = $state('')
  let pending = $state(false)
  let form = $state<HTMLFormElement>()
  let timer: ReturnType<typeof setTimeout>
  let serial = 0
  let query = $derived(searchKey(term))
  let options = $derived(
    data.abilities.filter(
      (item) =>
        item.id === a.abilityId ||
        searchKey(item.name + ' ' + nameOf(data, item.owner ?? '')).includes(query),
    ),
  )
  let locations = $derived(
    data.locations.filter((l) => searchKey(l.name).includes(searchKey(place))),
  )
  const text = (s: string) => word(publicText(s, $locale, $page.data.localizedContent), fr)
  let valid = $derived(
    !dirty &&
      !busy &&
      !pending &&
      plan?.status === 'AVAILABLE' &&
      !!action &&
      action.visibility !== 'locked' &&
      action.visibility !== 'hidden',
  )
  let effects = $derived(
    data.branch.snapshot.effects.map((e, i) => ({
      ...e,
      label: word(e.kind, fr) + ' · ' + (i + 1),
    })),
  )
  let entities = $derived(
    data.branch.snapshot.entities.map((e) => ({
      ...e,
      label: e.label.replace(/ (Body|Consciousness)$/, '') + ' · ' + word(e.kind, fr),
    })),
  )
  let execute = $derived(
    ability?.id === 'bungee-gum' && action?.id === 'attach' && target
      ? (fr ? 'Attacher le Bungee Gum à ' : 'Attach Bungee Gum to ') + target
      : (action ? text(action.label) : $t.simulations.planAction) + (target ? ' → ' + target : ''),
  )
  function prepare() {
    const values = new FormData(form)
    return Object.fromEntries(
      fields.map((f) => ['nen_' + f.key, String(values.get('nen_' + f.key) ?? '')]),
    )
  }
  function changeFacts(e: Event) {
    const node = e.target as HTMLInputElement
    if (!node.name?.startsWith('nen_')) return
    clearTimeout(timer)
    dirty = true
    const id = ++serial
    timer = setTimeout(
      async () => {
        await update(prepare())
        if (serial === id) dirty = false
      },
      node instanceof HTMLSelectElement ? 0 : 450,
    )
  }
  onDestroy(() => {
    clearTimeout(timer)
    serial++
    dirty = false
  })
  function chooseAbility(id: string) {
    const owner = data.abilities.find((item) => item.id === id)?.owner
    term = ''
    void update({ ability: id, actor: owner ?? a.actorId, action: '' })
  }
  const submit: SubmitFunction = ({ cancel, formData }) => {
    if (
      pending ||
      busy ||
      (!formData.has('locationId') &&
        (!valid ||
          formData.get('actionId') !== a.actionId ||
          formData.get('abilityId') !== a.abilityId))
    ) {
      cancel()
      return
    }
    pending = true
    return async ({ result, update: refresh }) => {
      try {
        if (result.type === 'redirect') {
          await goto(result.location, { noScroll: true, keepFocus: true, invalidateAll: true })
          onApplied()
        } else await finishSubmission(result, refresh)
      } finally {
        pending = false
      }
    }
  }
</script>

{#snippet who(id: string, role: 'actor' | 'target' | 'move', label: string)}
  {@const person = data.people.find((p) => p.id === id || p.slug === id)}
  {@const image = portrait(person?.slug)}
  <button type="button" class="who" onclick={() => requestPick(role)}>
    {#if image}<img alt="" src={image} />{:else}<span class="blank"
        ><Mark name="double" size={18} /></span
      >{/if}
    <span
      ><small>{label}</small><strong>{id ? nameOf(data, id) : fr ? 'Choisir' : 'Choose'}</strong
      ></span
    >
    <Mark name="down" size={16} />
  </button>
{/snippet}
{#if panel === 'move'}
  <form method="POST" class="editor" action="?/move" use:enhance={submit}>
    <input type="hidden" name="branchId" value={data.branch.branch.id} />
    <input type="hidden" name="revision" value={data.branch.snapshot.cursor.ordinal} />
    <input type="hidden" name="entityId" value={moveId} />
    <input type="hidden" name="ability" value={a.abilityId} />
    <input type="hidden" name="actor" value={a.actorId} />
    <input type="hidden" name="action" value={a.actionId ?? ''} />
    <input type="hidden" name="target" value={a.targetId ?? ''} />
    {@render who(moveId, 'move', fr ? 'Déplacer' : 'Move')}
    <p>
      {pointFor(data, moveId)?.locationLabel ?? (fr ? 'Position inconnue' : 'Unknown position')}
    </p>
    <input
      type="search"
      aria-label={fr ? 'Rechercher un lieu' : 'Find a location'}
      placeholder={fr ? 'Rechercher un lieu…' : 'Find a location…'}
      bind:value={place}
      oninput={() => (destination = '')}
    />
    <label
      >{$t.simulations.moveDestination}
      <select name="locationId" required bind:value={destination}>
        <option value="">{fr ? 'Choisir un lieu' : 'Choose a location'}</option>
        {#each locations as l (l.id)}<option value={l.id}>{text(l.name)}</option>{/each}
      </select>
    </label>
    <div class="commit">
      <button class="primary" type="submit" disabled={!moveId || !destination || pending || busy}
        >{fr ? 'Déplacer' : 'Move'} {nameOf(data, moveId)}</button
      >
    </div>
  </form>
{:else}
  <form
    method="POST"
    class="editor ability-panel"
    action="?/activate"
    bind:this={form}
    oninput={changeFacts}
    use:enhance={submit}
  >
    <input type="hidden" name="branchId" value={data.branch.branch.id} />
    <input type="hidden" name="revision" value={data.branch.snapshot.cursor.ordinal} />
    <input type="hidden" name="actorId" value={a.actorId} />
    <input type="hidden" name="targetId" value={a.targetId ?? ''} />
    {@render who(active, 'actor', fr ? 'Acteur' : 'Actor')}
    <details class="catalog">
      <summary>{fr ? 'Chercher une capacité' : 'Find an ability'}</summary>
      <input
        type="search"
        aria-label={fr ? 'Rechercher une capacité' : 'Search abilities'}
        placeholder={fr ? 'Nom ou personnage…' : 'Name or character…'}
        bind:value={term}
      />
      {#if term}
        <div class="hits">
          {#each options.filter((o) => o.id !== a.abilityId) as item (item.id)}
            <button type="button" onclick={() => chooseAbility(item.id)}
              >{item.name} · {nameOf(data, item.owner ?? '')}</button
            >
          {:else}<p>{fr ? 'Aucun autre résultat' : 'No other hits'}</p>{/each}
        </div>
      {/if}
    </details>
    <label
      >{$t.simulations.ability}
      <select
        name="abilityId"
        disabled={busy}
        onchange={(e) => chooseAbility(e.currentTarget.value)}
      >
        {#each options as item (item.id)}<option selected={item.id === a.abilityId} value={item.id}
            >{item.name}{item.owner ? ' · ' + nameOf(data, item.owner) : ''}</option
          >{/each}
      </select>
    </label>
    <label
      >{$t.simulations.action}
      <select
        name="actionId"
        disabled={busy}
        onchange={(e) => update({ action: e.currentTarget.value })}
      >
        {#each data.actions as item (item.id)}<option
            value={item.id}
            selected={item.id === a.actionId}>{text(item.label)}</option
          >
        {:else}<option value="">{$t.simulations.noActions}</option>{/each}
      </select>
    </label>
    <div class="aim">
      {@render who(a.targetId ?? '', 'target', fr ? 'Cible' : 'Target')}
      {#if a.targetId}<button
          type="button"
          aria-label={fr ? 'Retirer la cible' : 'Clear target'}
          onclick={() => update({ target: '' })}><Mark name="close" size={17} /></button
        >{/if}
    </div>
    {#key a.abilityId + '-' + a.actionId}
      <ScenarioFacts
        ability={a.abilityId}
        action={a.actionId}
        {entities}
        {effects}
        abilities={data.abilities}
      />
    {/key}
    <section class="why" aria-live="polite">
      {#if dirty || busy}
        <p>{fr ? 'Vérification en cours…' : 'Checking…'}</p>
      {:else if plan}
        <strong class:ok={valid}>{$t.nen.planStatus[plan.status]}</strong>
        {#each plan.conditions as condition (condition)}
          <div class:fail={condition.status === 'UNMET'}>
            <b>{condition.status === 'MET' ? '✓' : condition.status === 'UNMET' ? '×' : '?'}</b
            ><span
              >{text(condition.label)}{condition.reason ? ' · ' + text(condition.reason) : ''}</span
            >
          </div>
        {/each}
        {#if plan.cost}<p>
            {text(plan.cost.label)}
            {plan.cost.amount ?? ''}
            {plan.cost.unit ?? ''}
          </p>{/if}
        {#if action?.hint}<p>{text(action.hint)}</p>{/if}
        {#if action?.source?.kind === 'chapter'}<small
            >{fr ? 'Source · Chapitre' : 'Source · Chapter'} {action.source.chapter}</small
          >{/if}
        {#if plan.projectedEffects.length}
          <small>{$t.nen.projectedEffects}</small>
          {#each plan.projectedEffects as effect (effect)}
            <p class="project">
              {word(effect.kind ?? effect.event, fr)}
              {effect.targets.map((id) => nameOf(data, id)).join(', ')}
              {effect.masked ? ' · ' + $t.nen.masked : ''}{effect.postMortem
                ? ' · ' + $t.nen.postMortem
                : ''}
            </p>
          {/each}
        {/if}
      {:else}<p>
          {fr
            ? 'Choisis un acteur et une capacité compatibles.'
            : 'Select a compatible actor and ability.'}
        </p>{/if}
    </section>
    <div class="commit">
      <button type="submit" class="primary" disabled={!valid}>{pending ? '…' : execute}</button>
    </div>
  </form>
{/if}

<style>
  .editor {
    display: grid;
    align-content: start;
    gap: 12px;
    padding: 14px;
    min-height: 100%;
  }
  .editor > * {
    min-width: 0;
  }
  .who,
  .aim {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    text-align: left;
  }
  .who {
    min-width: 0;
    border-bottom: 1px solid var(--seam);
    padding-bottom: 10px;
  }
  .who img,
  .blank {
    height: 46px;
    width: 46px;
    object-fit: cover;
    background: #182732;
    border-radius: 4px;
    display: grid;
    place-items: center;
  }
  .who > span:not(.blank) {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  small,
  .who strong {
    display: block;
    font-weight: 500;
  }
  small,
  summary {
    font-size: 0.75rem;
    color: var(--quiet);
  }
  .who strong {
    font-size: 0.93rem;
  }
  summary {
    cursor: pointer;
    color: var(--gold);
    padding-block: 3px;
  }
  .hits {
    max-height: 160px;
    overflow: auto;
  }
  .hits button {
    display: block;
    width: 100%;
    padding: 10px 0;
    text-align: left;
    border-bottom: 1px solid var(--seam);
    font-size: 13px;
  }
  .aim > button:last-child:not(.who) {
    min-width: 40px;
    height: 44px;
  }
  .why {
    display: grid;
    gap: 7px;
    font-size: 0.81rem;
    line-height: 1.4;
    padding-bottom: 4px;
  }
  .why div {
    display: flex;
    gap: 8px;
    color: #c4cbd0;
  }
  .why b,
  .ok {
    color: #8ed7b2;
  }
  .why .fail,
  .fail b {
    color: #efaf98;
  }
  .project {
    color: #f5aed6;
  }
  .commit {
    position: sticky;
    bottom: 0;
    background: var(--paper);
    padding: 10px 0;
    align-self: end;
  }
  .commit button {
    width: 100%;
    line-height: 1.3;
  }
</style>
