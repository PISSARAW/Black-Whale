<script lang="ts">
  import type { Book } from '../book'
  import { titleOf } from '../catalogue'
  import { sectorEntry } from '../../sectorAtlas'
  import { quests } from './catalogue'
  import { questProgress } from './progress'

  let { book, locate }: { book: Book; locate: (site: string) => void } = $props()
  let completed = $derived(quests.filter(({ id }) => book.quests[id]?.rewardKey).length)
  let activeOnly = $state(true)
  let filter = $state('')
  let entries = $derived(
    quests.filter(
      ({ id }) =>
        (!activeOnly || Boolean(book.quests[id] && !book.quests[id]?.rewardKey)) &&
        `${id} ${titleOf(id)}`
          .toLocaleLowerCase('fr-FR')
          .includes(filter.trim().toLocaleLowerCase('fr-FR')),
    ),
  )
</script>

<details>
  <summary>Quêtes des cartes · {completed}/{quests.length} récompenses obtenues</summary>
  <label><input type="checkbox" bind:checked={activeOnly} /> En cours uniquement</label>
  <label>Rechercher une carte <input type="search" bind:value={filter} /></label>
  {#if !entries.length}
    <p>
      {activeOnly && !filter
        ? 'Commence une quête dans les activités d’un lieu.'
        : 'Aucune quête correspondante.'}
    </p>
  {/if}
  <ul>
    {#each entries as quest (quest.id)}
      {@const { progress, step } = questProgress(book, quest)}
      {@const site = step?.site ?? quest.steps.at(-1)!.site}
      <li>
        <strong>{quest.id} · {titleOf(quest.id)}</strong>
        {#if progress?.rewardKey}
          · récompense obtenue
        {:else}
          · {progress
            ? step
              ? `étape ${progress.index + 1}/${quest.steps.length}`
              : 'récompense à convertir'
            : 'à commencer'}
          <button onclick={() => locate(site)}>{sectorEntry(site)?.name ?? site}</button>
        {/if}
      </li>
    {/each}
  </ul>
</details>

<style>
  label {
    display: block;
    margin-block: 0.4rem;
  }
  li {
    margin-block: 0.35rem;
  }
</style>
