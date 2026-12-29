<script lang="ts">
  import type { section } from './section'
  let { model, highlights }: { model: ReturnType<typeof section>; highlights: number[] } = $props()
  const uid = $props.id()
  const fill = (key: string) => 'url(#' + uid + key + ')'
  const tile = $derived(24 / model.scale)
</script>

<svg class="section-drawing" viewBox="0 0 1000 700" stroke-linejoin="round" aria-hidden="true">
  <defs>
    <linearGradient id={uid + 'skin'} x2="0.22" y2="1">
      <stop stop-color="#446878" /><stop offset="1" stop-color="#18323f" />
    </linearGradient>
    <linearGradient id={uid + 'partition'} x2="0.04" y2="1">
      <stop stop-color="#6a909b" /><stop offset="1" stop-color="#38555e" />
    </linearGradient>
    <linearGradient id={uid + 'amber'} x2="0.7" y2="1">
      <stop stop-color="#66553a" /><stop offset="0.53" stop-color="#a1824a" /><stop
        offset="1"
        stop-color="#57462b"
      />
    </linearGradient>
    <pattern id={uid + 'tiles'} width={tile} height={tile} patternUnits="userSpaceOnUse">
      <path
        d={'M0 ' + tile + 'V0H' + tile}
        stroke="#bce1e4"
        opacity=".27"
        stroke-width={1 / model.scale}
        fill="none"
      />
    </pattern>
    <pattern
      id={uid + 'hatch'}
      width="6"
      height="6"
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(32)"
    >
      <path d="M1 0v6" stroke="#90b8c2" stroke-width=".8" opacity=".36" />
    </pattern>
    <filter id={uid + 'blur'} x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="13" />
    </filter>
  </defs>
  <polygon
    points={model.shadow}
    transform="translate(0 11)"
    fill="#000"
    opacity=".6"
    filter={fill('blur')}
  />
  {#each model.base as points, i (i)}
    <polygon {points} fill="#102935" stroke="#94aeb1" stroke-width="1.3" />
    <polygon {points} fill={fill('hatch')} />
  {/each}
  <polygon points={model.outline} fill="#0c2530" stroke="#d4e4dc" stroke-width="3" />
  <g transform={model.matrix}>
    {#each model.rooms as room, i (i)}
      {@const active = highlights.includes(i)}
      <path d={room.path} fill={active ? fill('amber') : i % 2 ? '#284958' : '#203e4a'} />
      <path
        d={room.path}
        fill={fill('tiles')}
        stroke={active ? '#f6d684' : '#8db7bd'}
        stroke-width={1.5 / model.scale}
      />
    {/each}
  </g>
  {#each model.layers as item, i (i)}
    {#if 'cap' in item}
      <polyline points={item.base} fill="none" stroke="#051318" stroke-width="8" opacity=".3" />
    {:else}
      <polygon
        points={item.shadow}
        transform="translate(1 3)"
        fill="#020e15"
        opacity=".5"
        stroke="#05111a"
        stroke-width="3"
      />
    {/if}
  {/each}
  {#each model.layers as item, i (i)}
    {#if 'cap' in item}
      <polygon
        points={item.face}
        fill={item.tone ? fill('partition') : fill('skin')}
        stroke="#102735"
        stroke-width="1.6"
      />
      <polyline points={item.cap} stroke="#132d35" stroke-width="6" />
      <polyline points={item.cap} stroke="#d3e2d9" stroke-width="3.3" />
    {:else}
      {#each item.faces as face, n (n)}
        <polygon
          points={face}
          fill={n === 0 ? '#284553' : '#142d37'}
          stroke="#8eb1bb"
          stroke-width=".9"
        />
      {/each}
      <polygon
        points={item.lid}
        fill={item.dark ? '#3f6371' : item.detail ? '#99b7b7' : '#73939d'}
        stroke="#c3dad5"
        stroke-width="1.2"
      />
      {#if item.detail}<polyline points={item.stripe} stroke="#294d57" stroke-width="1.3" />{/if}
      {#if item.back}<polygon
          points={item.back}
          fill="#638793"
          stroke="#dcf0ea"
          stroke-width="1.25"
        />{/if}
      {#if item.kind === 'bars'}<polygon points={item.lid} fill={fill('hatch')} />{/if}
    {/if}
  {/each}
</svg>
