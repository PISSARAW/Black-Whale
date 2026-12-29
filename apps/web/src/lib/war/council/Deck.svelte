<script lang="ts">
  import { tick } from 'svelte'
  import { passengerPhoto } from '$lib/photos'
  import { connections, shortName, type Prince, type Royal } from './model'
  import Emblem from './Emblem.svelte'
  import Apartment from './Apartment.svelte'
  import Dossier from './Dossier.svelte'
  import Corridor from './Corridor.svelte'
  import './deck.css'

  let {
    princes,
    filtered,
    query = $bindable(),
    chapter,
    fr,
    suffix,
  }: {
    princes: Prince[]
    filtered: Prince[]
    query: string
    chapter: number
    fr: boolean
    suffix: string
  } = $props()
  let trail = $state<Royal[]>([])
  let layer = $state<'family' | 'politics' | null>(null)
  let sheet = $state<'inline' | 'peek' | 'open'>('inline')
  let ledger: HTMLElement
  let origin: HTMLElement | null = null
  const person = $derived(trail.at(-1) ?? princes[0])
  const prince = $derived('ties' in person ? person : null)
  const previous = $derived(trail.at(-2))
  const searching = $derived(!!query.trim())
  const active = $derived(searching ? null : prince ? layer : 'family')
  const peers = $derived(connections(person, princes, active === 'politics'))
  const lit = $derived(new Set((active ? [...peers, person] : filtered).map((p) => p.id)))
  const total = $derived(princes.filter((p) => lit.has(p.id)).length)
  function toggle(key: 'family' | 'politics') {
    query = ''
    layer = active === key ? null : key
  }
  async function resetScroll(focus: boolean) {
    await tick()
    ledger.scrollTop = 0
    if (focus) ledger.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }
  function select(member: Prince) {
    origin = document.activeElement as HTMLElement
    query = ''
    trail = [member]
    sheet = 'peek'
    void resetScroll(false)
  }
  export async function selectMatch() {
    if (!filtered[0]) return
    select(filtered[0])
    await tick()
    const expand = ledger.querySelector<HTMLButtonElement>('.expand')
    if (expand?.offsetWidth) expand.focus({ preventScroll: true })
    else ledger.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }
  function visit(member: Royal) {
    trail = [...(trail.length ? trail : [person]), member]
    sheet = 'open'
    void resetScroll(true)
  }
  function back() {
    trail = trail.slice(0, -1)
    void resetScroll(true)
  }
  function dismiss() {
    sheet = 'inline'
    origin?.focus({ preventScroll: true })
  }
  function escape(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.target instanceof HTMLInputElement) return
    if (sheet !== 'inline') dismiss()
    else layer = null
  }
</script>

<svelte:window onkeydown={escape} />
<div class="desk">
  <section class="chart" aria-label={fr ? 'Plan des appartements royaux' : 'Royal apartments plan'}>
    <div class="topline">
      <span class="place"
        ><Emblem name="ship" size={66} /><span
          >Black Whale 01<small>{fr ? 'Pont 1-A' : 'Deck 1-A'}</small></span
        ></span
      >
      <div class="layers">
        <button
          type="button"
          class="family"
          aria-pressed={active === 'family'}
          disabled={!prince}
          onclick={() => toggle('family')}
        >
          <Emblem name="tree" size={20} />{fr ? 'Même maison' : 'Household'}
        </button>
        <button
          type="button"
          class="family"
          aria-pressed={active === 'politics'}
          disabled={!prince}
          onclick={() => toggle('politics')}
        >
          <Emblem name="seal" size={21} />{fr ? 'Liens' : 'Ties'}
        </button>
      </div>
    </div>
    <div class="floor">
      <div class="rule">
        <span></span>{fr ? 'Appartements royaux' : 'Royal apartments'}<span></span>
      </div>
      <div class="boarding">
        <div class="rooms">
          {#each princes as member (member.id)}
            {@const photo = passengerPhoto(member.id)}
            <button
              type="button"
              class="cabin"
              class:down={!lit.has(member.id)}
              aria-pressed={member.id === person.id}
              aria-label={shortName(member) +
                (fr ? ', appartement ' : ', apartment ') +
                member.room?.number}
              aria-controls="royal-ledger"
              onclick={() => select(member)}
            >
              <Apartment />
              {#if photo}<img src={photo} alt="" width="90" height="90" />{/if}
              <strong>{shortName(member)}</strong><span class="id">{member.room?.number}</span>
            </button>
          {/each}
        </div>
        {#if active && prince && peers.length}
          <Corridor {prince} {peers} politics={active === 'politics'} />
        {:else}
          <div class="passage" aria-hidden="true">
            <i></i><span>{fr ? 'Couloir central' : 'Central corridor'}</span><i></i>
          </div>
        {/if}
      </div>
    </div>
    <div class="map-note">
      <span class="live" role="status">
        {#if searching && !total}{fr ? 'Aucun résultat' : 'No matches'}
        {:else if active === 'politics' && !peers.length}{fr
            ? 'Aucun autre prince lié'
            : 'No linked prince'}
        {:else}{total} {total === 1 ? 'prince' : 'princes'}{/if}
      </span>
      <span>{fr ? 'Plan schématique' : 'Schematic plan'} · Ch. {chapter}</span>
    </div>
  </section>
  <aside
    class="ledger"
    class:docked={!searching && sheet !== 'inline'}
    class:peek={!searching && sheet === 'peek'}
    bind:this={ledger}
    id="royal-ledger"
    aria-label={fr ? 'Fiche du Conseil' : 'Council profile'}
  >
    <div class="profile-bar" class:history={previous}>
      {#if previous}<button type="button" class="back" onclick={back}
          ><Emblem name="back" />{shortName(previous)}</button
        >{/if}
      <button
        type="button"
        class="expand"
        aria-expanded={sheet === 'open'}
        onclick={() => {
          sheet = sheet === 'open' ? 'peek' : 'open'
          void resetScroll(false)
        }}
      >
        {sheet === 'open' ? (fr ? 'Réduire' : 'Collapse') : fr ? 'Voir la fiche' : 'View profile'}
        <Emblem name="down" size={17} />
      </button>
      <button type="button" class="dismiss" aria-label={fr ? 'Fermer' : 'Close'} onclick={dismiss}
        ><Emblem name="close" size={22} /></button
      >
    </div>
    <Dossier {person} {princes} {visit} {suffix} {fr} />
  </aside>
</div>
