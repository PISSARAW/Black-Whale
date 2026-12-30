<script lang="ts">
  import { tick } from 'svelte'
  import ToolIcon from './ToolIcon.svelte'
  import { synchronise } from './investigation'
  import { follow } from './playback'
  import { maxLayers, maxPins } from './atlas'
  import type { Editor } from './editor.svelte'
  import './dialogs.css'
  let { editor, fr }: { editor: Editor; fr: boolean } = $props()
  let dialog = $state<HTMLDialogElement>()
  let visible = $state(false)
  const label = $derived(fr ? 'Enquête' : 'Investigate')
  const tracks = $derived(editor.catalogue.tracks ?? [])
  const groups = $derived(
    editor.catalogue.factions.filter((g) => tracks.some((t) => t.faction === g.id)),
  )
  let group = $state(false)
  let id = $state('')
  let error = $state('')
  const subjects = $derived(group ? groups : tracks)
  const choice = $derived(subjects.find((t) => t.id === id) ?? subjects[0])
  const subject = $derived((group ? 'f:' : 'p:') + choice?.id)
  const selected = $derived(tracks.filter((t) => (group ? t.faction : t.id) === choice?.id))
  const pins = $derived(selected.flatMap((t) => t.pins))
  const dates = $derived(pins.map((p) => p.storyChapter!))
  const missing = $derived(selected.reduce((n, t) => n + t.missing, 0))
  const existing = $derived(editor.plan.layers.some((l) => l.tracking === subject))
  async function open() {
    id = tracks.find((t) => t.id === 'kurapika')?.id ?? ''
    group = false
    error = ''
    visible = true
    await tick()
    dialog?.showModal()
  }
  function sync() {
    try {
      const next = synchronise(editor.plan, selected, { id: subject, name: choice.name })
      editor.edit(next.plan)
      editor.clearFilters()
      editor.activate(next.index)
      editor.use('select')
      follow(editor, subject)
      dialog?.close()
    } catch {
      error = fr
        ? 'Limite de ' + maxLayers + ' calques ou ' + maxPins + ' repères par calque atteinte.'
        : 'Limit reached (' + maxLayers + ' layers or ' + maxPins + ' pins per layer).'
    }
  }
</script>

<button
  class="investigate"
  aria-label={label}
  title={label}
  disabled={editor.moving || !!editor.draft.length || editor.items.multiple}
  onclick={open}><ToolIcon name="eye" /><span>{label}</span></button
>
{#if visible}<dialog
    onclose={() => (visible = false)}
    class="map-dialog"
    bind:this={dialog}
    aria-label={label}
  >
    <header>
      <h2>{fr ? 'Enquête à bord' : 'Ship investigation'}</h2>
      <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => dialog?.close()}
        ><ToolIcon name="close" /></button
      >
    </header>
    {#if choice}
      <div class="scope">
        <button
          aria-pressed={!group}
          onclick={() => {
            group = false
            id = ''
            error = ''
          }}>{fr ? 'Personnage' : 'Character'}</button
        >
        <button
          aria-pressed={group}
          disabled={!groups.length}
          onclick={() => {
            group = true
            id = ''
            error = ''
          }}>Faction</button
        >
      </div>
      <label
        >{fr ? 'Suivre dans Ship' : 'Track in Ship'}
        <select
          value={choice.id}
          onchange={(e) => {
            id = e.currentTarget.value
            error = ''
          }}
        >
          {#each subjects as item (item.id)}<option value={item.id}>{item.name}</option>{/each}
        </select></label
      >
      <strong
        >Ch. {Math.min(...dates)}{#if Math.max(...dates) !== Math.min(...dates)}–{Math.max(
            ...dates,
          )}{/if} · {pins.length}
        {pins.length === 1 ? 'position' : 'positions'}</strong
      >
      {#if missing}
        <p>
          {missing}
          {missing === 1 ? 'position' : 'positions'}
          {fr
            ? 'sans coordonnées précises. Le tracé s’interrompt en cas de doute.'
            : 'without exact coordinates. The path stops at each gap.'}
        </p>
      {/if}
      <p>
        {existing
          ? fr
            ? 'La mise à jour conserve tes notes sur les positions retrouvées et tes repères personnels.'
            : 'Updates keep your notes on matching positions and your own pins.'
          : fr
            ? 'Les scènes de Ship seront ajoutées à un calque que tu pourras synchroniser ici.'
            : 'Ship scenes will be added to a layer you can sync here.'}
      </p>
      {#if error}<p role="alert">{error}</p>{/if}
      <button class="gold" onclick={sync}
        ><ToolIcon name="route" />{existing
          ? fr
            ? 'Synchroniser avec Ship'
            : 'Sync with Ship'
          : fr
            ? 'Ajouter et suivre'
            : 'Add and follow'}</button
      >
    {:else}
      <p>
        {fr
          ? 'Les trajectoires de Ship nécessitent l’accès au plan complet du navire. Vérifie ton filtre antispoiler.'
          : 'Ship tracks require access to the full deck plans. Check your spoiler filter.'}
      </p>
    {/if}
  </dialog>{/if}

<style>
  .investigate {
    height: 40px;
    gap: 7px;
    padding: 0 10px;
    color: var(--gold);
    font-size: 0.84rem;
  }
  .scope {
    display: flex;
    gap: 4px;
  }
  .scope [aria-pressed='true'] {
    background: #21444d;
    color: #b1f3eb;
  }
  strong {
    font-variant-numeric: tabular-nums;
  }
  @media (max-width: 369px), (min-width: 781px) and (max-width: 1090px) {
    .investigate {
      width: 40px;
      padding: 0;
    }
    .investigate span {
      display: none;
    }
  }
</style>
