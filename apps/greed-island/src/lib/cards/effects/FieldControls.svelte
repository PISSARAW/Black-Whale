<script lang="ts">
  import { ignoreGameKey, isEditing } from '$lib/gameKeys'
  import SpellEye from './SpellEye.svelte'
  import ObjectInput from './ObjectInput.svelte'
  import MasterTrial from './MasterTrial.svelte'
  import CardDetail from '../CardDetail.svelte'
  import Conversation from './Conversation.svelte'
  import { readQuestMarker } from '../quests/progress'
  import { meet } from '../activities'
  import { storePending, type Copy } from '../book'
  import { cardsByNumber, titleOf } from '../catalogue'
  import { visiblePlayers, type SpellContext } from '../spellContext'
  import { materialPlaces } from '../locations'
  import type { Snippet } from 'svelte'
  import { exposeInScene, gainInScene } from './stage'
  import {
    actionForArtifact,
    alternateArtifact,
    aimAt,
    aimPrompt,
    completeAim,
    type WorldTarget,
  } from './worldActions'
  import { secondaryOptions, targetOptions, cast } from '../spells'
  import { closeWorldChoice } from './worldChoices'
  import { settledJob } from './materialPresentation'
  import { waitInField } from './play'
  import { day, gameTime, hour, remainingTime, stockNames, type FieldProp } from './state'

  let {
    context,
    report,
    heal,
    nearby,
    message,
    activities,
    open = $bindable(false),
  }: {
    context: Omit<SpellContext, 'copy' | 'target' | 'detail'>
    report: (message: string) => void
    heal: () => boolean
    nearby?: FieldProp
    message: string
    activities?: Snippet
    open?: boolean
  } = $props()

  let mode = $state<'cartes' | 'terrain' | 'lieu' | 'maitre' | 'oeil'>('cartes')
  let master = $state('-003')
  let nearRazor = $derived(['67', '68', '71'].includes(context.site ?? ''))
  let selected = $state<number>()
  let aiming = $state.raw<WorldTarget>()
  let preparing = $state.raw<Copy>()
  let aimed = $state('')
  let direct = $derived(
    nearby ? actionForArtifact({ ...context, heal }, nearby, beginAim) : undefined,
  )
  let alternate = $derived(
    nearby ? alternateArtifact({ ...context, heal }, nearby, beginAim) : undefined,
  )
  let box = $state<HTMLElement>()
  let toggleButton = $state<HTMLButtonElement>()
  let book = $derived(context.book)
  let pocketItems = $derived([...book.specified, ...book.free])
  let incoming = $derived(
    book.pending.toSorted((a, b) => Number(b.key === selected) - Number(a.key === selected)),
  )
  let objects = $derived(book.material.filter(({ used }) => !used))
  let copy = $derived(pocketItems.find(({ key }) => key === selected))
  let material = $derived(objects.find(({ key }) => key === selected))
  let card = $derived(cardsByNumber.get((material ?? copy)?.id ?? ''))
  let time = $derived(gameTime(book.field, context.now))
  let next = $derived(book.field.jobs.toSorted((a, b) => a.due - b.due)[0])
  let players = $derived(visiblePlayers(context))
  let contact = $derived(
    book.contact && book.contact.until > context.now ? book.contact : undefined,
  )

  function toggle() {
    aiming = preparing = undefined
    open = !open
    if (!open) return
    if ((mode === 'lieu' && !activities) || (mode === 'maitre' && !nearRazor)) mode = 'cartes'
    selectLocalService()
    context.stage?.emit('book')
  }

  function expose(copy: Copy) {
    report(exposeInScene(book, copy, context.stage))
    close()
  }

  function beginAim(aim: WorldTarget) {
    aiming = aim
    if (open) close()
  }

  function chooseTarget(artifact: FieldProp) {
    const current = aiming
    if (!current) return
    const result = aimAt(book, current, artifact)
    if (result.aim) aiming = result.aim
    if (result.error) report(result.error)
    if (result.target !== undefined) {
      report(
        completeAim({ ...context, heal }, current, {
          target: result.target,
          detail: result.detail ?? '',
        }),
      )
      aiming = undefined
    }
  }

  function beginSpell(copy: Copy) {
    preparing = copy
    close()
  }

  function castAtActor(artifact: FieldProp) {
    if (!preparing) return
    const spell = { ...context, copy: preparing, target: artifact.actor ?? '', detail: '' }
    if (!targetOptions(spell).some(({ id }) => id === artifact.actor)) {
      report('Ce joueur ne remplit pas les conditions de ciblage du sort.')
      return
    }
    if (secondaryOptions(spell).length) {
      selected = preparing.key
      aimed = spell.target
      open = true
    } else report(cast(spell))
    preparing = undefined
  }

  export function inspect(artifact: FieldProp) {
    if (aiming) {
      if (!aiming.input) chooseTarget(artifact)
      return
    }
    if (preparing) return castAtActor(artifact)
    if (artifact.quest) {
      report(readQuestMarker(book, artifact.quest, context.site, Date.now(), context.stage))
      return
    }
    const action = actionForArtifact({ ...context, heal }, artifact, beginAim)
    if (action) {
      report(action.run() ?? '')
      return
    }
    selected = artifact.materialKey ?? artifact.key
    mode = 'cartes'
    open = true
  }

  export function cancelInteraction() {
    const active = Boolean(aiming || preparing || open)
    aiming = preparing = undefined
    closeWorldChoice(book)
    if (open) close()
    return active
  }

  function keydown(event: KeyboardEvent) {
    if (ignoreGameKey(event) || document.querySelector('dialog[open]')) return
    if (isEditing(event.target)) return
    if (event.key.toLowerCase() === 'f') {
      event.preventDefault()
      toggle()
    }
  }

  $effect(() => {
    if (open && box) box.focus({ preventScroll: true })
  })

  function selectLocalService() {
    if (selected !== undefined || !context.site) return
    selected = objects.find(({ id }) => materialPlaces[id] === context.site)?.key
  }

  function close() {
    const canvas = box?.closest('.exploration-view, .sector-view')?.querySelector('canvas')
    open = false
    const target = canvas ?? toggleButton
    target?.focus({ preventScroll: true })
  }

  function wait(duration: number) {
    const task = next
    const message = waitInField(book, duration)
    if (task && !book.field.jobs.some(({ key, due }) => key === task.key && due === task.due)) {
      settledJob({ book, stage: context.stage }, task)
    }
    report(message)
  }
