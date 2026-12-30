<script lang="ts">
  import { connections, shortName, type Layer, type Prince, type Royal } from './model'
  import Emblem from './Emblem.svelte'
  import Portrait from './Portrait.svelte'
  import Corridor from './Corridor.svelte'
  import './deck.css'

  let {
    princes,
    person,
    filtered,
    fr,
    select,
    layer = $bindable(),
    query = $bindable(),
  }: {
    princes: Prince[]
    person: Royal
    filtered: Prince[]
    fr: boolean
    select: (person: Prince) => void
    layer: Layer | null
    query: string
  } = $props()
  const prince = $derived('ties' in person ? person : null)
  const queen = $derived('queen' in person ? person.queen : person)
  const searching = $derived(!!query.trim())
  const active = $derived(searching ? null : prince ? layer : 'family')
  const peers = $derived(connections(person, princes, active === 'politics'))
  const lit = $derived(new Set((active ? [...peers, person] : filtered).map((p) => p.id)))
  const total = $derived(princes.filter((p) => lit.has(p.id)).length)
  const routes = $derived(
    prince?.ties.filter((tie) => peers.some((p) => p.id === tie.from || p.id === tie.to)) ?? [],
  )
  function toggle(key: Layer) {
    query = ''
    layer = active === key ? null : key
  }
</script>

<section class="chart" aria-label={fr ? 'Plan des appartements royaux' : 'Royal apartments plan'}>
  <div class="topline">
    <span class="place"><Emblem name="ship" size={60} />{fr ? 'Pont 1-A' : 'Deck 1-A'}</span>
    <div class="layers">
      <button
        type="button"
        class="family"
        aria-pressed={active === 'family'}
        disabled={!prince || !queen}
        onclick={() => toggle('family')}
      >
        <Emblem name="tree" size={22} />{fr ? 'Maison' : 'House'}
      </button>
      <button
        type="button"
        class="family"
        aria-pressed={active === 'politics'}
        disabled={!prince}
        onclick={() => toggle('politics')}
      >
        <Emblem name="seal" size={22} />{fr ? 'Politique' : 'Politics'}
      </button>
    </div>
  </div>
  <div class="floor">
    <div class="rule"><i></i>{fr ? 'Appartements royaux' : 'Royal apartments'}<i></i></div>
    <div class="boarding">
      <div class="rooms">
        {#each princes as member (member.id)}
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
            <Portrait person={member} />
            <strong>{shortName(member)}</strong><small>{member.room?.number}</small>
          </button>
        {/each}
      </div>
      {#if active && prince && peers.length}
        <Corridor {prince} {peers} politics={active === 'politics'} />
      {:else}
        <div class="passage" aria-hidden="true">{fr ? 'Couloir central' : 'Central corridor'}</div>
      {/if}
    </div>
  </div>
  <div class="map-note" role="status">
    <div>
      {#if searching && !total}{fr ? 'Aucun résultat' : 'No matches'}
      {:else if active === 'family' && queen}
        <span class="key" class:plain={!prince || !peers.length}
          >{fr ? 'Maison de' : 'House of'} {shortName(queen)}</span
        >
      {:else if active === 'politics'}
        {#each routes as tie (tie.id)}
          <span class="key" class:rival={tie.type === 'conflict'}
            >{tie.label} · Ch. {tie.chapter}</span
          >
        {:else}
          {fr ? 'Aucun autre prince lié' : 'No linked prince'}
        {/each}
      {:else}
        {fr ? 'Plan schématique' : 'Schematic plan'}
      {/if}
    </div>
    <span>{total} {total === 1 ? 'prince' : 'princes'}</span>
  </div>
</section>
