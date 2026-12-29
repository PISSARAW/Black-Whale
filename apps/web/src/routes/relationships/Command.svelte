<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import type { Archive, Faction, Person, Select } from './model'
  import { reporting } from './assignments'
  import { labels } from './atlas/labels'
  import Crest from './Crest.svelte'
  import Icon from './Icon.svelte'
  let {
    data,
    active,
    person,
    select,
    investigate,
  }: {
    data: Archive
    active: Faction
    person: Person
    select: Select
    investigate: (id: string) => void
  } = $props()
  const fr = $derived($locale === 'fr')
  const chart = $derived(reporting(active, person))
  const sections = $derived([
    { name: fr ? 'Rattachement' : 'Reports to', members: chart.managers },
    { name: fr ? 'Équipe directe' : 'Direct team', members: chart.direct },
    { name: fr ? 'Équipe indirecte' : 'Indirect team', members: chart.indirect },
    { name: fr ? 'Même niveau' : 'Peers', members: chart.peers },
  ])
  const affiliations = $derived(
    data.factions.filter((f) => f.id !== active.id && f.members.some((p) => p.id === person.id)),
  )
  const rows = $derived(data.postings.filter((p) => p.id === person.id))
</script>

<div class="chain-info">
  <button class="investigate" onclick={() => investigate('p:' + person.id)}
    ><Icon name="route" size={16} />{fr ? 'Explorer les liens' : 'Explore connections'}</button
  >
  {#if person.assigned}
    <p>
      {fr
        ? 'La fiche en pointillé indique un autre rattachement. Les ordres reçus dépendent de la mission.'
        : 'A dashed outline marks another affiliation. Orders depend on the assignment.'}
    </p>
  {:else if chart.manager && !person.parents.length}
    <p>
      {fr
        ? 'Rattachement déduit de la fonction dans le groupe.'
        : 'Reporting line inferred from the role in the group.'}
    </p>
  {/if}
  {#if affiliations.length}
    <h3>{fr ? 'Autres rattachements' : 'Other affiliations'}</h3>
    {#each affiliations as f (f.id)}
      {@const post = f.members.find((m) => m.id === person.id)!}
      <button class="report" onclick={() => select(f.id, person.id)}>
        <Crest faction={f} size={29} /><span
          >{f.name}<small>{post.role}{post.assigned ? ' · Ch. ' + post.since : ''}</small></span
        ><Icon name="right" size={14} />
      </button>
    {/each}
  {/if}
  {#if rows.length}
    <h3>{fr ? 'Parcours et allégeances' : 'Posts and allegiances'}</h3>
    {#each rows as row (row)}
      <article>
        <small
          >{labels[$locale][row.status]} · {#if row.chapter >= 359}<a
              href={$link('/chapters/' + row.chapter)}>Ch. {row.chapter} ↗</a
            >{:else}Ch. {row.chapter}{/if}</small
        >
        <p>{row.text}</p>
        {#if row.target.startsWith('f:') && row.chapter !== data.chapter}
          <a
            class="past"
            href={$link(
              '/relationships?view=org&chapter=' +
                row.chapter +
                '&faction=' +
                row.target.slice(2) +
                '&person=' +
                person.id,
            )}>{fr ? 'Voir à cette date' : 'View at this point'} ↗</a
          >
        {/if}
      </article>
    {/each}
  {/if}
  {#each sections as section (section.name)}
    {#if section.members.length}
      <details open={section.members.length < 4}>
        <summary>{section.name} · {section.members.length}</summary>
        {#each section.members as m (m.id)}
          <button class="report" onclick={() => select(active.id, m.id)}
            ><Crest faction={active} person={m} size={30} />{m.name}<Icon
              name="right"
              size={14}
            /></button
          >
        {/each}
      </details>
    {/if}
  {/each}
  {#if !chart.head}<p>{fr ? 'Aucun responsable confirmé.' : 'No confirmed head.'}</p>{/if}
</div>

<style>
  .past,
  .report small {
    display: block;
    font-size: 12px;
    margin-top: 3px;
  }
  .chain-info {
    margin: 12px 0;
  }
  .investigate,
  .report {
    display: flex;
    align-items: center;
    text-align: left;
    gap: 8px;
    font-size: 13px;
    font-weight: 550;
    padding: 6px 0;
  }
  .investigate,
  a,
  .report:hover {
    color: var(--blue);
  }
  .report {
    width: 100%;
  }
  .report :global(svg:last-child) {
    margin-left: auto;
  }
  h3,
  summary {
    font: 600 13px/1.4 system-ui;
    color: var(--text);
    margin: 0;
    padding: 12px 0 8px;
  }
  summary {
    cursor: pointer;
  }
  details,
  article {
    border-top: 1px solid var(--rule);
  }
  article {
    padding: 9px 0;
  }
  small,
  p {
    color: var(--dim);
    font-size: 12px;
  }
  p {
    font-size: 13px;
    margin: 3px 0;
  }
</style>
