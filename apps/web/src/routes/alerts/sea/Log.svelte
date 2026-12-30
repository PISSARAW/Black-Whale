<script lang="ts">
  import { SvelteMap } from 'svelte/reactivity'
  import Face from '$lib/war/movements/Face.svelte'
  import { deckName, status, type Stop } from '$lib/war/movements/model'
  import { link } from '$lib/i18n'
  import Icon from '../../community/Icon.svelte'
  import Signal from '../Signal.svelte'
  let {
    stops,
    current,
    seek,
    inspect,
    watch,
    fr,
    inside,
    reset,
  }: {
    stops: Stop[]
    current: Stop
    seek: (s: Stop) => void
    inspect: () => void
    watch: () => void
    fr: boolean
    inside: boolean
    reset: () => void
  } = $props()
  const index = $derived(stops.indexOf(current))
  const buckets = $derived.by(() => {
    const map = new SvelteMap<number, Stop[]>()
    for (const s of stops) {
      const n = Math.floor(s.chapter)
      if (!map.has(n)) map.set(n, [])
      map.get(n)!.push(s)
    }
    return [...map.entries()].map(([number, rows]) => ({ number, rows }))
  })
  const peak = $derived(Math.max(1, ...buckets.map((g) => g.rows.length)))
  const chapter = $derived(Math.floor(current.chapter))
  const certainty = $derived(status(current, fr))
  const location = $derived(
    [current.pin && deckName(current.pin.deck, fr), current.title, certainty]
      .filter(Boolean)
      .join(' · '),
  )
  const visit = $derived(fr ? 'Voir sur place' : 'See location')
  const monitor = $derived((fr ? 'Surveiller ' : 'Watch ') + current.name)
</script>

<footer class="log">
  <div class="chronicle">
    <a class="source" href={$link('/timeline') + '#chapter-' + chapter}
      >{fr ? 'Chronologie' : 'Timeline'} <Icon name="external" size={15} /></a
    >
    <div class="bars">
      {#each buckets as g (g.number)}
        {@const label =
          'Ch. ' +
          g.number +
          ' · ' +
          g.rows.length +
          (fr ? ' déplacement' : ' movement') +
          (g.rows.length > 1 ? 's' : '')}
        <button
          title={label}
          aria-label={label}
          aria-current={g.number === chapter ? 'step' : undefined}
          onclick={() => seek(g.rows.at(-1)!)}
          ><i style:height={5 + 22 * Math.sqrt(g.rows.length / peak) + 'px'}></i></button
        >
      {/each}
    </div>
    <span>Ch. {chapter}</span>
  </div>
  <div class="report">
    <button
      class="passenger"
      onclick={inside ? reset : inspect}
      title={inside ? (fr ? 'Retour' : 'Back') : visit}
    >
      <Face person={current} size={36} />
      <span><strong>{current.name}</strong><span>{location}</span></span>
    </button>
    <div class="scrub">
      <button
        aria-label={fr ? 'Déplacement précédent' : 'Previous movement'}
        disabled={index <= 0}
        onclick={() => seek(stops[index - 1])}>←</button
      >
      <button
        aria-label={fr ? 'Déplacement suivant' : 'Next movement'}
        disabled={index >= stops.length - 1}
        onclick={() => seek(stops[index + 1])}>→</button
      >
    </div>
    <button class="follow" onclick={inside ? reset : inspect}
      ><Icon name={inside ? 'map' : 'compass'} />{inside
        ? fr
          ? 'Vue générale'
          : 'Overview'
        : visit}</button
    >
    <button class="subscribe" title={monitor} aria-label={monitor} onclick={watch}
      ><Signal name="bell" size={17} /><span>{fr ? 'Surveiller' : 'Watch'}</span></button
    >
  </div>
</footer>
