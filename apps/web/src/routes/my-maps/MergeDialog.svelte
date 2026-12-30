<script lang="ts">
  import { onMount } from 'svelte'
  import { maxFileSize, readPlan, layerName, type Plan } from './atlas'
  import { fromCSV } from './csv'
  import { project } from './narrative'
  import { imported, mergePlans, type MergeOptions } from './merge'
  import type { Editor } from './editor.svelte'
  import ToolIcon from './ToolIcon.svelte'
  import './dialogs.css'
  let { editor, plans, fr }: { editor: Editor; plans: Plan[]; fr: boolean } = $props()
  let dialog: HTMLDialogElement
  let source = $state.raw<Plan>()
  let error = $state('')
  let mode = $state<MergeOptions['mode']>('layers')
  let key = $state('label')
  let index = $state(0)
  let chosen = $state(-1)
  let busy = $state(false)
  const input = $derived(chosen >= 0 ? plans[chosen] : source)
  const common = $derived(editor.plan.columns?.filter((k) => input?.columns?.includes(k)) ?? [])
  const preview = $derived.by(() => {
    if (!input) return null
    try {
      return mergePlans(editor.plan, imported(input, editor.catalogue), {
        mode,
        target: editor.active,
        source: index,
        key,
      })
    } catch (e) {
      return e instanceof Error ? e.message : 'format'
    }
  })
  async function read(file?: File) {
    if (!file) return
    chosen = -1
    index = 0
    source = undefined
    error = ''
    busy = true
    try {
      if (file.size > maxFileSize) throw Error()
      const text = await file.text()
      source = imported(
        /\.csv$/i.test(file.name)
          ? fromCSV(text, file.name.slice(0, -4), editor.catalogue.cap)
          : readPlan(JSON.parse(text)),
        editor.catalogue,
      )
    } catch {
      error = fr
        ? 'Fichier invalide ou contenu protégé par ton seuil de lecture.'
        : 'Invalid file or content above your reading limit.'
    } finally {
      busy = false
    }
  }
  function apply() {
    if (!preview || typeof preview === 'string' || editor.viewing) return
    if (
      preview.removed &&
      !confirm(
        fr
          ? 'Remplacer tous les repères du calque actif ?'
          : 'Replace all pins in the active layer?',
      )
    )
      return
    const first = mode === 'layers' ? editor.plan.layers.length : editor.active
    editor.edit(preview.plan)
    editor.clearFilters()
    editor.activate(first)
    const pin = editor.layer.pins[0]
    if (pin) editor.browse(pin.deck)
    dialog.close()
  }
  onMount(() => {
    dialog.showModal()
    return () => dialog.close()
  })
</script>

<dialog
  class="map-dialog"
  bind:this={dialog}
  onclose={() => (editor.merge = false)}
  aria-labelledby="merge-title"
>
  <header>
    <h2 id="merge-title">{fr ? 'Fusionner des données' : 'Merge data'}</h2>
    <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => dialog.close()}
      ><ToolIcon name="close" /></button
    >
  </header>
  <label
    >{fr ? 'Carte locale' : 'Local map'}<select
      bind:value={chosen}
      onchange={() => {
        index = 0
        error = ''
        key = 'label'
      }}
    >
      <option value={-1}>{fr ? 'Depuis un fichier…' : 'From a file…'}</option>
      {#each plans as plan, i (i)}{#if project(plan, editor.catalogue) === plan}<option value={i}
            >{plan.name || '#' + (i + 1)}</option
          >{/if}{/each}
    </select></label
  >
  {#if chosen === -1}<label
      >CSV / JSON<input
        type="file"
        accept=".csv,.json"
        disabled={busy}
        onchange={(e) => read(e.currentTarget.files?.[0])}
      /></label
    >{/if}
  {#if input}
    <label
      >{fr ? 'Opération' : 'Operation'}<select bind:value={mode}>
        <option value="layers"
          >{fr ? 'Ajouter les calques et leurs dessins' : 'Add layers with drawings'}</option
        >
        <option value="append"
          >{fr ? 'Ajouter les repères au calque actif' : 'Append pins to active layer'}</option
        >
        <option value="update"
          >{fr ? 'Mettre à jour et ajouter les repères' : 'Update and insert pins'}</option
        >
        <option value="replace"
          >{fr ? 'Remplacer les repères du calque actif' : 'Replace active layer pins'}</option
        >
      </select></label
    >
    {#if mode !== 'layers'}<label
        >{fr ? 'Calque source' : 'Source layer'}<select bind:value={index}>
          {#each input.layers as l, i (i)}<option value={i}>{layerName(l, i, fr)}</option
            >{/each}</select
        ></label
      >
      <p>→ {layerName(editor.layer, editor.active, fr)}</p>{/if}
    {#if mode === 'update'}
      <label
        >{fr ? 'Correspondance unique' : 'Unique match key'}<select bind:value={key}>
          <option value="label">{fr ? 'Nom du repère' : 'Pin name'}</option><option value="space"
            >{fr ? 'Lieu Ship' : 'Ship location'}</option
          ><option value="character">{fr ? 'Personnage' : 'Character'}</option>
          {#each common as col (col)}<option value={'field:' + col}>{col}</option>{/each}
        </select></label
      >
      <p>
        {fr
          ? 'Les repères absents du fichier, les couleurs et les icônes sont conservés.'
          : 'Unmatched pins, colours and icons are kept.'}
      </p>
    {/if}
  {/if}
  {#if error}<p role="alert">{error}</p>{/if}
  {#if typeof preview === 'string'}<p role="alert">
      {preview === 'ambiguous'
        ? fr
          ? 'La colonne doit être renseignée et unique dans les deux calques.'
          : 'Choose a unique, populated column in both layers.'
        : fr
          ? 'Capacité dépassée ou formats incompatibles.'
          : 'Capacity exceeded or incompatible formats.'}
    </p>
  {:else if preview}
    <p>
      {fr ? 'Repères ajoutés' : 'Added pins'} · {preview.added} · {fr ? 'Modifiés' : 'Updated'} · {preview.updated}
      · {fr ? 'Retirés' : 'Removed'} · {preview.removed}
    </p>
    {#if preview.plan.chapter > editor.plan.chapter}<p>
        {fr ? 'Nouveau seuil de la carte' : 'New map threshold'} · Ch. {preview.plan.chapter}
      </p>{/if}
    <button class="gold" onclick={apply}>{fr ? 'Appliquer la fusion' : 'Apply merge'}</button>
  {/if}
</dialog>
