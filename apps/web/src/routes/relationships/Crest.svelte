<script lang="ts">
  import { passengerPhoto } from '$lib/photos'
  import type { Faction, Person } from './model'
  let {
    faction,
    person,
    size = 34,
  }: { faction: Faction; person?: Person; size?: number } = $props()
  const colors: Record<string, string> = {
    'phantom-troupe': '#212127',
    'mafia-char': '#a45321',
    'mafia-xiyu': '#186460',
    'mafia-heilly': '#892d45',
    'justice-bureau': '#4c5274',
    'kakin-royal-army': '#405676',
    'hunter-association': '#2f614f',
    'kakin-royal-family': '#775628',
    zodiacs: '#504470',
  }
  const id = $derived(faction.id)
  const subject = $derived(
    person ?? (faction.rank ? faction.members.find((m) => m.id === id) : undefined),
  )
  const photo = $derived(subject && passengerPhoto(subject.id))
</script>

<span
  class="crest"
  style:--size={size + 'px'}
  style:--color={colors[id] ?? '#354c66'}
  class:portrait={!!subject}
  aria-hidden="true"
>
  {#if photo}
    <img alt="" src={photo} draggable="false" width={size} height={size} />
  {:else if subject}
    {subject.name.slice(0, 1)}
  {:else}
    <svg viewBox="0 0 100 100" fill="currentColor">
      {#if id === 'phantom-troupe'}
        {#each [1, -1] as side (side)}
          <g transform={side === 1 ? '' : 'translate(100 0) scale(-1 1)'}>
            <path
              d="M47 48 31 33 35 19 29 8 30 20 24 34 44 54ZM45 49 24 42 17 26 9 23 14 29 20 47 44 54ZM44 52 19 51 9 63 9 73 14 64 22 57 43 57ZM44 54 28 64 28 79 19 87 32 81 34 67 47 59ZM46 59 38 74 42 89 43 75 49 63Z"
            />
          </g>
        {/each}
        <path
          d="M50 16C39 19 37 29 39 36Q40 43 45 47C36 53 44 65 47 65L46 72 50 68 54 72 53 65C56 65 64 53 55 47Q60 43 61 36C63 29 61 19 50 16Z"
        />
        <path
          fill="var(--color)"
          d="m50 22 1.8 8.5 6.2 2-6.2 2L50 44l-1.8-9.5-6.2-2 6.2-2ZM44 54l5 2-1 3-3-1Zm12 0-5 2 1 3 3-1Z"
        />
      {:else if id === 'mafia-heilly'}
        {#each [0, 72, 144, 216, 288] as angle (angle)}
          <path
            transform="rotate({angle} 50 50)"
            d="M28 27Q32 17 43 17L50 10 57 17Q68 17 72 27L65 32Q50 21 35 32ZM35 33Q50 26 63 34L56 40Q45 34 37 43Z"
          />
        {/each}
        <path d="M46 40Q63 37 61 52L54 61 43 60 39 50Q39 42 50 44L54 51 47 55 52 49Z" />
      {:else if id === 'mafia-xiyu'}
        <path
          d="M22 30C32 9 67 14 77 30 93 53 71 81 42 74L28 85 30 70 15 62 35 60C55 77 77 51 60 38 49 28 37 43 44 51L55 52 48 57C30 58 26 43 34 33L18 43Z"
        />
        <path fill="var(--color)" d="M42 25q24-9 33 15L59 29Zm14 44 17-17q-2 11-17 17Z" />
        <circle cx="34" cy="27" r="3" fill="var(--color)" />
        <path d="M49 13 70 11 66 18ZM82 39l7 8-8 12Z" />
      {:else if id === 'mafia-char'}
        <path
          d="M13 18Q15 36 38 31L50 25 62 31Q85 36 87 18C92 39 77 42 69 44L82 47 68 54 61 76 50 83 39 76 32 54 18 47 31 44C23 42 8 39 13 18Z"
        />
        <path
          fill="var(--color)"
          d="M34 44 46 50 46 55 37 52ZM66 44 54 50 54 55 63 52ZM50 34 53 40 50 48 47 40ZM40 67 50 62 60 67 57 74H43ZM29 36 14 28 26 38ZM71 36 86 28 74 38Z"
        />
        <path fill="none" stroke="currentColor" stroke-width="3" d="M45 69a6 6 0 1 0 10 0" />
      {:else if id === 'kakin-royal-army'}
        <path
          fill="none"
          stroke="currentColor"
          stroke-width="5"
          d="M23 27 50 16 77 27 74 53Q70 72 50 84 30 72 26 53Z"
        />
        <path d="m50 29 5 11 13 2-10 9 3 13-11-7-11 7 3-13-10-9 13-2Z" />
      {:else if id === 'justice-bureau'}
        <path
          stroke="currentColor"
          fill="none"
          stroke-width="4"
          d="M50 17v62M29 79h42M13 34l37-6 37 6M26 33 14 56h24ZM74 33 62 56h24Z"
        />
        <path d="M11 56q15 24 30 0Zm48 0q15 24 30 0ZM43 22l7-10 7 10-7 11Z" />
      {:else if id === 'hunter-association'}
        <path d="M15 20h15l14 23V20h12v23l14-23h15L65 50l20 30H70L56 57v23H44V57L30 80H15l20-30Z" />
      {:else if id === 'zodiacs'}
        {#each Array(12) as _, i (i)}
          <path transform="rotate({30 * i} 50 50)" d="M50 10 54 24 50 30 46 24Z" />
        {/each}
        <path d="m50 31 5 13 14 6-14 5-5 14-5-14-14-5 14-6Z" />
      {:else}
        <path d="m15 31 20 16 15-27 15 27 20-16-9 34H24ZM26 70h48v7H26Z" />
        <path fill="var(--color)" d="m50 40 5 11-5 8-5-8Z" />
      {/if}
    </svg>
  {/if}
</span>

<style>
  .crest {
    display: inline-grid;
    place-items: center;
    flex: none;
    width: var(--size);
    height: var(--size);
    background: var(--color);
    color: #fffaf0;
    overflow: hidden;
    border-radius: 50%;
    font-weight: 600;
  }
  svg,
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    pointer-events: none;
  }
  .portrait {
    background: #d6dbe2;
    color: #253f5a;
  }
  img {
    transform: scale(1.34);
    transform-origin: 50% 24%;
  }
</style>
