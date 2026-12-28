<script lang="ts">
  import Progress from '../practice/Progress.svelte'
  import { onMount } from 'svelte'
  import { readBook, readable, save, edit, type Book } from './book'
  export let fr: boolean
  export let labels: [string, string][]
  const lists = ['favorites', 'trail', 'recent'] as const
  const titles = fr ? ['Favoris', 'Parcours', 'Historique'] : ['Favorites', 'Route', 'History']
  let b: Book = { favorites: [], recent: [], trail: [] }
  let failed = false
  onMount(() => {
    b = readBook()
  })
  $: names = new Map(labels)
  $: shown = readable(b, names)
  function change(list: keyof Book, id?: string) {
    const latest = readBook()
    b = id ? edit(latest, list, id) : { ...latest, [list]: [] }
    failed = !save(b)
  }
</script>

<details id="earth-book">
  <summary>Hunter Earth · {fr ? 'Sur cet appareil' : 'On this device'}</summary>
  <a href={(fr ? '/fr' : '') + '/earth'}>{fr ? 'Ouvrir l’atlas' : 'Open atlas'} ↗</a>
  <Progress {fr} ids={labels.map(([id]) => id)} />
  {#each lists as list, i (list)}<h3>{titles[i]} · {shown[list].length}</h3>
    <ol>
      {#each shown[list] as id (id)}<li>
          <a href={(fr ? '/fr' : '') + '/earth?place=' + encodeURIComponent(id)}>{names.get(id)}</a>
          {#if list !== 'recent'}<button on:click={() => change(list, id)}
              >{fr ? 'Retirer' : 'Remove'}</button
            >{/if}
        </li>{/each}
    </ol>
    {#if list === 'recent'}<button on:click={() => change(list)}
        >{fr ? 'Effacer tout l’historique' : 'Clear entire history'}</button
      >{/if}
  {/each}
  {#if failed}<p role="status">{fr ? 'Échec de sauvegarde' : 'Save failed'}</p>{/if}
</details>

<style>
  details {
    padding: 1rem;
    border: 1px solid var(--line-subtle);
    margin-block: 1rem;
  }
  summary,
  button {
    cursor: pointer;
  }
  button {
    margin-inline: 0.75rem;
  }
  a {
    color: var(--accent-gold);
  }
</style>
