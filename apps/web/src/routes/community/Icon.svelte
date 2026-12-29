<script lang="ts" module>
  const paths = {
    home: 'M3 10l9-8 9 8v11h-7v-7h-4v7H3z',
    theories: 'M5 10a7 7 0 1 1 14 0c0 3-3 4-4 7H9c-1-3-4-4-4-7zM10 21h4m-2-4v-6m-2-2 2 2 2-2',
    cinema: 'M3 9h18v11H3zM3 9 2 5l18-3 1 4zM7 4l3 4m3-5 3 4',
    creators:
      'M15 21v-2a6 6 0 0 0-12 0v2m10-15a4 4 0 1 1-8 0 4 4 0 1 1 8 0m3-3a4 4 0 0 1 0 7m2 4q4 1 4 7',
    games:
      'M7 6h10c3 0 4 4 5 11 0 3-3 4-5 1l-2-2H9l-2 2c-2 3-5 2-5-1C3 10 4 6 7 6zm-2 5h5m-2-2v4m7-2h.1m2.8-2h.1',
    forum: 'M21 11a9 8 0 0 1-13 7l-6 3 2-6A9 8 0 1 1 21 11zM8 11h.2M12 11h.2m3.8 0h.2',
    calendar: 'M3 5h18v16H3zM7 2v6m10-6v6M3 11h18M8 15h1m4 0h1',
    search: 'M21 21l-5-5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
    networks:
      'M8 11l8-5M8 13l8 5M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    save: 'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1z',
    plus: 'M4 12h16M12 4v16',
    minus: 'M4 12h16',
    check: 'M3 12l6 6L21 5',
    expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    shrink: 'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
    reset: 'M4 11a8 8 0 1 1 2 7M4 5v6h6',
    map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15',
    close: 'M5 5l14 14M19 5 5 19',
    arrow: 'M3 12h18m-7-7 7 7-7 7',
    external: 'M6 18 18 6M6 6h12v12',
    play: 'M7 4l13 8-13 8z',
    compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-3 5-5 3 3-5z',
    like: 'M3 9h4v12H3zm4 1 5-8q3 0 1 7h6q3 0 2 3l-2 7q0 2-3 2H7',
  }
  export type Glyph = keyof typeof paths
</script>

<script lang="ts">
  let { name, size = 18, fill = false }: { name: Glyph; size?: number; fill?: boolean } = $props()
</script>

<svg
  width={size}
  height={size}
  aria-hidden="true"
  fill={fill ? 'currentColor' : 'none'}
  viewBox="0 0 24 24"
  stroke="currentColor"
  stroke-width="1.7"
  stroke-linecap="round"
  stroke-linejoin="round"><path d={paths[name]} /></svg
>

<style>
  svg {
    flex: none;
  }
</style>
