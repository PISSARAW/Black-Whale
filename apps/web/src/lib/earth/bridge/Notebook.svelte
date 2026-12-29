<script lang="ts">
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  import Progress from '../practice/Progress.svelte'
  import { onMount } from 'svelte'
  import { readBook, readable, save, edit, type Book } from './book'
  export let fr: boolean
  export let labels: [string, string][]
  const lists = ['favorites', 'trail', 'recent'] as const
  $: titles = fr ? ['Favoris', 'Parcours', 'Historique'] : ['Favorites', 'Route', 'History']
  let b: Book = { favorites: [], recent: [], trail: [] }
  let failed = false
  onMount(() => {
    b = readBook()
  })
  $: names = new Map(labels)
  $: shown = readable(b, names)
  function change(list: keyof Book, id?: string) {
    const latest = readBook()
    const next = id ? edit(latest, list, id) : { ...latest, [list]: [] }
    failed = !save(next)
    if (!failed) b = next
  }
</script>

<section id="earth-book" aria-label="Hunter Earth">
  <header>
    <div>
      <h3>Hunter Earth</h3>
      <p>{fr ? 'Sur cet appareil' : 'On this device'}</p>
    </div>
    <a class="action" href={(fr ? '/fr' : '') + '/earth'}
      >{fr ? 'Ouvrir l’atlas' : 'Open atlas'} <VoyageIcon name="arrow" size={18} /></a
    >
  </header>
  <div class="record">
    <Progress {fr} ids={labels.map(([id]) => id)} />
    {#each lists as list, i (list)}
      <div class="list">
        <h3>{titles[i]} <span>{shown[list].length}</span></h3>
        {#if shown[list].length}
          <ol>
            {#each shown[list] as id (id)}
              <li>
                <a href={(fr ? '/fr' : '') + '/earth?place=' + encodeURIComponent(id)}
                  >{names.get(id)}</a
                >
                {#if list !== 'recent'}
                  <button
                    aria-label={(fr ? 'Retirer ' : 'Remove ') + names.get(id)}
                    on:click={() => change(list, id)}>{fr ? 'Retirer' : 'Remove'}</button
                  >
                {/if}
              </li>
            {/each}
          </ol>
          {#if list === 'recent'}<button on:click={() => change(list)}
              >{fr ? 'Effacer tout l’historique' : 'Clear entire history'}</button
            >{/if}
        {/if}
      </div>
    {/each}
    {#if failed}<p role="status">{fr ? 'Échec de sauvegarde' : 'Save failed'}</p>{/if}
  </div>
</section>

<style>
  section {
    scroll-margin-top: calc(var(--header-height) + 10rem);
  }
  header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 1.3rem 0;
    border-block: 1px solid var(--outline);
  }
  header h3 {
    font-size: 1.15rem;
    margin-bottom: 0.25rem;
  }
  header p {
    color: var(--secondary);
    font-size: 0.9rem;
  }
  header .action {
    font-size: 0.88rem;
    padding-inline: 0.85rem;
  }
  .record {
    padding-top: 1.5rem;
  }
  .record :global(p) {
    color: var(--secondary);
    font-size: 0.92rem;
    margin-bottom: 1.25rem;
  }
  .record :global(progress) {
    height: 0.35rem;
    appearance: none;
    border: 0;
    border-radius: 1rem;
    overflow: hidden;
    background: #294056;
    margin: 0.55rem 0;
  }
  .record :global(progress::-webkit-progress-bar) {
    background: #294056;
  }
  .record :global(progress::-webkit-progress-value) {
    background: #83c7fa;
  }
  .record :global(progress::-moz-progress-bar) {
    background: #83c7fa;
  }
  .list {
    border-top: 1px solid var(--outline);
    padding: 1rem 0;
  }
  li,
  .list h3 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }
  .list h3 {
    font-size: 1.1rem;
  }
  span {
    font-size: 0.94rem;
    color: var(--secondary);
    font-weight: 500;
  }
  ol {
    margin-top: 0.5rem;
  }
  li a,
  button {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
  li a {
    color: var(--sky);
    overflow-wrap: anywhere;
  }
  button {
    color: var(--secondary);
    font-size: 0.89rem;
  }
  .record :is(button, a):hover {
    color: white;
    text-decoration: underline;
  }
  @media (max-width: 520px) {
    .record :global(p) {
      font-size: 0.85rem;
    }
  }
</style>
