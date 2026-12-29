<script lang="ts">
  import { tick } from 'svelte'
  import { link } from '$lib/i18n'
  import { passengerPhoto } from '$lib/photos'
  import { rankTitle, shortName, statusText, type Prince, type Royal } from './model'
  import Emblem from './Emblem.svelte'
  import './profile.css'

  let { princes, fr, suffix }: { princes: Prince[]; fr: boolean; suffix: string } = $props()
  let modal: HTMLDialogElement
  let trail = $state<Royal[]>([])
  const person = $derived(trail.at(-1))
  const previous = $derived(trail.at(-2))
  const prince = $derived(person && 'ties' in person ? person : null)
  const queen = $derived(person && 'ties' in person ? person.queen : person)
  const family = $derived(princes.filter((p) => p.queen?.id === queen?.id && p.id !== person?.id))

  export function open(member: Royal) {
    trail = [member]
    void show()
  }
  async function show() {
    await tick()
    if (!modal.open) modal.showModal()
    modal.scrollTop = 0
    modal.querySelector('h2')?.focus({ preventScroll: true })
  }
  function visit(member: Royal) {
    trail = [...trail, member]
    void show()
  }
  function back() {
    trail = trail.slice(0, -1)
    void show()
  }
  function outside(e: MouseEvent) {
    if (e.target === modal) modal.close()
  }
</script>

{#snippet source(n: number)}
  <a class="source" href={$link('/chapters/' + n)}>Ch. {n}</a>
{/snippet}
{#snippet relative(member: Royal, role: string)}
  {@const photo = passengerPhoto(member.id)}
  <button type="button" class="relative" onclick={() => visit(member)}>
    {#if photo}<img src={photo} alt="" width="44" height="44" />{/if}
    <span><strong>{shortName(member)}</strong><small>{role}</small></span>
    <Emblem name="next" size={16} />
  </button>
{/snippet}

<dialog
  class="royal-profile"
  bind:this={modal}
  aria-labelledby="royal-heading"
  onclick={outside}
  onclose={() => (trail = [])}
>
  {#if person}
    {@const image = passengerPhoto(person.id)}
    <div class="profile-inner">
      <div class="profile-bar">
        {#if previous}
          <button type="button" onclick={back}
            ><Emblem name="back" size={20} />{shortName(previous)}</button
          >
        {:else}
          <span><Emblem name="crown" size={21} />{fr ? 'Conseil royal' : 'Royal council'}</span>
        {/if}
        <button type="button" aria-label={fr ? 'Fermer' : 'Close'} onclick={() => modal.close()}
          ><Emblem name="close" size={24} /></button
        >
      </div>
      <div class="profile-body">
        <div class="profile-intro">
          {#if image}<img class="main-portrait" src={image} alt="" width="300" height="360" />{/if}
          <div>
            <span class="rank">{rankTitle(person, fr)}</span>
            <h2 tabindex="-1" id="royal-heading">{shortName(person)} <span>Hui Guo Rou</span></h2>
            <a class="full-profile" href={$link('/characters/' + person.id + suffix)}>
              {fr ? 'Fiche complète' : 'Full profile'}
              <Emblem name="outside" size={17} />
            </a>
          </div>
        </div>
        {#if prince}
          {#if prince.note}
            <p class="profile-note">{prince.note.text} {@render source(prince.note.chapter)}</p>
          {/if}
          <dl>
            <div>
              <dt>{fr ? 'Première apparition' : 'First appearance'}</dt>
              <dd>{@render source(prince.first)}</dd>
            </div>
            {#if prince.beast}<div>
                <dt>{fr ? 'Bête gardienne' : 'Guardian beast'}</dt>
                <dd>{@render source(prince.beast)}</dd>
              </div>{/if}
            {#if prince.status}<div>
                <dt>{statusText(prince.status.state, fr)}</dt>
                <dd>{@render source(prince.status.chapter)}</dd>
              </div>{/if}
          </dl>
        {/if}
        {#if queen}
          <section>
            <h3>{fr ? 'Maison de la reine' : 'Household of Queen'} {shortName(queen)}</h3>
            <div class="family-links">
              {#if prince}{@render relative(queen, rankTitle(queen, fr))}{/if}
              {#each family as child (child.id)}
                {@render relative(child, rankTitle(child, fr))}
              {/each}
            </div>
          </section>
        {/if}
        {#if prince?.ties.length}
          <section>
            <h3>{fr ? 'Liens politiques' : 'Political ties'}</h3>
            {#each prince.ties as tie (tie.id)}
              {@const peer = princes.find(
                (p) => p.id === (tie.from === prince.id ? tie.to : tie.from),
              )}
              <div class="political-detail">
                {#if peer}
                  {@render relative(peer, tie.label)}
                {:else}
                  <strong>{tie.other}</strong> · {tie.label}
                {/if}
                <p>{tie.evidence} {@render source(tie.chapter)}</p>
              </div>
            {/each}
          </section>
        {/if}
      </div>
    </div>
  {/if}
</dialog>
