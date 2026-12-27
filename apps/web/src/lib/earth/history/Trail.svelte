<script lang="ts" context="module">
  function play(el: SVGAnimationElement) {
    el.beginElement()
  }
</script>

<script lang="ts">
  import type { Guide } from '../journey/guide.server'
  import type { History } from './snapshot.server'
  export let row: History[number]
  export let places: Guide
  export let fr: boolean
  let playing = false
  const names: Record<number, string> = {
    4: 'Gon · Kurapika · Leorio',
    9: 'Gon · Killua',
    43: 'Gon · Kurapika · Leorio',
  }
  $: area = places.find((a) => a.nodes.some((n) => n.id === row.site))
  $: stops = area?.nodes.filter((n) => n.ch <= row.chapter) ?? []
  $: legs = row.legs.flatMap((l) => {
    const a = stops.find((n) => n.id === l.from)
    const b = stops.find((n) => n.id === l.to)
    return a && b ? [{ a, b }] : []
  })
  $: path = legs.map(({ a, b }) => 'M' + a.x + ' ' + a.y + ' L' + b.x + ' ' + b.y).join(' ')
</script>

{#if area && legs.length}
  <p>{area.name} · {names[row.chapter] ?? (fr ? 'Étapes' : 'Stages')}</p>
  <svg viewBox="0 0 100 100" role="img" aria-label={fr ? 'Trajet schématique' : 'Schematic route'}>
    <path d={path} fill="none" stroke="#e9c779" stroke-width="1" stroke-dasharray="2 1" />
    {#each legs as leg (leg.a.id)}
      <circle cx={leg.a.x} cy={leg.a.y} r="2" fill="#80cfc4" />
      <circle cx={leg.b.x} cy={leg.b.y} r="2" fill="#80cfc4" />
    {/each}
    {#if playing}
      <circle r="3" fill="#fff3c9">
        <animateMotion {path} dur="5s" begin="indefinite" fill="freeze" use:play />
      </circle>
    {/if}
  </svg>
  <button on:click={() => (playing = !playing)}
    >{playing
      ? fr
        ? 'Arrêter'
        : 'Stop'
      : fr
        ? 'Animer le trajet indicatif'
        : 'Play schematic route'}</button
  >
{/if}

<style>
  svg {
    display: block;
    width: 100%;
    height: 160px;
    background: radial-gradient(#214550, #0c212b);
    border-radius: 12px;
    margin: 6px 0;
  }
</style>
