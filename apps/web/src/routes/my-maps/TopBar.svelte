<script lang="ts">
  import { link } from '$lib/i18n'
  import ToolIcon from './ToolIcon.svelte'
  import type { Editor } from './editor.svelte'
  import { exportMap } from './exports'
  type Format = Parameters<typeof exportMap>[0]
  let {
    editor,
    ready,
    remote,
    locked,
    failed,
    fr,
    imported,
    index,
    browse,
    create,
    share,
    present,
    save,
    remove,
    notify,
  }: {
    editor: Editor
    ready: boolean
    remote: boolean
    locked: boolean
    failed: boolean
    fr: boolean
    imported: boolean
    index: number
    browse: () => void
    create: () => void
    share: () => void
    present: () => void
    save: (copy: boolean) => void
    remove: () => void
    notify: (msg: string) => void
  } = $props()
  let more: HTMLDetailsElement = $state()!
  let busy = $state(false)
  function outside(e: MouseEvent) {
    if (more?.open && !more.contains(e.target as Node)) more.open = false
  }
  function close(e: KeyboardEvent) {
    if (more?.open && e.key === 'Escape') {
      more.open = false
      e.preventDefault()
    }
  }
  async function download(format: Format) {
    more.open = false
    busy = true
    try {
      const plan = editor.plan
      const layers = plan.layers
        .filter((_, i) => editor.visible(i))
        .map((l) => ({ ...l, pins: l.pins.filter((p) => editor.allowed(p)) }))
      await exportMap(format, format === 'csv' ? { ...plan, layers } : plan, {
        deck: editor.deck,
        fr,
      })
    } catch {
      notify(fr ? 'Impossible de générer le fichier.' : 'Could not create file.')
    } finally {
      busy = false
    }
  }
</script>

