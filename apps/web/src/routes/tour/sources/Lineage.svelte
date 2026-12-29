<script lang="ts">
  import { roomPhoto } from '$lib/photos'
  import { t } from '$lib/i18n'
  import { members, relatives, type Entry, type Library } from './indexer'
  import Icon from './Icon.svelte'
  let {
    lib,
    entry,
    fr,
    select,
    chapter,
  }: {
    lib: Library
    entry: Entry
    fr: boolean
    select: (id: string) => void
    chapter: (n: number) => void
  } = $props()
  const photo = $derived(roomPhoto(entry.room.id))
  const children = $derived(members(lib, entry).filter((e) => e.id !== entry.id))
  const neighbours = $derived(relatives(lib, entry))
  const branches = $derived(
    [
      {
        title: entry.item ? (fr ? 'Même pièce' : 'Same room') : fr ? 'Contient' : 'Contains',
        rows: children,
      },
      { title: fr ? 'Lieux liés' : 'Related places', rows: neighbours },
    ].filter((group) => group.rows.length),
  )
  function relation(row: Entry) {
    if (row.id === entry.room.id || entry.level.parentSpaceId === row.id)
      return fr ? 'Lieu parent' : 'Parent location'
    if ((row.item ?? row.room).source === (entry.item ?? entry.room).source)
      return fr ? 'Même source' : 'Same source'
    return fr ? 'Passage direct' : 'Connected'
  }
</script>

<div class="graph">
  <div class="refs">
    {#each entry.refs as n (n)}
      <button onclick={() => chapter(n)}
        ><Icon name="book" size={16} />{fr ? 'Chapitre' : 'Chapter'} {n}</button
      >
    {:else}
      <a href="#method">{$t.tour.provenance[entry.proof]}</a>
    {/each}
  </div>
  <div class="edge">{$t.tour.provenance[entry.proof]}</div>
  <div class="focus">
    {#if photo}<img src={photo} alt="" />{/if}<strong>{entry.title}</strong>
  </div>
  {#if branches.length}
    <div class="branches" class:fork={branches.length > 1}>
      {#each branches as group (group.title)}
        <section>
          <h3>{group.title} · {group.rows.length}</h3>
          {#each group.rows as row (row.id)}
            <button onclick={() => select(row.id)}
              ><span
                >{row.title}{#if group.rows === neighbours}<small>{relation(row)}</small>{/if}</span
              ><Icon name="next" size={14} /></button
            >
          {/each}
        </section>
      {/each}
    </div>
  {/if}
</div>

<style>
  .graph {
    min-height: 0;
    overflow: auto;
    scrollbar-width: thin;
    padding: 15px 6%;
    text-align: center;
    --wire: #97adba86;
  }
  .refs,
  .branches,
  .focus,
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  .refs {
    flex-wrap: wrap;
  }
  button,
  a {
    border: 1px solid #ffffff27;
    border-radius: 8px;
    background: #1a303e;
    padding: 10px 12px;
    font-size: 13px;
  }
  .refs button,
  a {
    color: var(--gold);
  }
  button:hover,
  a:hover {
    border-color: var(--gold);
  }
  .edge {
    display: grid;
    justify-items: center;
    gap: 5px;
    font-size: 11px;
    color: #b9cddd;
  }
  .edge:before,
  .edge:after,
  .branches:before,
  section:before {
    content: '';
    height: 19px;
    width: 1px;
    background: var(--wire);
  }
  .focus {
    margin: auto;
    padding: 10px 14px;
    max-width: 290px;
    border: 1px solid #e8c682;
    background: #23333d;
    border-radius: 11px;
    font:
      18px Georgia,
      serif;
    color: #ffdea2;
  }
  .focus img {
    width: 63px;
    height: 53px;
    object-fit: cover;
    border-radius: 6px;
  }
  .branches {
    align-items: flex-start;
    gap: 0;
    position: relative;
    padding-top: 20px;
  }
  .branches:before {
    position: absolute;
    top: 0;
    height: 20px;
  }
  .fork:after {
    content: '';
    position: absolute;
    top: 20px;
    left: 25%;
    right: 25%;
    height: 1px;
    background: var(--wire);
  }
  section {
    width: 50%;
    display: grid;
    justify-items: center;
    padding: 0 6px;
  }
  h3 {
    margin: 6px 0 10px;
    font-size: 11px;
    color: #b9cddd;
  }
  section button {
    width: 100%;
    margin-bottom: 6px;
    text-align: left;
    justify-content: space-between;
  }
  small {
    display: block;
    color: #9eb2c3;
    font-size: 11px;
    margin-top: 3px;
  }
  @media (max-width: 600px) {
    .graph {
      padding: 10px;
    }
    .edge:before,
    .edge:after {
      height: 8px;
    }
    section button {
      padding: 7px;
      font-size: 12px;
    }
    .focus img {
      display: none;
    }
  }
</style>
