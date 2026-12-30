<script lang="ts">
  import { link } from '$lib/i18n'
  import { passengerPhoto } from '$lib/photos'
  import { connections, rankTitle, shortName, statusText, type Royal, type Prince } from './model'
  import Emblem from './Emblem.svelte'
  import './dossier.css'

  let {
    person,
    princes,
    visit,
    open,
    toggleSheet,
    suffix,
    fr,
  }: {
    person: Royal
    princes: Prince[]
    open: boolean
    toggleSheet: () => void
    visit: (member: Royal) => void
    suffix: string
    fr: boolean
  } = $props()
  const prince = $derived('ties' in person ? person : null)
  const queen = $derived('queen' in person ? person.queen : person)
  const family = $derived(connections(person, princes, false))
  const image = $derived(passengerPhoto(person.id))
</script>

{#snippet source(n: number)}
  <a class="source" href={$link('/chapters/' + n)}>Ch. {n}</a>
{/snippet}
{#snippet sibling(member: Royal)}
  <button type="button" onclick={() => visit(member)}
    >{shortName(member)}<Emblem name="arrow" size={15} /></button
  >
{/snippet}
<div class="dossier">
  <div class="hero">
    {#if image}<div class="face" class:camilla={person.id === 'prince-camilla'}>
        <img src={image} alt="" width="300" height="360" />
      </div>{/if}
    <div class="identity" aria-live="polite">
      <small class="ordinal">{rankTitle(person, fr)}</small>
      <h2 tabindex="-1" id="royal-heading">{shortName(person)}</h2>
      {#if prince?.room}
        <span class="summary"
          >{fr ? 'Chambre' : 'Room'}
          {prince.room.number}{#if queen}
            {' · ' + shortName(queen)}{/if}</span
        >
        <a class="number" href={$link(prince.room.href)}>
          {fr ? 'Appartement' : 'Apartment'}
          {prince.room.number} <span>Ship <Emblem name="outside" size={15} /></span>
        </a>
      {/if}
      <a class="full-profile" href={$link('/characters/' + person.id + suffix)}
        >{fr ? 'Fiche complète' : 'Full profile'} <Emblem name="outside" size={15} /></a
      >
    </div>
    <button
      type="button"
      class="expand"
      aria-expanded={open}
      aria-label={open
        ? fr
          ? 'Réduire la fiche'
          : 'Collapse profile'
        : fr
          ? 'Voir la fiche'
          : 'View profile'}
      onclick={toggleSheet}
    >
      <Emblem name="down" size={23} />
    </button>
  </div>
  {#if queen}
    <section class="entry family-links">
      <h3>{fr ? 'Maison officielle' : 'Official household'}</h3>
      {#if prince}
        {@const portrait = passengerPhoto(queen.id)}
        <button type="button" class="queen-line" onclick={() => visit(queen)}>
          {#if portrait}<img src={portrait} alt="" width="44" height="44" />{/if}
          <span><strong>{shortName(queen)}</strong><small>{rankTitle(queen, fr)}</small></span>
        </button>
      {/if}
      <div class="siblings">
        {#each family as child (child.id)}{@render sibling(child)}{/each}
      </div>
    </section>
  {/if}
  {#if prince}
    {#each prince.ties as tie (tie.id)}
      {@const other = princes.find((p) => p.id === (tie.from === prince.id ? tie.to : tie.from))}
      <section class="record political-detail">
        <h3>{tie.label}</h3>
        <p>{tie.evidence} {@render source(tie.chapter)}</p>
        {#if other && !family.some((member) => member.id === other.id)}
          {@render sibling(other)}
        {:else if !other}
          <strong>{tie.other}</strong>
        {/if}
      </section>
    {/each}
    <section class="record">
      <h3>{fr ? 'Dans le récit' : 'In the story'}</h3>
      {#if prince.note}<p>{prince.note.text} {@render source(prince.note.chapter)}</p>{/if}
      <dl>
        {#if prince.status}<div>
            <dt>{statusText(prince.status.state, fr)}</dt>
            <dd>{@render source(prince.status.chapter)}</dd>
          </div>{/if}
        <div>
          <dt>{fr ? 'Première apparition' : 'First appearance'}</dt>
          <dd>{@render source(prince.first)}</dd>
        </div>
        {#if prince.beast}<div>
            <dt>{fr ? 'Bête gardienne' : 'Guardian beast'}</dt>
            <dd>{@render source(prince.beast)}</dd>
          </div>{/if}
      </dl>
    </section>
  {/if}
</div>
