<script lang="ts">
  import { t, link } from '$lib/i18n'
  import { connectionsFor, groupId, nenName, type Profile } from './directory'
  import { useDirectory } from './directoryState.svelte'
  import Icon from './Icon.svelte'
  import Portrait from './Portrait.svelte'
  import Lineage from './Lineage.svelte'
  let {
    p,
    location,
    select,
    openMap,
    ship,
  }: {
    p: Profile['character']
    location: string
    select: (i: number) => void
    openMap: () => void
    ship: string
  } = $props()
  const s = useDirectory()
  const nearby = $derived(connectionsFor(p.id, s.data))
  const peers = $derived(
    s.people.filter((x) => x.id !== p.id && p.factionId && x.factionId === p.factionId),
  )
  const contacts = $derived(
    nearby.length
      ? nearby.slice(0, 4)
      : peers.slice(0, 4).map((person) => ({ person, role: person.role ?? '' })),
  )
  const shortLocation = $derived(
    location
      .replace(/^Black Whale 1 [-–] /, '')
      .replace(/Tier 1 - Room (10\d\d) → Room \1/, 'Tier 1 · Room $1')
      .replace(/Niveau 1 - Salle (10\d\d) → Chambre \1/, 'Niveau 1 · Chambre $1')
      .replaceAll(' - ', ' · '),
  )
</script>

{#snippet fact(icon: string, key: string)}
  <dt><span><Icon name={icon} /></span><span>{key}</span></dt>
{/snippet}
<div id="overview">
  {#if p.description && p.description.length > 250}
    <p class="bw-lead">{p.description.slice(0, 225).replace(/\s+\S*$/, '')}…</p>
    <details class="bw-more">
      <summary
        ><Icon name="file" /><span>{s.fr ? 'Résumé complet' : 'Full summary'}</span><Icon
          name="down"
        /></summary
      >
      <div class="bw-inside"><p class="copy">{p.description}</p></div>
    </details>
  {:else if p.description}<p class="bw-lead">{p.description}</p>
  {:else if !s.wide}
    <div class="note">
      <Icon name="shield" />{s.fr
        ? 'La limite de lecture masque les informations non datées.'
        : 'The reading limit hides undated information.'}
      <button class="bw-textbtn" type="button" onclick={() => s.openLimit()}
        >{s.fr ? 'Modifier la limite' : 'Change limit'}</button
      >
    </div>
  {/if}
  <dl class="bw-facts">
    {#if s.wide}
      <div class="bw-fact">
        {@render fact('users', 'Affiliation')}
        <dd><a href={s.groupLink(groupId(p))}>{s.label(groupId(p))}</a></dd>
      </div>
    {/if}
    <div class="bw-fact">
      {@render fact('pin', s.fr ? 'Position' : 'Location')}
      <dd><button type="button" onclick={openMap}>{shortLocation}</button></dd>
    </div>
    {#if s.wide}<div class="bw-fact">
        {@render fact('nen', s.fr ? 'Type de Nen' : 'Nen type')}
        <dd>{nenName(p.nen?.type, s.lang)}</dd>
      </div>{/if}
    <div class="bw-fact">
      {@render fact('book', s.fr ? '1ʳᵉ mention' : 'First record')}
      <dd>
        {p.firstVisibleChapter ? $t.discovery.chapter(p.firstVisibleChapter) : $t.common.unknown}
      </dd>
    </div>
    <div class="bw-fact">
      {@render fact('info', s.fr ? 'Statut' : 'Status')}
      <dd>{p.shipLocation?.status || $t.characterDetail.unconfirmed}</dd>
    </div>
  </dl>
  {#if p.identity}
    <div id="identity" class="note">
      <Icon name="users" /><b>{p.identity.status}</b>
      <p class="copy">{p.identity.description}</p>
      <a href={s.href(p.identity.counterpartId, false)}
        >{p.identity.counterpartLabel}<Icon name="right" /></a
      >
    </div>
  {/if}
  <Lineage />
  {#if contacts.length}
    <div class="bw-subhead">
      <h3>
        {nearby.length
          ? s.fr
            ? 'Entourage'
            : 'Connections'
          : s.fr
            ? 'Même affiliation'
            : 'Same affiliation'}
      </h3>
      <button class="bw-textbtn" type="button" onclick={() => select(1)}
        >{s.fr ? 'Tout voir' : 'View all'}<Icon name="arrow" /></button
      >
    </div>
    <div class="bw-peopleline" style:--howmany={Math.max(3, contacts.length)}>
      {#each contacts as { person, role } (person.id)}
        <a class="bw-quick" href={s.href(person.id, false)} aria-label={person.canonicalName}>
          <Portrait id={person.id} name={person.canonicalName} /><b
            >{person.canonicalName.split(' ')[0]}</b
          ><small>{role}</small>
        </a>
      {/each}
    </div>
  {/if}
  {#if p.biography.length || p.abilitiesAndPowers}
    <details class="bw-more" id="biography">
      <summary
        ><Icon name="file" /><span>{$t.characterDetail.sections.biography}</span><Icon
          name="down"
        /></summary
      >
      <div class="bw-inside">
        {#each p.biography as paragraph, idx (idx)}<p class="copy">{paragraph}</p>{/each}
        {#if p.abilitiesAndPowers}<b>{$t.characterDetail.abilitiesAndPowers}</b>
          <p class="copy">{p.abilitiesAndPowers}</p>{/if}
      </div>
    </details>
  {/if}
  {#if p.equipment.length}
    <details class="bw-more" id="equipment">
      <summary
        ><Icon name="box" /><span>{s.fr ? 'Équipement' : 'Equipment'}</span><small
          >{p.equipment.length}</small
        ><Icon name="down" /></summary
      >
      <div class="bw-inside">
        {#each p.equipment as item, idx (idx)}<b>{item.name}</b>
          <p class="copy">{item.description}</p>{/each}
      </div>
    </details>
  {/if}
  {#if !s.wide}<button type="button" class="bw-textbtn" onclick={() => select(3)}
      ><Icon name="route" />{s.fr ? 'Consulter le parcours' : 'Explore journey'}</button
    >{/if}
  <noscript><a href={$link(ship)}>{$t.characterDetail.locateOnShip}</a></noscript>
</div>
