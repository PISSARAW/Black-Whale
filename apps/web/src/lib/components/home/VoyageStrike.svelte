<script lang="ts">
  import type { VoyagePoint, VoyageReaction } from './voyageReactions'

  let {
    target,
    color,
    age,
    reaction,
    tether,
  }: {
    target: VoyagePoint
    color: string
    age: number
    reaction: VoyageReaction
    tether: string
  } = $props()

  const [x, y, visible] = $derived(target)
  const pulse = $derived(Math.min(1, age / 0.72))
  const strikeOpacity = $derived(Math.max(0, 1 - age / 1.65))
  const smoke = [
    [-33, -10, 52],
    [21, 14, 58],
    [71, -4, 43],
    [-90, 1, 38],
    [2, -46, 37],
  ]
</script>

<svg viewBox="0 0 1280 720" style:--aura={color} data-reaction={reaction} aria-hidden="true">
  {#if reaction === 'pull'}
    <path d={tether} class="halo" />
    <path d={tether} class="cord" />
    <path d={tether} class="core" />
  {:else if reaction === 'bind'}
    <path d={tether} class="chain" />
    {#if visible}<ellipse cx={x} cy={y} rx="68" ry="31" class="chain" />{/if}
  {:else if visible}
    {#if reaction === 'impact'}
      <path d={`M166 583L${x} ${y}`} class="beam" opacity={strikeOpacity} />
    {/if}
    <g transform={`translate(${x} ${y})`}>
      {#if reaction === 'impact'}
        {#each [0, 1, 2] as ring (ring)}
          <ellipse
            rx={32 + pulse * 96 + ring * 24}
            ry={12 + pulse * 29 + ring * 8}
            class="ring"
            opacity={strikeOpacity / (ring + 1)}
          />
        {/each}
      {:else if reaction === 'portal'}
        <ellipse
          rx={38 + pulse * 43}
          ry={17 + pulse * 58}
          class="rim"
          transform={`rotate(${-16 + age * 7})`}
        />
        <ellipse
          rx={25 + pulse * 46}
          ry={10 + pulse * 53}
          class="dashed"
          transform={`rotate(${-16 + age * 7})`}
        />
      {:else if reaction === 'smoke'}
        {#each smoke as [dx, dy, r], i (i)}
          <circle
            cx={dx + age * (17 + i * 4)}
            cy={dy - age * 12}
            r={r + pulse * 18}
            class="smoke"
            opacity={Math.max(0.08, 0.82 - age * 0.09)}
          />
        {/each}
      {:else if reaction === 'scan'}
        <path d="M-68-25V-42H-44 M44-42H68V-25 M-68 25V42H-44 M44 42H68V25" class="ring" />
        <path d={`M-68 ${-33 + ((age * 110) % 66)}H68`} class="beam" />
        <circle r={9 + ((age * 28) % 35)} class="dashed" />
      {:else if reaction === 'resonance'}
        {#each [0, 1, 2] as ring (ring)}
          {@const wave = (age * 0.8 + ring / 3) % 1}
          <ellipse rx={18 + wave * 145} ry={10 + wave * 48} class="ring" opacity={1 - wave} />
        {/each}
      {:else}
        <path d="M0-29 34 0 0 29-34 0Z" class="dashed" transform={`rotate(${age * 13})`} />
        <circle r={8 + pulse * 8} class="mark" />
        <ellipse rx={24 + pulse * 35} ry={14 + pulse * 16} class="ring" opacity=".69" />
      {/if}
    </g>
  {/if}
</svg>

<style>
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  path,
  ellipse,
  circle {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .halo {
    stroke-width: 13;
    stroke: var(--aura);
    opacity: 0.43;
    filter: blur(2px);
  }
  .cord,
  .beam {
    stroke-width: 5;
    stroke: var(--aura);
  }
  .core {
    stroke-width: 1.8;
    stroke: #fff1fb;
  }
  .chain {
    stroke-width: 8;
    stroke: var(--aura);
    stroke-dasharray: 4 14;
  }
  .ring,
  .rim,
  .dashed {
    stroke-width: 3;
    stroke: var(--aura);
  }
  .rim {
    stroke-width: 8;
    fill: #10122769;
    filter: drop-shadow(0 0 12px var(--aura));
  }
  .dashed {
    stroke-dasharray: 5 10;
  }
  .smoke {
    fill: var(--aura);
    filter: blur(25px);
  }
  .mark {
    fill: var(--aura);
    filter: drop-shadow(0 0 13px var(--aura));
  }
</style>
