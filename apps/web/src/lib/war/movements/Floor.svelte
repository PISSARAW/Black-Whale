<script lang="ts">
  import { faces, type Point } from './projection'
  import type { Atlas } from './model'
  let {
    plan,
    lift,
    shape,
    accent,
    detail,
  }: {
    plan: Atlas['plans'][string]
    lift: Point
    shape: string | null
    accent: string
    detail: boolean
  } = $props()
  let walls = $derived(faces(plan.walls, lift))
  let shift = $derived('translate(' + lift.x + ' ' + lift.y + ')')
  let furniture = $derived('translate(' + lift.x * 0.32 + ' ' + lift.y * 0.32 + ')')
</script>

<defs>
  <pattern id="mv-tile" width="7.5" height="7.5" patternUnits="userSpaceOnUse">
    <path d="M0 7.5V0H7.5" fill="none" stroke="#90ced7" stroke-width=".23" opacity=".27" />
    <path d="M0 7.5H7.5V0" fill="none" stroke="#081921" stroke-width=".27" opacity=".5" />
  </pattern>
  <pattern id="mv-parquet" width="2.9" height="13" patternUnits="userSpaceOnUse">
    <path
      d="M0 0V13M1.45 0V13M0 5H1.45M1.45 9H2.9"
      stroke="#bce3e0"
      stroke-width=".13"
      opacity=".13"
    />
  </pattern>
  <pattern
    id="mv-hatch"
    width="3"
    height="3"
    patternUnits="userSpaceOnUse"
    patternTransform="rotate(45)"
  >
    <path d="M0 0V3" stroke="#69929e" stroke-width=".47" opacity=".27" />
  </pattern>
  <linearGradient id="mv-ocean" x1="0" x2="0.5" y2="1">
    <stop stop-color="#234653" /><stop offset="1" stop-color="#102832" />
  </linearGradient>
  <linearGradient id="mv-room" x1="0" x2="1" y2=".6">
    <stop stop-color="#31505b" /><stop offset=".6" stop-color="#22424d" /><stop
      offset="1"
      stop-color="#1b3741"
    />
  </linearGradient>
  <radialGradient id="mv-gold">
    <stop stop-color={accent} stop-opacity=".58" /><stop
      offset="1"
      stop-color={accent}
      stop-opacity=".26"
    />
  </radialGradient>
</defs>
<g stroke-linejoin="round">
  <path d={plan.hull} fill="url(#mv-ocean)" stroke="#66858b" stroke-width="1.3" />
  <path d={plan.hull} fill="url(#mv-tile)" stroke="#afc7c7" stroke-width=".36" />
  <path d={plan.floors} fill="url(#mv-room)" />
  <path d={plan.floors} fill="url(#mv-parquet)" />
  <path d={plan.publicAreas} fill="#254751" />
  <path d={plan.publicAreas} fill="url(#mv-tile)" />
  {#if shape}
    <path d={shape} fill="url(#mv-gold)" stroke={accent} stroke-width=".7" />
    <path d={shape} fill="url(#mv-hatch)" />
  {/if}
  {#if detail}
    <g transform="translate(500 300) scale(2.857142857)">
      <path d={plan.furniture} fill="#05161fcc" stroke="#081d26" stroke-width=".32" />
      <path
        d={plan.fixtures}
        fill="#0c2530"
        stroke="#91b6b9"
        stroke-opacity=".48"
        stroke-width=".11"
      />
      <path d={plan.columns} fill="#92afb1" stroke="#14303b" stroke-width=".2" />
    </g>
    <g transform={furniture}>
      <g transform="translate(500 300) scale(2.857142857)">
        <path d={plan.furniture} fill="#385864" stroke="#76949a" stroke-width=".11" />
        <path d={plan.fixtures} fill="#496d77" stroke="#7ea7ab" stroke-width=".09" />
      </g>
    </g>
    {#each plan.stairs as [x, y], i (i)}
      <path
        transform={'translate(' + x + ' ' + y + ')'}
        d="M-3 -3H3V3H-3ZM-3 -1.5H3M-3 0H3M-3 1.5H3"
        fill="#20333a"
        stroke="#9bb6bb"
        stroke-width=".4"
      />
    {/each}
  {/if}
  <path d={plan.walls} fill="none" stroke="#051621" stroke-width="2.6" opacity=".36" />
  <path d={plan.walls} fill="none" stroke="#0a222c" stroke-width="1.2" />
  {#if lift.y || lift.x}
    <path d={walls.light} fill="#476775" />
    <path d={walls.shade} fill="#162e39" />
  {/if}
  <g transform={shift} fill="none">
    <path d={plan.walls} stroke="#0e2330" stroke-width="1.05" />
    <path d={plan.walls} stroke="#90afb7" stroke-width=".64" />
    <path d={plan.walls} stroke="#c1d9db" stroke-width=".16" />
  </g>
  <g transform="translate(500 300) scale(2.857142857)">
    <path d={plan.doors} stroke="#a9d8cd" stroke-width=".19" stroke-opacity=".78" />
  </g>
</g>
