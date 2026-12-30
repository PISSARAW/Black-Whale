<script lang="ts">
  const paths = {
    play: 'M6 4v16l14-8Z',
    pause: 'M7 4v16M17 4v16',
    prev: 'M5 5v14M19 5 8 12l11 7Z',
    next: 'M19 5v14M5 5l11 7-11 7Z',
    reverse: 'M12 5 2 12l10 7V5ZM22 5l-10 7 10 7Z',
    repeat: 'M17 2l4 4-4 4M3 11V9q0-3 3-3h15M7 22l-4-4 4-4m14-1v2q0 3-3 3H3',
    volume: 'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12',
    mute: 'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
    screen: 'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5',
    timeline: 'M4 5v14M9 5h11M9 12h7M9 19h11',
    filters: 'M3 7h6m4 0h8M3 17h12m4 0h2M9 4v6m8 4v6',
    map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16',
    cinema: 'M3 4v5m0-5h5m8 0h5v5M3 15v5h5m8 0h5v-5M6 12h12',
    camera: 'M3 6h12v12H3ZM15 10l6-3v10l-6-3Z',
    cut: 'M3 3h18v18H3ZM7 3v18M17 3v18M3 9h4m-4 6h4m10-6h4m-4 6h4M7 12h10',
    branch: 'M6 21V4m-3 3 3-3 3 3M6 16q0-5 5-5h4q4 0 4-4V4m-3 3 3-3 3 3',
    graph:
      'M9 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 11l6-5M9 13l6 5',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    range: 'M8 4H4v16h4m8-16h4v16h-4M7 12h10',
    plan: 'M3 5h18v14H3Zm7 0v8m5 1h6M10 19v-2',
    people: 'M15 20v-2q0-4-6-4t-6 4v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM17 4q6 3 0 6m1 4q4 1 4 6',
  }
  let { name }: { name: keyof typeof paths } = $props()
</script>

<svg
  width="19"
  height="19"
  viewBox="0 0 24 24"
  stroke="currentColor"
  stroke-linecap="round"
  stroke-linejoin="round"
  stroke-width={name === 'pause' ? 4 : 1.75}
  fill={name === 'play' ? 'currentColor' : 'none'}
  aria-hidden="true"><path d={paths[name]} /></svg
>
