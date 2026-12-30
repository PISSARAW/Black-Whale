<script lang="ts">
  import { link } from '$lib/i18n'
  import { snapshot, typeNames } from '$lib/war/network/model'
  import { peopleChanges } from './reading'
  import type { Reel } from './reel.svelte'
  import Portrait from '../theories/workspace/Portrait.svelte'
  let { book }: { book: Reel } = $props()
  const d = $derived(book.data),
    fr = $derived(book.fr)
  const recent = $derived(book.panel === 'recent')
  let first = $state<number>(),
    last = $state<number>()
  const end = $derived(last ?? d.chapter)
  const from = $derived(recent ? Math.min(first ?? book.baseline, end - 1) : 339)
  const bounded = $derived(d.scenes.filter((s) => s.issue <= end && s.issue > from))
  const ids = $derived(new Set(bounded.map((s) => s.id)))
  const known = $derived(d.scenes.filter((s) => s.issue <= end))
  const changes = $derived(bounded.filter((s) => s.change).reverse())
  const arrivals = $derived(
    peopleChanges(d, from)
      .filter((s) => s.shot.issue <= end)
      .reverse(),
  )
  const events = $derived(new Map(known.map((s) => [s.id, s])))
  const ties = $derived(recent ? d.ties.filter((e) => ids.has(e.event)) : snapshot(d.ties, end))
  const secrets = $derived(d.facts.filter((e) => e.secret && ids.has(e.eventId)))
  const aftermath = $derived(d.edges.filter((e) => e.reason && ids.has(e.to)))
  const cases = $derived(d.cases.filter((c) => c.events.some((id) => ids.has(id))))
  const tabs = $derived(
    fr
      ? [
          'Événements',
          'Personnages',
          'Alliances et tensions',
          'Révélations',
          'Conséquences',
          'Mystères',
        ]
      : [
          'Events',
          'Characters',
          'Alliances and conflicts',
          'Revelations',
          'Consequences',
          'Mysteries',
        ],
  )
  let tab = $state(0)
  const rows = $derived([
    bounded.length,
    arrivals.length + changes.length,
    ties.length,
    secrets.length,
    aftermath.length,
    cases.length,
  ])
  function go(id: string) {
    const item = events.get(id)
    if (!item) return
    if (recent && end === d.chapter) book.choose('', from)
    book.jump(item)
  }
</script>

{#if recent}
  <form
    class="compare"
    action={$link('/recap')}
    method="get"
    onsubmit={(e) => {
      if (end === d.chapter) {
        e.preventDefault()
        book.choose('', from)
      }
    }}
  >
    <input type="hidden" name="story" value="all" />
    <label
      >{fr ? 'Après le chapitre' : 'After chapter'}
      <select name="since" value={from} onchange={(e) => (first = Number(e.currentTarget.value))}>
        <option value="339">{fr ? 'Avant le 340' : 'Before 340'}</option>
        {#each d.options.filter((n) => n < end) as n (n)}<option value={n}>{n}</option>{/each}
      </select>
    </label>
    <label
      >{fr ? 'Jusqu’au chapitre' : 'Through chapter'}
      <select name="chapter" value={end} onchange={(e) => (last = Number(e.currentTarget.value))}>
        {#each d.options as n (n)}<option value={n}>{n}</option>{/each}
      </select>
    </label>
    <button class="confirm">{fr ? 'Comparer' : 'Compare'}</button>
  </form>
{:else}<p class="asof">{fr ? 'Situation au chapitre' : 'As of chapter'} {d.chapter}</p>{/if}
{#if end <= d.chapter}
  <nav class="tabs">
    {#each tabs as title, i (title)}
      <button onclick={() => (tab = i)} aria-pressed={tab === i}>{title}</button>
    {/each}
  </nav>
  <div class="report">
    {#if !rows[tab]}<p>
        {fr
          ? 'Aucun changement documenté sur cette période.'
          : 'No documented changes in this period.'}
      </p>
    {:else if tab === 0}
      {#each bounded.slice().reverse() as shot (shot.id)}
        <button onclick={() => go(shot.id)}
          ><small>Ch. {shot.issue}</small><strong>{shot.name}</strong><span>{shot.text}</span
          ></button
        >
      {/each}
    {:else if tab === 1}
      {#if changes.length}
        <h3>{fr ? 'Disparitions et décès' : 'Disappearances and deaths'}</h3>
        {#each changes as shot (shot.id)}
          <button onclick={() => go(shot.id)}
            ><small>Ch. {shot.issue}</small><strong>{shot.name}</strong><span>{shot.text}</span
            ></button
          >
        {/each}
      {/if}
      {#if arrivals.length}<h3>
          {fr ? 'Premières apparitions dans ces archives' : 'First appearances in these records'}
        </h3>{/if}
      {#each arrivals as a (a.actor.id)}
        <button class="arrival" onclick={() => go(a.shot.id)}
          ><Portrait actor={a.actor.id} /><strong>{a.actor.name}</strong><small
            >Ch. {a.shot.issue}</small
          ></button
        >
      {/each}
    {:else if tab === 2}
      {#each ties as t (t.id)}
        <button onclick={() => go(t.event)}
          ><small
            >Ch. {events.get(t.event)?.issue} · {t.ended
              ? fr
                ? 'Rupture'
                : 'Ended'
              : typeNames[t.type][fr ? 1 : 0]}</small
          ><strong>{t.from} → {t.to}</strong><span>{t.evidence}</span></button
        >
      {/each}
    {:else if tab === 3}
      {#each secrets as fact (fact.id)}
        <button onclick={() => go(fact.eventId)}
          ><small>Ch. {fact.revealed} · {fact.actor?.name ?? (fr ? 'Lecteur' : 'Reader')}</small
          ><strong>{fact.fact}</strong></button
        >
      {/each}
    {:else if tab === 4}
      {#each aftermath as edge (edge.from + edge.to)}
        <button onclick={() => go(edge.to)}
          ><small>Ch. {events.get(edge.from)?.issue} → {events.get(edge.to)?.issue}</small><strong
            >{events.get(edge.from)?.name}</strong
          ><span>{edge.reason}</span></button
        >
      {/each}
    {:else}
      {#each cases as file (file.key)}
        <a href={$link('/war/mysteries?chapter=' + end + '&case=' + file.key)}
          ><strong>{file.question} ↗</strong><span
            >{fr ? 'Hypothèse' : 'Hypothesis'} · {file.hypothesis}</span
          ></a
        >
      {/each}
    {/if}
  </div>
{:else}<p>
    {fr
      ? 'Confirmez votre nouveau chapitre pour ouvrir le récapitulatif.'
      : 'Confirm the new chapter to open this recap.'}
  </p>{/if}
