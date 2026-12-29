<script lang="ts">
  import { passengerPhoto } from '$lib/photos'
  import { link, locale } from '$lib/i18n'
  import { cinemaSession } from './session.svelte'
  import { validName, type Playlist } from './library'
  import type { Entry } from './browse'
  import CinemaCard from './CinemaCard.svelte'
  import Icon from './Icon.svelte'
  let {
    entries,
    characters,
    showCharacters = false,
  }: {
    entries: Entry[]
    characters: { id: string; name: string }[]
    showCharacters?: boolean
  } = $props()
  const library = cinemaSession()
  const fr = $derived($locale === 'fr')
  const favorites = $derived(entries.filter((e) => library.data.favorites.includes(e.key)))
  let creating = $state(false)
  let name = $state('')
  let selected = $state('')
  let editing = $state('')
  let deleting = $state('')
  const current = $derived(library.data.lists.find((l) => l.id === selected))
  const videos = $derived(
    current?.videos.flatMap((key) => entries.filter((e) => e.key === key)) ?? [],
  )
  function submit(event: SubmitEvent) {
    event.preventDefault()
    if (!validName(name)) return
    selected = editing || crypto.randomUUID()
    library.change({ type: 'list', id: selected, name })
    creating = false
    editing = name = ''
  }
  function choose(id: string) {
    creating = false
    selected = id
    deleting = editing = name = ''
  }
  function rename(list: Playlist) {
    creating = false
    name = list.name
    editing = list.id
    deleting = ''
  }
</script>

