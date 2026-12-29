<script lang="ts">
  import { link, locale, t } from '$lib/i18n'
  import { readingCopy } from '$lib/reading/copy'
  import { words } from './copy'
  import {
    other,
    inks,
    type Archive,
    type Faction,
    type Person,
    type Select,
    type Tie,
  } from './model'
  import Crest from './Crest.svelte'
  import Icon from './Icon.svelte'
  import Command from './Command.svelte'
  import Panorama from './Panorama.svelte'

  let {
    data,
    active,
    person,
    ties,
    selected,
    select,
    chooseTie,
    close,
    tree,
    filtered,
    investigate,
    clearFilter,
  }: {
    data: Archive
    active: Faction
    person?: Person
    ties: Tie[]
    selected: string
    select: Select
    chooseTie: (tie?: Tie) => void
    close: () => void
    tree: boolean
    filtered: boolean
    investigate: (id: string) => void
    clearFilter: () => void
  } = $props()
  const w = $derived(words[$locale])
  const labels = $derived({ ...$t.factions.relationTypes, recruitment: w.recruitment })
  const leader = $derived(active.members.find((m) => m.id === active.leader))
  const chapterQuery = $derived(data.chapter < data.latest ? '?chapter=' + data.chapter : '')
  const personal = $derived(
    data.contacts.flatMap((contact) => {
      if (!person || (person.id !== contact.from && person.id !== contact.to)) return []
      const forward = person.id === contact.from
      const id = forward ? contact.to : contact.from
      const faction = data.factions.find((f) => f.members.some((m) => m.id === id))
      const target = faction?.members.find((m) => m.id === id)
      return faction && target
        ? [
            {
              faction,
              target,
              note: contact.note,
              role: forward ? contact.forward : contact.reverse,
            },
          ]
        : []
    }),
  )
  let tab = $derived<'members' | 'links'>(tree ? 'members' : 'links')
  let panel: HTMLElement
  $effect(() => {
    if (selected) {
      tab = 'links'
      panel
        .querySelector('[aria-expanded="true"]')
        ?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
  })
  function show(next: 'members' | 'links') {
    if (selected) chooseTie()
    tab = next
  }
</script>

<aside class="inspector" aria-label={w.dossier} bind:this={panel}>
  <div class="cover">
    <Panorama id={active.id} />
    <button class="tool dismiss" onclick={close} aria-label={w.hideInfo}
      ><Icon name="close" size={19} /></button
    >
    <div class="seal"><Crest faction={active} {person} size={68} /></div>
  </div>

  <div class="body">
    {#if person}
      <button class="back" onclick={() => select(active.id)}
        ><Icon name="left" size={15} />{active.name}</button
      >
      <h2>{person.name}</h2>
      <p>{person.role}</p>
      {#if person.chapter}
        <p>{w.first} · {$t.common.chapterShort(person.chapter)}</p>
      {/if}
      <a class="open-profile" href={$link('/characters/' + person.id + chapterQuery)}
        >{w.profile}<Icon name="upRight" size={16} /></a
      >
      <Command {data} {active} {person} {select} {investigate} />
      {#if personal.length}
        <h3>{w.links}</h3>
        {#each personal as { faction, target, role, note } (target.id)}
          <button class="entry" onclick={() => select(faction.id, target.id)}>
            <Crest {faction} person={target} />
            <span
              ><strong>{target.name}</strong><small>{role} · {faction.name}</small><small
                >{note}</small
              ></span
            >
            <Icon name="right" size={16} />
          </button>
        {/each}
      {/if}
    {:else}
      <h2>{active.name}</h2>
      {#if active.rank}<div class="ordinal">{w.court} · {w.rank} {active.rank}</div>{/if}
      <p>{active.description}</p>
      <button class="explore" onclick={() => investigate('f:' + active.id)}
        ><Icon name="route" size={16} />{$locale === 'fr'
          ? 'Explorer les liens'
          : 'Explore connections'}</button
      >
      {#if leader && !active.rank}
        <button class="entry leader" onclick={() => select(active.id, leader.id)}>
          <Crest faction={active} person={leader} size={42} />
          <span><small>{leader.role}</small><strong>{leader.name}</strong></span>
          <Icon name="right" size={16} />
        </button>
      {/if}
      <div class="switch">
        <button aria-pressed={tab === 'links'} onclick={() => show('links')}
          >{w.links}<span>{ties.length}</span></button
        >
        <button aria-pressed={tab === 'members'} onclick={() => show('members')}
          >{w.members}<span>{active.members.length}</span></button
        >
      </div>
      {#if tab === 'links'}
        {#each ties as tie (tie.id)}
          {@const counterpart = data.factions.find((f) => f.id === other(tie, active.id))}
          {@const expanded = selected === tie.id}
          {#if counterpart}
            <section class="tie" style:--ink={inks[tie.type]}>
              <button
                class="entry"
                aria-expanded={expanded}
                onclick={() => chooseTie(expanded ? undefined : tie)}
              >
                <Crest faction={counterpart} size={36} />
                <span>
                  <strong>{counterpart.name}</strong>
                  <small><b>{labels[tie.type]}</b> · {$t.common.chapterShort(tie.chapter)}</small>
                </span>
                <Icon name={expanded ? 'down' : 'right'} size={16} />
              </button>
              {#if expanded}
                <div class="history">
                  {#each tie.history as event (event.id)}
                    <article>
                      <a href={$link('/chapters/' + event.chapter + chapterQuery)}
                        >{$t.common.chapterShort(event.chapter)}<Icon name="upRight" size={13} /></a
                      >
                      <strong>{event.label}</strong>
                      <p>{event.evidence}</p>
                    </article>
                  {/each}
                  <button class="explore" onclick={() => select(counterpart.id)}
                    >{w.focus} · {counterpart.name}<Icon name="right" size={14} /></button
                  >
                </div>
              {/if}
            </section>
          {/if}
        {:else}
          <p class="absent">{filtered ? w.filtered : w.empty}</p>
          {#if filtered}<button class="explore" onclick={clearFilter}
              >{$t.common.resetFilters}</button
            >{/if}
        {/each}
        {#if data.chapter >= 407 && ['mafia-heilly', 'kakin-royal-army'].includes(active.id)}
          <a class="recap" href={$link('/recap?chapter=' + data.chapter + '#relations')}
            >{readingCopy[$locale].relationPilot}<Icon name="upRight" size={16} /></a
          >
        {/if}
      {:else}
        {#each active.members as member (member.id)}
          <button class="entry" onclick={() => select(active.id, member.id)}>
            <Crest faction={active} person={member} size={36} />
            <span><strong>{member.name}</strong><small>{member.role}</small></span>
            <Icon name="right" size={16} />
          </button>
        {:else}<p class="absent">{w.noPeople}</p>{/each}
      {/if}
    {/if}
  </div>
</aside>

<style>
  .inspector {
    min-height: 0;
    overflow: auto;
    background: white;
    border-left: 1px solid var(--rule);
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }
  .cover {
    position: relative;
  }
  .cover .dismiss {
    position: absolute;
    top: 12px;
    right: 13px;
    background: #171822a6;
    color: white;
    border-radius: 50%;
    width: 30px;
    height: 30px;
    backdrop-filter: blur(8px);
  }
  .cover .dismiss:hover {
    background: #11151d;
  }
  .seal {
    position: absolute;
    bottom: -29px;
    left: 18px;
    border: 4px solid white;
    display: flex;
    border-radius: 50%;
    background: white;
  }
  .body {
    padding: 42px 22px 24px;
  }
  h2,
  h3 {
    font: 680 23px/1.18 system-ui;
    letter-spacing: -0.7px;
    margin: 0 0 10px;
  }
  h3 {
    font-size: 16px;
    margin-top: 24px;
    letter-spacing: -0.2px;
  }
  .body .ordinal {
    color: var(--dim);
    margin: -4px 0 9px;
    font-size: 13px;
  }
  p {
    font-size: 14px;
    margin: 0;
    color: #505761;
    line-height: 1.5;
  }
  .entry {
    display: flex;
    align-items: center;
    text-align: left;
    gap: 12px;
    width: 100%;
    padding: 13px 0;
  }
  .entry :global(svg:last-child:not(.crest svg)) {
    margin-left: auto;
    flex: none;
    color: #808893;
  }
  .entry > span {
    min-width: 0;
    flex: 1;
  }
  .entry:hover strong {
    color: var(--blue);
  }
  strong {
    display: block;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.35;
  }
  small {
    display: block;
    color: var(--dim);
    font-size: 12.5px;
    line-height: 1.45;
    margin: 2px 0;
  }
  .leader {
    margin-top: 7px;
  }
  .switch {
    display: flex;
    gap: 22px;
    border-bottom: 1px solid var(--rule);
    margin: 14px 0 0;
  }
  .switch button {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    font-weight: 550;
    color: var(--dim);
    height: 44px;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
  }
  .switch span {
    font-size: 12px;
    font-weight: 450;
  }
  .switch button[aria-pressed='true'] {
    border-color: var(--blue);
    color: var(--blue);
  }
  .tie,
  .body > .entry:not(.leader) {
    border-bottom: 1px solid #e8eaed;
  }
  b {
    color: var(--ink);
    font-weight: 500;
    display: inline-block;
  }
  b::first-letter {
    text-transform: uppercase;
  }
  .history {
    padding: 0 0 14px;
  }
  .history article {
    padding: 0 0 0 13px;
    border-left: 2px solid #d6dae0;
    margin: 0 0 16px;
  }
  .history strong {
    margin: 3px 0;
  }
  .history p {
    font-size: 13px;
  }
  a,
  .explore,
  .back {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: var(--blue);
    font-size: 13px;
    font-weight: 550;
    line-height: 1.5;
  }
  .back {
    margin-bottom: 8px;
  }
  a:hover,
  .explore:hover,
  .back:hover {
    text-decoration: underline;
  }
  .open-profile,
  .recap,
  .absent {
    margin-top: 18px;
  }
  .recap :global(svg) {
    flex: none;
  }
  @media (max-width: 780px) {
    .inspector {
      position: absolute;
      inset: auto 0 0;
      max-height: 72%;
      z-index: 6;
      box-shadow: 0 -4px 25px #18253922;
      border: 0;
      border-radius: 16px 16px 0 0;
    }
    .cover {
      height: 64px;
    }
    .cover :global(.banner) {
      height: 64px;
    }
    .body {
      padding-top: 38px;
    }
    .cover .dismiss {
      width: 36px;
      height: 36px;
    }
  }
</style>
