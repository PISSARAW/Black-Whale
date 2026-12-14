<script lang="ts">
  import { base } from '$app/paths'
  import type { Snippet } from 'svelte'
  import Cartography from './Cartography.svelte'

  let {
    open = $bindable(false),
    initial = 'pause',
    onCharacter,
    onRestart,
    onBook,
    journal,
    map,
    resumeFocus,
  }: {
    open: boolean
    initial?: 'pause' | 'atlas' | 'journal'
    onCharacter: () => void
    onRestart: () => void
    onBook: () => void
    journal: Snippet
    map?: Snippet
    resumeFocus: () => void
  } = $props()

  const pages = [
    ['pause', 'Expédition'],
    ['atlas', 'Atlas'],
    ['journal', 'Journal'],
    ['controls', 'Commandes'],
  ] as const
  let panel = $state<(typeof pages)[number][0]>('pause')
  let confirm = $state(false)
  let dialog: HTMLDialogElement
  let wasOpen = false

  $effect(() => {
    if (open && !wasOpen) {
      panel = initial
      confirm = false
      if (document.pointerLockElement) document.exitPointerLock()
      dialog.showModal()
    } else if (!open && wasOpen) dialog.close()
    wasOpen = open
  })

  function leave(action: () => void) {
    dialog.close()
    open = false
    action()
  }
</script>

<dialog
  class="game-menu"
  bind:this={dialog}
  onclose={() => {
    open = false
    if (!document.querySelector('dialog[open]')) resumeFocus()
  }}
  aria-labelledby="pause-title"
>
  <div class="game-menu-head">
    <h2 id="pause-title">En pause</h2>
    <button
      type="button"
      class="world-button"
      onclick={() => (open = false)}
      aria-label="Fermer le menu">Fermer <span aria-hidden="true">×</span></button
    >
  </div>
  <nav class="game-menu-tabs" aria-label="Rubriques du menu">
    {#each pages as [id, label] (id)}
      <button
        class="world-button"
        type="button"
        aria-pressed={panel === id}
        onclick={() => {
          panel = id
          confirm = false
        }}>{label}</button
      >
    {/each}
  </nav>
  <div class="game-menu-body">
    {#if panel === 'pause'}
      <div class="game-menu-actions">
        <button class="world-button primary" onclick={() => (open = false)}
          >Reprendre l’exploration <span aria-hidden="true">→</span></button
        >
        <button class="world-button" onclick={() => leave(onBook)}>Ouvrir le classeur</button>
        <a class="world-button" href={`${base}/bestiaire`}>Ouvrir le bestiaire</a>
        <button class="world-button" onclick={() => leave(onCharacter)}
          >Changer de personnage</button
        >
        <a class="world-button" href={`${base}/personnages`}>Registre des personnages</a>
        {#if confirm}
          <p>Recommencer efface la progression de cette expédition.</p>
          <div class="game-menu-confirm">
            <button class="world-button" onclick={() => (confirm = false)}>Annuler</button>
            <button class="world-button primary" onclick={() => leave(onRestart)}
              >Effacer et recommencer</button
            >
          </div>
        {:else}
          <button class="world-button reset" onclick={() => (confirm = true)}
            >Nouvelle expédition…</button
          >
        {/if}
      </div>
    {:else if panel === 'atlas'}
      {@render map?.()}
      <Cartography />
    {:else if panel === 'journal'}
      {@render journal()}
    {:else}
      <dl class="game-bindings">
        <div>
          <dt>Déplacement</dt>
          <dd>ZQSD, WASD, flèches ou pavé tactile</dd>
        </div>
        <div>
          <dt>Caméra</dt>
          <dd>Souris ou glisser sur le décor</dd>
        </div>
        <div>
          <dt>Interagir</dt>
          <dd><kbd>E</kbd> ou toucher l’action affichée</dd>
        </div>
        <div>
          <dt>Cartes en main</dt>
          <dd><kbd>F</kbd></dd>
        </div>
        <div>
          <dt>Classeur</dt>
          <dd><kbd>B</kbd></dd>
        </div>
        <div>
          <dt>Carte</dt>
          <dd><kbd>M</kbd></dd>
        </div>
        <div>
          <dt>Pause et fermeture des panneaux</dt>
          <dd><kbd>Échap</kbd></dd>
        </div>
      </dl>
    {/if}
  </div>
</dialog>