<svelte:window onclick={outside} onkeydown={close} />
<header class="maps-bar">
  <div class="maps-brand">
    <a
      href={$link('/ship?tier=' + editor.deck)}
      aria-label={fr ? 'Explorer le navire' : 'Explore the ship'}
      title={fr ? 'Explorer le navire' : 'Explore the ship'}><ToolIcon name="back" size={20} /></a
    >
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <path d="M2 7 11 4v22l-9 3Z" fill="#e1ae53" /><path d="m11 4 10 4v22l-10-4Z" fill="#f3d996" />
      <path d="M21 8 30 5v22l-9 3Z" fill="#7fcfc5" /><path
        d="m5 21 5-6 7 2 9-7"
        fill="none"
        stroke="#142930"
        stroke-width="1.7"
        stroke-dasharray="3 2"
      />
      <circle cx="25" cy="10" r="3" fill="#112830" />
    </svg>
    <h1 aria-label="Hunter My Maps"><span>Hunter </span>My Maps</h1>
    {#if ready && !locked}
      <button
        class="fold"
        aria-pressed={!editor.collapsed}
        aria-label={fr ? 'Panneau de la carte' : 'Map panel'}
        title={fr ? 'Panneau de la carte' : 'Map panel'}
        onclick={() => (editor.collapsed = !editor.collapsed)}><ToolIcon name="panel" /></button
      >
    {/if}
  </div>
  {#if ready}
    <button
      class="library"
      aria-label={fr ? 'Mes cartes' : 'My maps'}
      title={fr ? 'Mes cartes' : 'My maps'}
      onclick={() => {
        browse()
      }}><ToolIcon name="library" /><span>{fr ? 'Mes cartes' : 'My maps'}</span></button
    >
    <button class="new" aria-label={fr ? 'Nouvelle carte' : 'New map'} onclick={create}
      ><ToolIcon name="plus" /><span>{fr ? 'Nouvelle carte' : 'New map'}</span></button
    >
    {#if !locked}
      <div class="map-actions">
        <details bind:this={more}>
          <summary aria-label={fr ? 'Options de la carte' : 'Map options'}
            ><ToolIcon name="more" size={21} /></summary
          >
          <div>
            {#if !imported}
              <button
                disabled={!!editor.draft.length}
                onclick={() => {
                  editor.view(!editor.viewing)
                  if (more) more.open = false
                }}
                ><ToolIcon name={editor.viewing ? 'edit' : 'eye'} />{editor.viewing
                  ? fr
                    ? 'Modifier'
                    : 'Edit'
                  : fr
                    ? 'Consulter'
                    : 'View map'}</button
              >
            {/if}
            <button
              disabled={!!editor.draft.length}
              onclick={() => {
                more.open = false
                present()
              }}
              ><ToolIcon name="expand" />{fr
                ? 'Présenter en plein écran'
                : 'Present fullscreen'}</button
            >
            {#if !editor.viewing}<button
                disabled={!!editor.draft.length}
                onclick={() => {
                  more.open = false
                  editor.merge = true
                }}
                ><ToolIcon name="import" />{fr ? 'Fusionner des données' : 'Merge data'}<small
                  >CSV · JSON</small
                ></button
              >{/if}
            {#each ['png', 'pdf', 'csv', 'json'] as format (format)}
              <button
                aria-label={(fr ? 'Exporter en ' : 'Export ') + format.toUpperCase()}
                disabled={!!editor.draft.length || busy}
                onclick={() => download(format as Format)}
              >
                <ToolIcon name="export" />{fr ? 'Exporter en ' : 'Export '}{format.toUpperCase()}
                <small
                  >{format === 'csv'
                    ? fr
                      ? 'Repères visibles'
                      : 'Visible pins'
                    : format === 'json'
                      ? fr
                        ? 'Carte entière'
                        : 'Full map'
                      : fr
                        ? 'Pont entier'
                        : 'Full deck'}</small
                >
              </button>
            {/each}
            {#if remote && !editor.viewing}<button
                disabled={failed}
                onclick={() => {
                  more.open = false
                  save(true)
                }}
                ><ToolIcon name="copy" />{fr ? 'Créer une copie locale' : 'Save local copy'}</button
              >{/if}
            {#if index >= 0 && !editor.viewing}
              <button
                disabled={failed}
                onclick={() => {
                  more.open = false
                  save(true)
                }}><ToolIcon name="copy" />{fr ? 'Dupliquer' : 'Duplicate'}</button
              >
              <button
                class="remove"
                disabled={failed}
                onclick={() => {
                  more.open = false
                  remove()
                }}><ToolIcon name="delete" />{fr ? 'Supprimer la carte' : 'Delete map'}</button
              >
            {/if}
          </div>
        </details>
        <button
          disabled={!!editor.draft.length}
          aria-label={fr ? 'Partager' : 'Share'}
          title={fr ? 'Partager' : 'Share'}
          onclick={share}><ToolIcon name="share" /><span>{fr ? 'Partager' : 'Share'}</span></button
        >
        {#if imported}
          <button
            class="gold"
            aria-label={fr ? 'Créer ma copie' : 'Make a copy'}
            disabled={failed}
            onclick={() => {
              more.open = false
              save(true)
            }}><ToolIcon name="copy" /><span>{fr ? 'Créer ma copie' : 'Make a copy'}</span></button
          >
        {:else if editor.viewing}
          <button
            class="gold"
            aria-label={fr ? 'Modifier' : 'Edit'}
            onclick={() => editor.view(false)}
            ><ToolIcon name="edit" /><span>{fr ? 'Modifier' : 'Edit'}</span></button
          >
        {:else}
          <button
            class:gold={editor.dirty || (index < 0 && !remote)}
            class="save-state"
            aria-label={fr ? 'Enregistrer' : 'Save'}
            title={fr ? 'Enregistrer' : 'Save'}
            disabled={failed && !remote}
            onclick={() => save(false)}
            ><ToolIcon
              name={remote ? 'cloud' : index >= 0 && !editor.dirty ? 'check' : 'save'}
            /><span>{fr ? 'Enregistrer' : 'Save'}</span></button
          >
        {/if}
      </div>
    {/if}
  {/if}
</header>

<style>
  .map-actions details small {
    color: var(--quiet);
    margin-left: auto;
    font-weight: 400;
  }
  .map-actions details > div {
    max-height: calc(100dvh - 135px);
    overflow: auto;
    max-width: calc(100vw - 16px);
  }
</style>
