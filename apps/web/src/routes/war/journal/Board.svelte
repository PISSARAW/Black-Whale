<script lang="ts">
  import type { Snippet } from 'svelte'
  import { link } from '$lib/i18n'
  import type { XY } from '$lib/earth/types'
  import type { Log } from './book.svelte'
  import type { Entry } from './entries'
  let { book, row }: { book: Log; row: Snippet<[Entry]> } = $props()
  const fr = $derived(book.fr)
  const chart = $derived(book.panel.edition.chart)
  const mapped = $derived(book.entries.filter((e) => e.places.length && e.number >= 358))
  let deck = $state(0)
  let room = $state('')
  let route = $state(0)
  const decks = $derived(
    [
      ...new Set(
        mapped.flatMap((e) => e.places.map((p) => p.deck).filter((d): d is number => !!d)),
      ),
    ].sort(),
  )
  const places = $derived([
    ...new Map(
      mapped.flatMap((e) => e.places.filter((p) => !deck || p.deck === deck)).map((p) => [p.id, p]),
    ).values(),
  ])
  const events = $derived(
    mapped.filter((e) =>
      e.places.some((p) => (!deck || deck === p.deck) && (!room || p.id === room)),
    ),
  )
  const track = $derived(chart?.routes[route] ?? [])
  const box = $derived.by(() => {
    const x = track.map((p) => p[0]),
      y = track.map((p) => p[1])
    const scale = Math.min(
      470 / (Math.max(...x) - Math.min(...x)),
      200 / (Math.max(...y) - Math.min(...y)),
    )
    return {
      x: (Math.min(...x) + Math.max(...x)) / 2,
      y: (Math.min(...y) + Math.max(...y)) / 2,
      scale,
    }
  })
  const x = (p: XY) => 300 + (p[0] - box.x) * box.scale
  const y = (p: XY) => 139 + (p[1] - box.y) * box.scale
  const path = (points: XY[]) =>
    points.map((p) => x(p).toFixed(1) + ',' + y(p).toFixed(1)).join(' ')
</script>

<div class="spread">
  <div>
    <div class="deck-index">
      {#each [0, ...decks] as n (n)}
        <button
          aria-pressed={n === deck}
          onclick={() => {
            room = ''
            deck = n
          }}>{n ? (fr ? 'Pont ' : 'Tier ') + n : fr ? 'Tous les ponts' : 'All tiers'}</button
        >
      {/each}
    </div>
    <div class="story-nav">
      <select bind:value={room} aria-label={fr ? 'Lieu' : 'Location'}>
        <option value="">{fr ? 'Tous les lieux' : 'All places'}</option>
        {#each places as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
      </select>
      {#if room || deck}
        {@const key = room ? 'room:' + room : 'deck:' + deck}
        <button aria-pressed={book.follows.includes(key)} onclick={() => book.follow(key)}
          >{book.follows.includes(key)
            ? fr
              ? 'Ne plus suivre'
              : 'Unfollow'
            : fr
              ? 'Suivre'
              : 'Follow'}</button
        >
      {/if}
    </div>
    {#each events as e (e.id)}
      <div class="board-row">
        {@render row(e)}
        <a
          href={$link(e.ship)}
          aria-label={(fr ? 'Voir dans Ship · ' : 'Open in Ship · ') + e.journal.heading}
          ><img src={e.image} alt="" loading="lazy" /><span>Ship ↗</span></a
        >
      </div>
    {:else}<p>
        {fr
          ? 'Aucun événement localisé à bord dans cette période.'
          : 'No mapped events on board in this period.'}
      </p>{/each}
  </div>
  <div class="side chart">
    <h2 class="rubric">Hunter Earth</h2>
    {#if chart && track.length}
      <svg
        viewBox="50 0 500 290"
        role="img"
        aria-label={fr
          ? 'Trajet hypothétique de Kakin au Nouveau Continent'
          : 'Hypothetical route from Kakin to the New Continent'}
      >
        <defs
          ><pattern id="nautical" width="36" height="36" patternUnits="userSpaceOnUse"
            ><path
              d="M0 36V0h36"
              fill="none"
              stroke="#7195a5"
              stroke-width="1"
              opacity=".46"
            /></pattern
          ></defs
        >
        <rect width="600" height="290" fill="#133c4c" />
        <rect width="600" height="290" fill="url(#nautical)" />
        {#each chart.land as land, i (i)}<polygon
            points={path(land)}
            fill="#9ba98b"
            stroke="#d7cba4"
            stroke-width="1.5"
          />{/each}
        <polyline
          points={path(track)}
          fill="none"
          stroke="#ffda86"
          stroke-width="3"
          stroke-dasharray="7 5"
        />
        {#each [track[0], track[track.length - 1]] as stop, i (i)}
          <circle
            cx={x(stop)}
            cy={y(stop)}
            r="6"
            fill="#ffda86"
            stroke="#102a39"
            stroke-width="2"
          />
          <text
            x={i ? 533 : x(stop) - 11}
            y={y(stop) - (i ? 20 : 11)}
            text-anchor="end"
            fill="#fffdf3"
            font-size="17"
            stroke="#102a39"
            stroke-width="4"
            paint-order="stroke">{i ? (fr ? 'Nouveau Continent' : 'New Continent') : 'Kakin'}</text
          >
        {/each}
      </svg>
      <div class="story-nav">
        {#each chart.routes as _, i (i)}<button
            aria-pressed={i === route}
            onclick={() => (route = i)}
            >{i
              ? fr
                ? 'Trajet court'
                : 'Short route'
              : fr
                ? 'Route du nord'
                : 'Northern route'}</button
          >{/each}
      </div>
      <p class="fine">
        {fr
          ? 'Ces deux itinéraires sont des hypothèses cartographiques de Hunter Earth.'
          : 'Both routes are geographic hypotheses from Hunter Earth.'}
      </p>
    {/if}
    <a
      class="read"
      href={$link('/earth?chapter=' + book.range.chapter + (chart ? '&place=he-115' : ''))}
      >{fr ? 'Ouvrir le globe' : 'Open globe'} ↗</a
    >
  </div>
</div>
