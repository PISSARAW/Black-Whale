<script lang="ts">
  import type { Snippet } from 'svelte'
  import { link } from '$lib/i18n'
  import { foldSearch } from '@black-whale/archive/search/text'
  import type { Log } from './book.svelte'
  import { journalUrl, type Entry } from './entries'
  let {
    book,
    section,
    row,
    mark,
  }: { book: Log; section: 'mine' | 'saved'; row: Snippet<[Entry]>; mark: Snippet<[Entry]> } =
    $props()
  const fr = $derived(book.fr)
  let folder = $state('')
  let search = $state('')
  let unread = $state(false)
  let notify = $state('')
  const visible = $derived(
    book.savedEntries.filter((e) => !folder || book.folders[e.href] === folder),
  )
  const home = $derived($link(journalUrl(book.range, 'summary')))
  const all = $derived(
    [...book.subjects.values()].filter((t) => foldSearch(t.name).includes(foldSearch(search))),
  )
  const types = [
    ['story', 'Intrigues', 'Storylines'],
    ['actor', 'Personnages', 'Characters'],
    ['group', 'Factions', 'Factions'],
    ['deck', 'Ponts', 'Tiers'],
    ['room', 'Lieux', 'Places'],
  ]
  async function alerts() {
    book.toggle('alerts')
    notify = ''
    if (!book.alerts) return
    let granted = false
    try {
      if ('Notification' in window) granted = (await Notification.requestPermission()) === 'granted'
    } catch {
      granted = false
    }
    if (!granted)
      notify = fr
        ? 'Les alertes restent visibles dans le journal uniquement.'
        : 'Alerts will appear only in your log.'
  }
  function file(e: Entry, name: string) {
    book.file(e, name)
    if (!book.names.includes(folder)) folder = ''
  }
</script>

{#if section === 'saved'}
  {#if book.savedEntries.length}
    <div class="story-nav">
      <label
        >{fr ? 'Dossier' : 'Folder'}
        <select bind:value={folder}>
          <option value="">{fr ? 'Tous les favoris' : 'All bookmarks'}</option>
          {#each book.names as name (name)}<option value={name}>{name}</option>{/each}
        </select>
      </label>
    </div>
    <datalist id="press-folders"
      >{#each book.names as name (name)}<option value={name}></option>{/each}</datalist
    >
    {#each visible as e (e.id)}
      <article class="story stored">
        <img src={e.image} alt="" loading="lazy" />
        <div>
          <small>Ch. {e.number} · {e.thread}</small>
          <h3>
            <a href={$link(journalUrl(book.range, 'saved', { item: e }))}>{e.journal.heading}</a>
          </h3>
          <form
            onsubmit={(event) => {
              event.preventDefault()
              file(e, String(new FormData(event.currentTarget).get('folder') ?? ''))
            }}
          >
            <input
              name="folder"
              list="press-folders"
              value={book.folders[e.href] ?? ''}
              aria-label={fr ? 'Nom du dossier' : 'Folder name'}
              placeholder={fr ? 'Nom du dossier' : 'Folder name'}
              maxlength="40"
            />
            <button>{fr ? 'Classer' : 'File'}</button>
          </form>
        </div>
        {@render mark(e)}
      </article>
    {/each}
    {#if !visible.length}<button onclick={() => (folder = '')}
        >{fr ? 'Tous les favoris' : 'All bookmarks'}</button
      >{/if}
  {:else}
    <p>{fr ? 'Aucun favori pour ces chapitres.' : 'No bookmarks in these chapters.'}</p>
    <a class="read" href={home}>{fr ? 'Parcourir la une' : 'Read the front page'} →</a>
  {/if}
{:else}
  <div class="spread">
    <div>
      {#if book.resume}
        <h2 class="rubric">{fr ? 'Reprendre ma lecture' : 'Continue reading'}</h2>
        {@render row(book.resume)}
      {/if}
      {#if book.resume && book.latest.length}
        <details class="catchup">
          <summary
            >{fr ? 'Depuis ma dernière lecture' : 'Since my last visit'} · {book.latest
              .length}</summary
          >
          {#each book.latest as e (e.id)}{@render row(e)}{/each}
        </details>
      {/if}
      <h2 class="rubric">{fr ? 'Mes suivis' : 'Following'}</h2>
      <div class="topics">
        {#each book.followed as tag (tag.id)}
          <button aria-pressed="true" onclick={() => book.follow(tag.id)}>{tag.name} ×</button>
        {:else}<p>
            {fr
              ? 'Choisissez une intrigue, un personnage ou un lieu pour retrouver ses articles ici.'
              : 'Choose a storyline, person or place to see their stories here.'}
          </p>{/each}
      </div>
      {#if book.followed.length}
        <label class="inline"
          ><input type="checkbox" bind:checked={unread} />{fr ? 'Non lus' : 'Unread'} ({book.unread
            .length})</label
        >
        {#each unread ? book.unread : book.feed as e (e.id)}{@render row(e)}
        {:else}<p>{fr ? 'Tout est lu.' : 'All caught up.'}</p>{/each}
      {/if}
    </div>
    <div class="side">
      <h2 class="rubric">{fr ? 'Choisir mes sujets' : 'Choose topics'}</h2>
      <input
        class="topic-search"
        type="search"
        bind:value={search}
        placeholder={fr ? 'Personnage, pont, faction…' : 'Character, tier, faction…'}
        aria-label={fr ? 'Filtrer les sujets' : 'Filter topics'}
      />
      {#each types as type (type[0])}
        {@const list = all.filter((t) => t.id.startsWith(type[0] + ':'))}
        {#if list.length}
          <details class="picker" open={!!search || type[0] === 'story'}>
            <summary>{type[fr ? 1 : 2]} · {list.length}</summary>
            {#each list as tag (tag.id)}
              <label
                ><input
                  type="checkbox"
                  checked={book.follows.includes(tag.id)}
                  onchange={() => book.follow(tag.id)}
                />{tag.name}</label
              >
            {/each}
          </details>
        {/if}
      {/each}
      {#if !all.length}<p>{fr ? 'Aucun sujet trouvé.' : 'No matching topics.'}</p>{/if}
      <label class="inline"
        ><input type="checkbox" checked={book.alerts} onchange={alerts} />{fr
          ? 'Alertes de lecture'
          : 'Reading alerts'}</label
      >
      <p class="fine">
        {fr
          ? 'Sur cet appareil, à l’ouverture du journal si une nouvelle édition concerne vos suivis. Les notifications ne dévoilent aucun titre.'
          : 'On this device, when you open the log with a new edition matching your follows. Notifications contain no headlines.'}
      </p>
      {#if notify}<p role="status">{notify}</p>{/if}
    </div>
  </div>
{/if}
