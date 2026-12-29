<script lang="ts">
  import { link, t } from '$lib/i18n'
  import { connectionsFor, groupId, type Profile, type Card } from './directory'
  import { useDirectory } from './directoryState.svelte'
  import Portrait from './Portrait.svelte'
  import Lineage from './Lineage.svelte'
  import Icon from './Icon.svelte'
  let { profile }: { profile: Profile } = $props()
  const s = useDirectory()
  const p = $derived(profile.character)
  const connections = $derived(connectionsFor(p.id, s.data))
  const members = $derived(
    s.people.filter((x) => x.id !== p.id && p.factionId && x.factionId === p.factionId),
  )
  const alliances = $derived(
    s.data.alliances.filter((r) => r.from === p.factionId || r.to === p.factionId),
  )
  const timeline = $derived(
    [...profile.roleHistory, ...profile.affiliations].sort((a, b) => a.chapter - b.chapter),
  )
  const left = $derived(connections[0])
  const right = $derived(connections[1])
  const humanize = (v: string) =>
    ($t.characterDetail.states as Record<string, string>)[v] || v.toLowerCase().replaceAll('_', ' ')
</script>

{#snippet node(person: Pick<Card, 'id' | 'canonicalName'>)}
  <a
    class="bw-node"
    href={s.href(person.id, false)}
    aria-current={person.id === p.id ? 'true' : undefined}
  >
    <Portrait id={person.id} name={person.canonicalName} />{person.canonicalName.split(' ')[0]}
  </a>
{/snippet}
{#snippet row(person: Card, role = '', note = '')}
  <a href={s.href(person.id, false)} class="bw-rel">
    <Portrait id={person.id} name={person.canonicalName} />
    <span class="bw-info"
      ><b>{person.canonicalName}{role ? ' · ' + role : ''}</b>{#if note}<small>{note}</small
        >{/if}</span
    ><Icon name="right" />
  </a>
{/snippet}

<div id="relations">
  <h3 class="group-title">
    {s.fr ? 'Liens de ' : 'Connections · '}{p.canonicalName.split(' ')[0]}
  </h3>
  {#if left}
    {#if s.wide}<div
        class="bw-network"
        role="group"
        aria-label={s.fr ? 'Liens entre personnages' : 'Character relationships'}
      >
        {@render node(left.person)}<span class="bw-joint"
          >{p.id === 'kurapika' ? (s.fr ? 'engage' : 'hires') : left.role}</span
        >
        {@render node(p)}
        {#if right}<span class="bw-joint"
            >{p.id === 'kurapika' ? (s.fr ? 'protège' : 'guards') : right.role}</span
          >{@render node(right.person)}{/if}
      </div>
    {/if}
    <div class="bw-rels">
      {#each connections as contact (contact.person.id)}{@render row(
          contact.person,
          contact.role,
          contact.note,
        )}{/each}
    </div>
  {/if}
  <Lineage />
  {#if p.identity}<div class="note">
      <b>{p.identity.status}</b>
      <p class="copy">{p.identity.description}</p>
      <a href={s.href(p.identity.counterpartId, false)}
        >{p.identity.counterpartLabel}<Icon name="right" /></a
      >
    </div>{/if}
  <details class="bw-more" id="role" open={!connections.length || !!timeline.length}>
    <summary
      ><Icon name="chart" /><span>{s.fr ? 'Rôles et affiliations' : 'Roles and affiliations'}</span
      ><Icon name="down" /></summary
    >
    <div class="bw-inside">
      {#if s.wide}
        <div class="note">
          <b>{s.label(groupId(p))}</b>
          <p class="hint">{p.shipLocation?.role || $t.characterDetail.noConfirmedRole}</p>
          <a href={s.groupLink(groupId(p))}
            >{s.fr ? 'Afficher le groupe' : 'Show group'}<Icon name="right" /></a
          >
        </div>
      {/if}
      {#each timeline as entry, idx (idx)}
        <div class="bw-event">
          <span class="bw-year"
            >{entry.chapter}{entry.untilChapter ? '–' + entry.untilChapter : '+'}</span
          >
          <div>
            {#if 'label' in entry}<b>{entry.label}</b>{#if entry.detail}<p class="hint">
                  {entry.detail}
                </p>{/if}
            {:else}<b>{entry.name}</b>
              <p class="hint">{humanize(entry.role)} · {entry.status}</p>{/if}
          </div>
        </div>
      {:else}{#if !s.wide}
          <p class="hint">
            {s.fr ? 'Aucun rôle daté à ce chapitre.' : 'No role recorded at this chapter.'}
          </p>{/if}
      {/each}
    </div>
  </details>
  {#if members.length}
    <details class="bw-more" id="affiliations" open={!connections.length}>
      <summary
        ><Icon name="users" /><span>{s.fr ? 'Membres du groupe' : 'Group members'}</span><small
          >{members.length}</small
        ><Icon name="down" /></summary
      >
      <div class="bw-rels">
        {#each members as m (m.id)}{@render row(m, '', m.role)}{/each}
      </div>
    </details>
  {/if}
  {#if alliances.length}
    <details class="bw-more">
      <summary
        ><Icon name="link" /><span
          >{s.fr ? 'Alliances et conflits' : 'Alliances and conflicts'}</span
        ><small>{alliances.length}</small><Icon name="down" /></summary
      >
      {#each alliances as edge (edge.id)}
        {@const other = edge.from === p.factionId ? edge.to : edge.from}
        <div class="bw-event">
          <span class="bw-year">{edge.chapter}</span>
          <div>
            <b>{edge.label}</b>
            <p class="copy">{edge.evidence}</p>
            <a href={s.groupLink(other)}>{s.label(other)}<Icon name="arrow" /></a>
          </div>
        </div>
      {/each}
    </details>
  {/if}
  <div class="footlink">
    <a href={$link('/relationships' + s.suffix)}
      >{s.fr ? 'Carte des relations' : 'Relationship map'}<Icon name="upRight" /></a
    >
  </div>
</div>
