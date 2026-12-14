<script lang="ts">
  import type { Snippet } from 'svelte'

  let {
    location,
    region,
    heading,
    pending,
    route,
    onPause,
    onBook,
    onMap,
    onStory,
    children,
  }: {
    location: string
    region?: string
    heading?: number
    pending: number
    route?: number
    onPause: () => void
    onBook: () => void
    onMap: () => void
    onStory?: () => void
    children?: Snippet
  } = $props()

  const bearings = new Map([
    [0, 'N'],
    [45, 'NE'],
    [90, 'E'],
    [135, 'SE'],
    [180, 'S'],
    [225, 'SO'],
    [270, 'O'],
    [315, 'NO'],
  ])
  const degrees = (value: number) => (value * 180) / Math.PI
  const normalize = (value: number) => ((value % 360) + 360) % 360
  let facing = $derived(normalize(degrees(heading ?? 0)))
  let marks = $derived.by(() => {
    const center = Math.round(facing / 15)
    return Array.from({ length: 11 }, (_, i) => (center - 5 + i) * 15)
  })
  let relative = $derived(
    route === undefined ? undefined : normalize(degrees(route) - facing + 180) - 180,
  )
</script>

<header class="world-hud">
  <div class="world-location">
    {#if region && region !== location}<span>{region}</span>{/if}
    <strong>{location}</strong>
  </div>
  {#if heading !== undefined}
    <div
      class="world-compass"
      role="img"
      aria-label={`Cap ${bearings.get(normalize(Math.round(facing / 45) * 45))} · ${Math.round(facing) % 360}°`}
    >
      {#each marks as mark (mark)}
        {@const direction = bearings.get(normalize(mark))}
        <span
          aria-hidden="true"
          class:cardinal={direction}
          style:left={`${50 + (mark - facing) * 0.75}%`}>{direction ?? ''}</span
        >
      {/each}
      {#if relative !== undefined}
        <i title="Destination" style:left={`${Math.min(96, Math.max(4, 50 + relative * 0.75))}%`}
        ></i>
      {/if}
    </div>
  {/if}
  <nav class="world-nav" aria-label="Interface de jeu">
    <button onclick={onMap}>Carte <kbd>M</kbd></button>
    <button onclick={onBook}
      >Classeur{#if pending}<span class="world-count">{pending}</span>{/if} <kbd>B</kbd></button
    >
    {#if onStory}<button onclick={onStory} aria-label="Histoire principale">Histoire</button>{/if}
    <button onclick={onPause}>Pause <kbd>Échap</kbd></button>
    {@render children?.()}
  </nav>
</header>
