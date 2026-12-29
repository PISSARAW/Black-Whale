<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import type { Archive, Faction, Select, Period } from '../model'
  import { labels } from '../atlas/labels'
  import Crest from '../Crest.svelte'
  import History from './History.svelte'
  let {
    active,
    data,
    select,
    period,
    mode,
  }: { active: Faction; data: Archive; select: Select; period: Period; mode: string } = $props()
  const fr = $derived($locale === 'fr')
  const outside = $derived(active.members.filter((p) => p.assigned))
  const relevant = $derived(
    data.postings.filter(
      (m) =>
        m.status !== 'post' &&
        (m.target === 'f:' + active.id || active.members.some((p) => m.id === p.id)),
    ),
  )
  const ties = $derived(
    data.relations.filter(
      (r) =>
        [r.from, r.to].includes(active.id) &&
        ['control', 'patronage', 'recruitment', 'cooperation'].includes(r.type),
    ),
  )
</script>

<section class="org-register">
  <h2>{active.name}</h2>
  {#if mode === 'history'}{#key active.id + '/' + data.chapter}<History
        {period}
        {data}
        {active}
        {select}
      />{/key}
  {:else}
    <p>
      {fr
        ? 'Les missions, soutiens et pressions sont présentés séparément de la chaîne de commandement.'
        : 'Missions, backing and pressure are listed separately from the chain of command.'}
    </p>
    {#if outside.length}
      <h3>{fr ? 'Autres rattachements' : 'Other affiliations'}</h3>
      {#each outside as person (person.id)}
        {@const home = data.factions.find((f) => f.id === person.origin)}
        {#if home}<button class="record" onclick={() => select(home.id, person.id)}>
            <Crest faction={home} {person} size={36} />
            <span
              ><b>{person.name}</b>
              <p>{home.name} · {person.role}</p></span
            >
            <small>Ch. {person.since}</small>
          </button>{/if}
      {/each}
    {/if}
    <h3>{fr ? 'Missions et allégeances' : 'Missions and allegiances'}</h3>
    {#each relevant as p (p)}
      <a
        class="record"
        href={$link('/relationships?view=atlas&chapter=' + data.chapter + '&focus=p%3A' + p.id)}
      >
        <b>Ch. {p.chapter}</b><span
          ><small>{labels[$locale][p.status]}</small>
          <p>{p.text}</p></span
        >
      </a>
    {:else}<p>
        {fr ? 'Aucune mission secrète documentée.' : 'No documented covert mission.'}
      </p>{/each}
    <h3>{fr ? 'Influences extérieures' : 'Outside influences'}</h3>
    {#each ties as r (r.id)}
      {@const group = data.factions.find((g) => g.id === (r.from === active.id ? r.to : r.from))}
      {#if group}
        <a
          class="record"
          href={$link(
            '/relationships?faction=' +
              active.id +
              '&chapter=' +
              data.chapter +
              '&tie=' +
              [r.from, r.to].sort().join(':'),
          )}
        >
          <Crest faction={group} size={36} />
          <div>
            <b>{group.name}</b> · {r.label}
            <p>{r.evidence}</p>
          </div>
          <small>Ch. {r.chapter}</small>
        </a>
      {/if}
    {:else}<p>{fr ? 'Aucune intervention documentée.' : 'No recorded intervention.'}</p>{/each}
  {/if}
</section>

<style>
  .org-register {
    position: absolute;
    inset: 0;
    overflow: auto;
    background: white;
    color: var(--text);
    font-size: 14px;
    padding: 76px clamp(18px, 5%, 60px) 46px;
    line-height: 1.55;
  }
  .org-register h2 {
    margin: 0 0 18px;
    font: 650 24px/1.2 system-ui;
    letter-spacing: -0.6px;
  }
  .org-register :global(h3) {
    font: 600 14px/1.4 system-ui;
    margin: 28px 0 8px;
  }
  .org-register :global(.record) {
    border-top: 1px solid var(--rule);
    display: flex;
    width: 100%;
    text-align: left;
    gap: 14px;
    align-items: center;
    padding: 11px 4px;
    color: inherit;
  }
  .org-register :global(.record:hover) {
    background: #f4f7fb;
  }
  .org-register :global(.record b) {
    font-weight: 600;
    white-space: nowrap;
  }
  .org-register :global(p) {
    margin: 0;
    color: var(--dim);
  }
  .org-register small {
    color: var(--blue);
    font-size: 12px;
    white-space: nowrap;
    margin-left: auto;
  }
</style>
