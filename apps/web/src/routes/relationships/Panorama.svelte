<script lang="ts">
  let { id }: { id: string } = $props()
  const tones: Record<string, string> = {
    'phantom-troupe': '#494359',
    'mafia-heilly': '#78384a',
    'mafia-char': '#945b3a',
    'mafia-xiyu': '#2f6566',
  }
  const grain = $props.id()
  const buildings = Array.from({ length: 42 }, (_, i) => ({
    x: i * 10 - 8,
    y: 34 + ((i * 29) % 43) + Math.round(Math.sin(i / 5) * 17),
    w: 10 + ((i * 7) % 14),
  }))
</script>

<svg
  class="banner"
  aria-hidden="true"
  viewBox="0 0 400 132"
  preserveAspectRatio="xMidYMid slice"
  style:background={tones[id] ?? '#395275'}
>
  <defs>
    <pattern id={grain} width="4" height="4" patternUnits="userSpaceOnUse">
      <path d="M0 4 4 0M-1 1 1-1M3 5 5 3" stroke="#151022" stroke-width="1" opacity=".32" />
    </pattern>
  </defs>
  <circle cx="261" cy="56" r="43" fill="#ffefca" />
  <path
    d="m0 79 72-31 34 14 40-7 40 13 72-14 27 2 77-31 40 14v100H0Z"
    fill="#f3e8cd"
    opacity=".22"
  />
  <path
    fill="#f6e5d1"
    opacity=".65"
    d="M32 41 154 30 115 37 182 38 72 42ZM206 41 327 35 298 38 358 38 252 44ZM185 57 292 53 312 55 215 59Z"
  />
  <g fill="#191c29">
    {#each buildings as b, i (i)}
      <g transform="translate({b.x} {b.y})" opacity={0.45 + (i % 4) * 0.17}>
        <path d="M0 85V0h{b.w}v85Z" />
        <rect x="3" y={-i % 8} width={b.w / 2} height="11" />
        {#if i % 3 === 0}<path d="M5 0v-18" stroke="#151827" stroke-width="1.5" />{/if}
        {#each [3, 9, 15, 21, 27] as y (y)}
          <path
            stroke="#f4dcb3"
            stroke-width="1.8"
            opacity={((i * y) % 7) / 9}
            d="M2 {y}h2m2 0h2m2 0h2"
          />
        {/each}
      </g>
    {/each}
  </g>
  <path d="M0 96 53 67 104 89 140 96 194 83 250 111 314 77 368 81 406 52V140H0Z" fill="#141620" />
  <path d="M0 0H400V132H0Z" fill="url(#{grain})" />
  <g stroke="#11141c" fill="none">
    <path
      d="M-15 13Q75 77 175 43T421 11M-15 28Q76 74 169 50T421 19M43-4Q124 90 324 52T421 9"
      stroke-width="1.3"
    />
    <path d="m104 110 6-94m-21 7 42 3m-37 8 31 2" stroke-width="4" />
    <path d="m349 117-6-94m-21 12 41-4m-30 12 24-2" stroke-width="5" />
  </g>
  {#if id === 'phantom-troupe'}
    <g stroke="#fff4e6" fill="none" opacity=".42">
      {#each [6, 21, 36, 51, 66, 81] as a (a)}
        <path d="M0 0H188" transform="rotate({a})" />
      {/each}
      {#each [20, 43, 70, 102, 142, 184] as r (r)}
        <path
          transform="scale({r / 100})"
          d="M99 10 Q91 20 93 36Q81 42 81 59Q68 63 63 78Q48 80 41 91Q26 89 16 99"
          stroke-width={100 / r}
        />
      {/each}
    </g>
  {/if}
</svg>

<style>
  .banner {
    display: block;
    width: 100%;
    height: 116px;
  }
</style>
