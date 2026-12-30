<script lang="ts">
  const paths = {
    branch:
      'M6 3v12m0 1c0-6 12-1 12-9M15 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 19a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    settings:
      'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
    cut: 'M8 8l12 12M8 16 20 4M3 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    minus: 'M5 12h14',
    plus: 'M5 12h14 M12 5v14',
    fit: 'M3 9V5q0-2 2-2h4M15 3h4q2 0 2 2v4M21 15v4q0 2-2 2h-4M9 21H5q-2 0-2-2v-4M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    play: 'M6 4.7q0-1.4 1.2-.7l12 7.3q1.2.7 0 1.4L7.2 20Q6 20.7 6 19.3Z',
    pause: 'M6 5h3v14H6zM15 5h3v14h-3z',
    newspaper:
      'M6 4h15v15a2 2 0 0 1-2 2H5m1-17v15a2 2 0 0 1-4 0V8h4m4 0h7m-7 4h2v4h-2zm6 0h1m-1 4h1',
    pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    more: 'M5 12h.2M12 12h.2M19 12h.2',
    show: 'M2 12Q12 -4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
    library: 'M4 4v16m5-16v16m4-15 4-1 5 15-4 1z',
    swords:
      'm3 3 5 1 11 12-3 3L4 8ZM14 20l6-6m-2 4 4 4M15 9l5-6 1 5-4 4m-7 4-3 3-3-3 4-4M3 14l7 7m-4-3-4 4',
    moon: 'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
    sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
    globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c5 4 5 14 0 18-5-4-5-14 0-18Z',
    ship: 'M5 18l-2-6 9-4 9 4-2 6M6 10V5h12v5M12 5V2m0 6v10M2 21q2-3 5 0 2 2 5-1 3 3 5 1 3-3 5 0',
    hide: 'm3 3 18 18M10 5q8-1 12 7l-3 4m-3 2Q7 22 2 12q1-3 4-5m3 2a4 4 0 0 0 6 6',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    folder: 'm3 7 9-4 9 4-9 4Zm0 5 9 4 9-4M3 17l9 4 9-4',
    bookmark: 'M6 3h12v18l-6-4-6 4Z',
    history: 'M3 11a9 9 0 1 1 2.6 7.4M3 5.5V11h5.5M12 7v5l3 2',
    crown: 'M5 18 3 6l5 5 4-8 4 8 5-5-2 12ZM6 21h12',
    mask: 'M2 7q5-4 10 0 5-4 10 0c-1 13-7 11-10 7-3 4-9 6-10-7ZM6 10l2 1m10-1-2 1',
    spark: 'M10 4q0 10-8 10 8 0 8 8 0-8 8-8-8 0-8-10ZM18 2v7m-3-4h6',
    grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    list: 'M4 6h.1M4 12h.1M4 18h.1M8 6h12M8 12h12M8 18h12',
    sort: 'M5 4v15m-3-3 3 3 3-3m2-11h11m-11 5h8m-8 5h5',
    down: 'm6 9 6 6 6-6',
    right: 'm9 6 6 6-6 6',
    back: 'M20 12H4m7-7-7 7 7 7',
    check: 'm4 12 5 5L20 6',
    close: 'M5 5l14 14M5 19 19 5',
    shuffle: 'M3 6h2q3 0 7 6t7 6h2m-4-4 4 4-4 4M3 18h2q2 0 4-3m6-7q1-2 4-2h2m-4-4 4 4-4 4',
    vote: 'M3 20h18M5 17V4h14v13ZM9 10l2 2 4-4',
    clue: 'M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M4 12q8-10 16 0-8 10-16 0ZM13 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
    scale: 'M12 3v18m-5 0h10M3 6h18M6 6l-4 9q4 4 8 0ZM18 6l-4 9q4 4 8 0ZM2 15h8m4 0h8',
    panel: 'M3 4h18v16H3zM9 4v16',
    columns: 'M3 4h18v16H3zM12 4v16',
    collapseLeft: 'M3 4h18v16H3zM9 4v16m7-11-3 3 3 3',
    collapseRight: 'M3 4h18v16H3zM15 4v16M8 9l3 3-3 3',
    openLeft: 'M3 4h18v16H3zM9 4v16M14 9l3 3-3 3',
    openRight: 'M3 4h18v16H3zM15 4v16M10 9l-3 3 3 3',
    compass: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM16 8l-2.5 5.5L8 16l2.5-5.5Z',
    info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.5',
  } as const
  let {
    name,
    size = 18,
    filled = false,
  }: { name: keyof typeof paths; size?: number; filled?: boolean } = $props()
</script>

<svg
  aria-hidden="true"
  viewBox="0 0 24 24"
  width={size}
  height={size}
  fill={filled ? 'currentColor' : 'none'}
  stroke="currentColor"
  stroke-width="1.75"
  stroke-linecap="round"
  stroke-linejoin="round"><path d={paths[name]} /></svg
>

<style>
  svg {
    flex: none;
  }
</style>