<section class="library">
  <div class="preferences">
    <h2>{fr ? 'Mes personnages préférés' : 'My favorite characters'}</h2>

    <div class="picks people">
      {#each characters as person (person.id)}
        {@const chosen = library.data.characters.includes(person.id)}
        <button
          aria-pressed={chosen}
          disabled={!library.ready}
          onclick={() => library.change({ type: 'character', key: person.id, on: !chosen })}
        >
          <span class="portrait">
            {#if passengerPhoto(person.id)}<img
                src={passengerPhoto(person.id)}
                alt=""
                width="68"
                height="68"
              />{:else}{person.name[0]}{/if}
            {#if chosen}<i><Icon name="check" size={13} /></i>{/if}
          </span>{person.name}
        </button>
      {/each}
    </div>
  </div>
  {#if !showCharacters}
    <p class="storage">
      <a class="cinema-text-link" href={$link('/hunter')}>Hunter ID ↗</a>
      {#if library.ready}
        {#if library.id}{fr
            ? 'Bibliothèque synchronisée avec votre compte.'
            : 'Library synced with your account.'}
        {:else}{fr
            ? 'Bibliothèque enregistrée sur cet appareil. Connectez-vous pour utiliser celle de votre compte.'
            : 'Saved on this device. Sign in to use your account library.'}{/if}
      {/if}
    </p>
    <h2>{fr ? 'Mes listes de lecture' : 'My playlists'}</h2>
    <div class="picks">
      <button aria-pressed={!current} onclick={() => choose('')}
        ><Icon name="heart" size={15} /> {fr ? 'Favoris' : 'Favorites'} · {favorites.length}</button
      >
      {#each library.data.lists as list (list.id)}
        <button aria-pressed={current?.id === list.id} onclick={() => choose(list.id)}
          >{list.name}</button
        >
      {/each}
      {#if library.data.lists.length < 50 && !creating && !editing}
        <button
          class="new-list"
          onclick={() => {
            creating = true
            deleting = ''
          }}
        >
          <Icon name="plus" />{fr ? 'Nouvelle liste' : 'New playlist'}
        </button>
      {/if}
    </div>
    {#if creating || editing}
      <form onsubmit={submit}>
        <input
          bind:value={name}
          maxlength="60"
          required
          aria-label={fr ? 'Nom de la liste' : 'Playlist name'}
          placeholder={fr ? 'Nom de la liste' : 'Playlist name'}
        />
        <button class="cinema-button" disabled={!validName(name) || !library.ready}
          >{editing
            ? fr
              ? 'Enregistrer'
              : 'Save'
            : fr
              ? 'Créer une liste'
              : 'New playlist'}</button
        >
        <button type="button" class="cinema-text-link" onclick={() => choose(selected)}
          >{fr ? 'Annuler' : 'Cancel'}</button
        >
      </form>
    {/if}
    {#if current && !editing && !creating}
      {@const id = current.id}
      <div class="manage">
        <h3>{current.name}</h3>
        {#if deleting === id}
          <button
            class="cinema-text-link"
            onclick={() => {
              library.change({ type: 'delete', id })
              choose('')
            }}>{fr ? 'Confirmer la suppression' : 'Confirm deletion'}</button
          >
          <button class="cinema-text-link" onclick={() => (deleting = '')}
            >{fr ? 'Annuler' : 'Cancel'}</button
          >
        {:else}
          <button class="cinema-text-link" onclick={() => rename(current!)}
            >{fr ? 'Renommer' : 'Rename'}</button
          >
          <button class="cinema-text-link" onclick={() => (deleting = id)}
            >{fr ? 'Supprimer la liste' : 'Delete playlist'}</button
          >
        {/if}
      </div>
    {/if}
    <div class="movies">
      {#each current ? videos : favorites as entry (entry.key)}
        <div>
          <CinemaCard {entry} list={current?.id} />
          {#if current}<button
              class="cinema-text-link"
              onclick={() =>
                library.change({ type: 'member', id: current!.id, key: entry.key, on: false })}
              >{fr ? 'Retirer de la liste' : 'Remove from playlist'}</button
            >{/if}
        </div>
      {:else}
        <p>
          {current
            ? fr
              ? 'Dans le programme, ouvrez le menu ⋯ d’une vidéo et choisissez « Ajouter à une liste ».'
              : 'Open the ⋯ menu next to a video and choose “Add to playlist”.'
            : fr
              ? 'Dans le programme, ouvrez le menu ⋯ d’une vidéo pour l’ajouter à vos favoris.'
              : 'Open the ⋯ menu next to a video to add it to your favorites.'}
        </p>
      {/each}
    </div>
  {/if}
</section>

<style>
  .library {
    margin: 1.5rem 0 2rem;
  }
  .library h2 {
    font: 400 1.5rem var(--font-display);
  }
  p {
    color: var(--cinema-muted);
    font-size: 0.9rem;
    line-height: 1.5;
    grid-column: 1/-1;
  }
  .storage {
    margin: 1.2rem 0 2rem;
  }
  .storage a {
    margin-right: 0.6rem;
  }
  .picks,
  form,
  .manage {
    display: flex;
    gap: 0.6rem;
    align-items: center;
    margin: 1rem 0;
    flex-wrap: wrap;
  }
  .picks button {
    display: inline-flex;
    gap: 0.4rem;
    align-items: center;
    padding: 0.6rem 0.1rem;
    margin-right: 1rem;
    line-height: 1.35;
    border-bottom: 2px solid transparent;
    color: var(--cinema-muted);
    font-size: 0.87rem;
    overflow-wrap: anywhere;
  }
  .picks button[aria-pressed='true'] {
    border-color: var(--cinema-gold);
    color: var(--cinema-gold);
  }
  .picks .new-list {
    color: var(--cinema-paper);
    margin: 0 0 0 auto;
  }
  .picks button:hover {
    color: var(--cinema-gold);
  }
  .picks:not(.people) {
    border-bottom: 1px solid #fff2;
  }
  .picks.people {
    display: flex;
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-block: 0.45rem;
    scroll-snap-type: x proximity;
    gap: 0.8rem;
    scrollbar-width: thin;
    scrollbar-color: #8884 transparent;
  }
  .picks.people button {
    flex-direction: column;
    align-self: flex-start;
    flex: 1 0 5.4rem;
    max-width: 6.25rem;
    margin: 0;
    border: none;
    border-radius: 0;
    background: none;
    padding: 0.2rem;
    scroll-snap-align: start;
    gap: 0.7rem;
    font-size: 0.8rem;
    font-weight: 550;
  }
  .portrait {
    position: relative;
    display: grid;
    place-items: center;
    width: 68px;
    height: 68px;
  }
  .portrait img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
    filter: grayscale(1);
  }
  .people button:is(:hover, [aria-pressed='true']) .portrait img {
    filter: none;
    outline: 2px solid var(--cinema-gold);
    outline-offset: 3px;
  }
  .portrait i {
    position: absolute;
    right: -2px;
    bottom: 0;
    padding: 4px;
    background: var(--cinema-gold);
    color: #161516;
    border-radius: 50%;
  }
  .manage h3 {
    margin-right: auto;
    overflow-wrap: anywhere;
    font-size: 1.2rem;
  }
  form input {
    padding: 0.63rem 0.85rem;
    background: #211e1b;
    border: 1px solid var(--cinema-edge);
    border-radius: 0.38rem;
    min-width: 0;
    flex: 0 1 17rem;
  }
  form button {
    font-size: 0.85rem;
  }
  form button:disabled {
    opacity: 0.55;
  }
  .movies div {
    min-width: 0;
  }
  .movies button {
    margin-top: 0.4rem;
  }
</style>