</script>

<svelte:window onkeydown={keydown} />
<div class="field-controls" data-map-controls>
  <div class="field-buttons">
    <button
      type="button"
      class="field-toggle"
      bind:this={toggleButton}
      aria-expanded={open}
      onclick={toggle}
    >
      Cartes en main <kbd>F</kbd>{#if book.pending.length}<span>
          · {book.pending.length} à ranger</span
        >{/if}
    </button>
    {#if activities && !open && !aiming && !preparing}
      <button
        type="button"
        class="field-toggle field-activities"
        onclick={() => {
          mode = 'lieu'
          open = true
        }}
      >
        Activités du lieu
      </button>
    {/if}
    {#if nearby && !open && !aiming?.input}
      <button type="button" class="field-object" onclick={() => inspect(nearby!)}>
        {aiming || preparing
          ? `Cibler · ${nearby.name}`
          : (direct?.label ?? `Interagir · ${nearby.name}`)} <kbd>E</kbd>
      </button>
    {/if}
    {#if alternate && !open && !aiming && !preparing}<button
        class="field-object"
        type="button"
        onclick={() => report(alternate?.run() ?? '')}>{alternate.label}</button
      >{/if}
    {#if (aiming && !aiming.input) || preparing}
      <p class="aim-instruction" role="status">
        {aiming ? aimPrompt(aiming) : 'Clique sur un joueur à portée dans le décor.'}
      </p>
      <button type="button" class="field-object" onclick={() => (aiming = preparing = undefined)}
        >Annuler</button
      >
    {/if}
  </div>
  {#if aiming?.input}
    <ObjectInput
      input={aiming.input}
      cancel={() => (aiming = undefined)}
      apply={(values) => {
        if (aiming) report(completeAim({ ...context, heal }, aiming, values))
        aiming = undefined
      }}
    />
  {/if}
  {#if open}
    <section class="field-panel" bind:this={box} tabindex="-1" aria-label="Actions sur le terrain">
      <header>
        <button aria-pressed={mode === 'cartes'} onclick={() => (mode = 'cartes')}>Cartes</button>
        <button aria-pressed={mode === 'terrain'} onclick={() => (mode = 'terrain')}>Terrain</button
        >
        {#if activities}<button aria-pressed={mode === 'lieu'} onclick={() => (mode = 'lieu')}
            >Lieu</button
          >{/if}
        {#if nearRazor}<button aria-pressed={mode === 'maitre'} onclick={() => (mode = 'maitre')}
            >Maître</button
          >{/if}
        {#if book.guards.eye}<button aria-pressed={mode === 'oeil'} onclick={() => (mode = 'oeil')}
            >Œil de Dieu</button
          >{/if}
        <button class="dismiss" onclick={close} aria-label="Fermer les actions de terrain">×</button
        >
      </header>
      {#if message}<p class="field-message" role="status">{message}</p>{/if}
      {#if mode === 'oeil' && book.guards.eye}
        <SpellEye {context} {report} />
      {:else if mode === 'maitre' && nearRazor}
        <label>
          Carte du maître
          <select bind:value={master}>
            {#each ['-003', '-002', '-001', '-000'] as id (id)}
              <option value={id}>{id} · {titleOf(id)}</option>
            {/each}
          </select>
        </label>
        {#key master}<MasterTrial id={master} {report} stage={context.stage} />{/key}
      {:else if mode === 'lieu' && activities}
        {@render activities()}
      {:else if mode === 'cartes'}
        {#each incoming as item (item.key)}
          <div class="incoming" class:focused={item.key === selected}>
            <strong>{titleOf(item.id)}</strong> · {remainingTime(item.expires - context.now)}
            {#if cardsByNumber.get(item.id)?.category === 'specified'}
              <button onclick={() => report(storePending(book, item.key, 'specified'))}
                >Ranger en imposée</button
              >
            {/if}
            <button onclick={() => report(storePending(book, item.key, 'free'))}
              >Ranger en libre</button
            >
          </div>
        {/each}
        <label>
          Carte ou objet
          <select bind:value={selected} onchange={() => (aimed = '')}>
            <option value={undefined}>Choisir</option>
            {#if pocketItems.length}
              <optgroup label="En poche">
                {#each pocketItems as item (item.key)}
                  <option value={item.key}>{item.id} · {titleOf(item.id)} · nº {item.key}</option>
                {/each}
              </optgroup>
            {/if}
            {#if objects.length}
              <optgroup label="Matérialisés">
                {#each objects as item (item.key)}
                  <option value={item.key}>{item.id} · {titleOf(item.id)} · nº {item.key}</option>
                {/each}
              </optgroup>
            {/if}
          </select>
        </label>
        {#if card}
          {#if copy}<button onclick={() => expose(copy!)}>Présenter la carte dans le décor</button
            >{/if}
          {#key `${selected}:${card.id}:${Boolean(material)}`}
            <CardDetail
              inScene
              aimSpell={beginSpell}
              {aimed}
              {card}
              {copy}
              {material}
              pocket={copy && book.free.some(({ key }) => key === copy.key) ? 'free' : undefined}
              context={{
                ...context,
                copy: copy ?? { key: -1, id: card.id },
                target: '',
                detail: '',
              }}
              {heal}
              {report}
              onGain={(item) => report(gainInScene(context, item))}
            />
          {/key}
        {/if}
        {#if contact}
          <div class="incoming">
            <Conversation {book} rival={contact.rival} {report} />
            <button
              onclick={() => {
                book.contact = undefined
                report('Contact interrompu.')
              }}>Couper Contact</button
            >
          </div>
        {/if}
      {:else}
        {#if next}
          <p>{next.label} · reste {remainingTime(next.due - time)} de jeu.</p>
          <button onclick={() => wait(next.due - gameTime(book.field, Date.now()))}>
            Attendre la prochaine échéance
          </button>
        {/if}
        <button onclick={() => wait(hour)}>Attendre 1 h</button>
        <button onclick={() => wait(day)}>Attendre 1 jour</button>
        {#each Object.entries(book.field.conditions) as [key, effect] (key)}
          <p>{effect.name} · {effect.value}</p>
        {/each}
        {#each Object.entries(book.field.stock).filter(([, amount]) => amount > 0) as [key, amount] (key)}
          <p>{stockNames[key] ?? key} · {amount.toLocaleString('fr-FR')}</p>
        {/each}
        {#each players as player (player.id)}
          <button onclick={() => report(meet(book, player.id))}>Aborder {player.name}</button>
        {/each}
      {/if}
    </section>
  {/if}
</div>

<style>
  .field-controls {
    position: absolute;
    z-index: 4;
    left: 0.65rem;
    bottom: 0.65rem;
    width: min(25rem, calc(100% - 1.3rem));
    pointer-events: none;
  }
  .field-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    pointer-events: auto;
    width: fit-content;
  }
  button,
  select {
    font: inherit;
  }
  button {
    cursor: pointer;
  }
  .field-toggle,
  .aim-instruction {
    flex: 1 1 100%;
    color: #fff3cb;
    background: #192922f0;
    border-radius: 0.35rem;
    padding: 0.4rem;
    margin: 0;
  }
  .field-object {
    color: #fee9bc;
    background: #192922f0;
    border: 1px solid #d5be85;
    border-radius: 0.4rem;
    padding: 0.32rem 0.6rem;
  }
  .field-object {
    background: #453e29f0;
  }
  .field-panel {
    color-scheme: light;
    color: #18251f;
    background: #f0ead8;
    border: 1px solid #b1a582;
    border-radius: 0.5rem;
    box-shadow: 0 0.5rem 1.5rem #09170c80;
    margin-top: 0.4rem;
    padding: 0.65rem;
    max-height: min(41vh, 23rem);
    overflow: auto;
    pointer-events: auto;
  }
  header {
    display: flex;
    gap: 0.35rem;
    padding-bottom: 0.45rem;
  }
  [aria-pressed='true'] {
    background: #234b39;
    color: #fff9e8;
  }
  .dismiss {
    margin-left: auto;
  }
  label {
    display: grid;
    gap: 0.25rem;
  }
  select {
    min-width: 0;
    width: 100%;
  }
  p {
    margin: 0.45rem 0;
  }
  .incoming {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
    margin-bottom: 0.45rem;
  }
  .field-message {
    overflow-wrap: anywhere;
    border-left: 2px solid #6f8e71;
    padding-left: 0.5rem;
  }
  @media (pointer: coarse), (max-width: 680px) {
    .field-controls {
      bottom: 7rem;
    }
    .field-controls:has(.field-panel) {
      bottom: 0.65rem;
    }
  }
  .field-panel :global(button),
  .field-panel :global(select),
  .field-panel :global(input),
  .field-panel :global(textarea) {
    border: 1px solid #a69b7a;
    border-radius: 0.32rem;
    color: #18251f;
    background: #fffaf0;
    padding: 0.34rem 0.48rem;
  }
  .field-panel :global(button.primary),
  .field-panel button[aria-pressed='true'] {
    background: #254938;
    color: #fff8e4;
    border-color: #254938;
  }
  .field-panel :global(button:disabled) {
    opacity: 0.62;
  }
  .focused {
    background: #ead9a6;
    border-radius: 0.3rem;
    padding: 0.3rem;
  }
  .field-panel :global(.book-actions) {
    padding: 0.5rem 0 0;
    color: inherit;
    margin: 0;
  }
  .field-panel :global(.effect-actions label) {
    max-width: 100%;
  }
</style>
