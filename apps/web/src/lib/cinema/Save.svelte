<script lang="ts">
  import { locale } from '$lib/i18n'
  import { cinemaSession } from './session.svelte'
  import { validName } from './library'
  import { titleFor, type Entry } from './browse'
  import Icon from './Icon.svelte'

  let { entry, compact = false }: { entry: Entry; compact?: boolean } = $props()
  const library = cinemaSession()
  const fr = $derived($locale === 'fr')
  const saved = $derived(library.data.favorites.includes(entry.key))
  const favorite = $derived(
    fr
      ? saved
        ? 'Retirer des favoris'
        : 'Ajouter aux favoris'
      : saved
        ? 'Remove from favorites'
        : 'Add to favorites',
  )
  const add = $derived(fr ? 'Ajouter à une liste' : 'Add to playlist')
  const title = $derived(titleFor(entry, $locale))
  let dialog: HTMLDialogElement
  let menu = $state(false)
  let more = $state<HTMLButtonElement>()
  let name = $state('')
  $effect(() => {
    if (!menu) return
    const outside = (e: PointerEvent) => {
      if (!more?.parentElement?.contains(e.target as Node)) menu = false
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  })
  function esc(e: KeyboardEvent) {
    if (menu && e.key === 'Escape') {
      menu = false
      more?.focus()
    }
  }
  function create(event: SubmitEvent) {
    event.preventDefault()
    if (!validName(name)) return
    library.change({ type: 'list', id: crypto.randomUUID(), name, key: entry.key })
    name = ''
    dialog.close()
  }
</script>

<div
  class="movie-save"
  class:compact
  onfocusout={(e) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) menu = false
  }}
  role="group"
  aria-label={title}
>
  {#if compact}
    <button
      class="more"
      bind:this={more}
      type="button"
      onkeydown={esc}
      disabled={!library.ready}
      aria-expanded={menu}
      class:active={saved}
      aria-label={'Options · ' + title}
      onclick={() => {
        more?.focus()
        menu = !menu
      }}
    >
      <Icon name={saved ? 'heart' : 'more'} size={saved ? 16 : 20} fill />
    </button>
  {/if}
  {#if !compact || menu}
    <div class="choices">
      <button
        type="button"
        onkeydown={esc}
        disabled={!library.ready}
        class:active={saved}
        title={favorite}
        aria-pressed={saved}
        aria-label={favorite + ' · ' + title}
        onclick={() => {
          library.change({ type: 'favorite', key: entry.key, on: !saved })
          menu = false
          more?.focus()
        }}
      >
        <Icon name="heart" size={17} fill={saved} />
        {compact ? favorite : fr ? 'Favoris' : 'Favorites'}
      </button>
      <button
        type="button"
        onkeydown={esc}
        disabled={!library.ready}
        title={add}
        aria-label={add + ' · ' + title}
        onclick={() => {
          menu = false
          more?.focus()
          dialog.showModal()
        }}
        ><Icon name="plus" size={19} />
        {add}
      </button>
    </div>
  {/if}
</div>

<dialog bind:this={dialog} aria-label={add} class="movie-dialog">
  <header>
    <h2>{add}</h2>
    <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => dialog.close()}
      ><Icon name="close" /></button
    >
  </header>
  <p>{title}</p>
  {#each library.data.lists as list (list.id)}
    {@const included = list.videos.includes(entry.key)}
    <label>
      <input
        type="checkbox"
        checked={included}
        onchange={() =>
          library.change({ type: 'member', id: list.id, key: entry.key, on: !included })}
      />
      {list.name}
    </label>
  {/each}
  {#if library.data.lists.length < 50}
    <form onsubmit={create}>
      <input
        aria-label={fr ? 'Nom de la liste' : 'Playlist name'}
        maxlength="60"
        required
        bind:value={name}
        placeholder={fr ? 'Nouvelle liste' : 'New playlist'}
      />
      <button class="cinema-button" disabled={!validName(name)}>{fr ? 'Créer' : 'Create'}</button>
    </form>
  {/if}
  <button class="cinema-text-link" onclick={() => dialog.close()}>{fr ? 'Terminé' : 'Done'}</button>
</dialog>

<style>
  .movie-save,
  .choices,
  .movie-save button,
  header,
  form,
  label {
    display: flex;
    align-items: center;
    gap: 0.55rem;
  }
  .movie-save button,
  header button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 2rem;
    background: #100e0edb;
    border: 1px solid #f7ede035;
    padding: 0.5rem 0.85rem;
    min-height: 38px;
    color: var(--cinema-paper);
    font-size: 0.85rem;
  }
  .compact {
    position: relative;
  }
  .movie-save .more {
    background: transparent;
    border: 0;
    color: #bbb;
    padding: 0;
    width: 36px;
    min-height: 36px;
  }
  .compact .choices {
    position: absolute;
    z-index: 4;
    bottom: 100%;
    right: 4px;
    display: grid;
    gap: 0;
    width: max-content;
    max-width: min(calc(100vw - 2rem), max(142px, 100cqw));
    text-align: left;
    border-radius: 0.4rem;
    background: #202124;
    border: 1px solid #fff2;
    box-shadow: 0 8px 26px #0008;
    padding: 0.3rem;
  }
  .compact .choices button {
    background: none;
    border: 0;
    justify-content: flex-start;
    padding: 0.5rem;
    text-align: left;
    border-radius: 0.2rem;
    min-height: 42px;
  }
  .compact .choices button :global(svg) {
    flex-shrink: 0;
  }
  .compact .choices button:hover {
    background: #fff1;
  }
  header button {
    padding: 0;
    width: 35px;
    min-height: 35px;
  }
  .choices {
    flex-wrap: wrap;
  }
  .movie-save .active,
  .movie-save button:hover {
    color: var(--cinema-gold);
    border-color: var(--cinema-gold);
  }
  dialog {
    margin: auto;
    width: min(92vw, 26rem);
    max-height: 85dvh;
    padding: 1.4rem;
    border-radius: 0.8rem;
    color: var(--cinema-paper);
    background: #181616;
    border: 1px solid var(--cinema-edge);
  }
  dialog::backdrop {
    background: #000a;
  }
  header {
    justify-content: space-between;
  }
  header h2 {
    font: 1.5rem/1.2 var(--font-display);
    margin: 0;
  }
  p {
    color: var(--cinema-muted);
    margin: 0.7rem 0 1rem;
  }
  label {
    padding: 0.6rem 0;
    cursor: pointer;
    overflow-wrap: anywhere;
  }
  label input {
    accent-color: var(--cinema-gold);
    width: 18px;
    height: 18px;
    flex-shrink: 0;
  }
  form {
    margin: 1.2rem 0;
  }
  form input {
    flex: 1;
    min-width: 0;
    color: inherit;
    background: #100e0e;
    border: 1px solid var(--cinema-edge);
    border-radius: 0.35rem;
    padding: 0.75rem;
  }
  form button:disabled {
    opacity: 0.5;
  }
</style>
