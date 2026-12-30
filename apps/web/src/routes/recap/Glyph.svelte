<script lang="ts">
  const paths = {
    play: 'M6 4v16l13-8z',
    pause: 'M6 4h4v16H6zM14 4h4v16h-4z',
    audio: 'M3 16v-4a9 9 0 1 1 18 0v4M3 13q0-1 1-1h3v8H5q-2 0-2-2zM21 13q0-1-1-1h-3v8h2q2 0 2-2z',
    map: 'M5 10a2.5 2.5 0 1 0 .1 0M18 3a2.5 2.5 0 1 0 .1 0M18 16a2.5 2.5 0 1 0 .1 0M7 11 16 6.5M7 14l9 4',
    enlarge: 'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6',
    shrink: 'M10 4v6H4m16 0h-6V4M4 14h6v6m4 0v-6h6',
    left: 'M15 5l-7 7 7 7',
    right: 'M9 5l7 7-7 7',
    down: 'm6 9 6 6 6-6',
    replay: 'M4 11a8 8 0 1 1 2 7M4 5v6h6',
    movie: 'M3 5h18v14H3z M7 5v14m10-14v14M3 9h4M3 15h4M17 9h4M17 15h4',
  }
  let { name, size = 19 }: { name: keyof typeof paths; size?: number } = $props()
</script>

<svg
  aria-hidden="true"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill={name === 'play' || name === 'pause' ? 'currentColor' : 'none'}
  stroke="currentColor"
  stroke-width="1.7"
  stroke-linecap="round"
  stroke-linejoin="round"><path d={paths[name]} /></svg
>
