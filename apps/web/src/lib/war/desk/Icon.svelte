<script lang="ts">
  const paths = {
    board: 'M12 2 2 7.5 12 13 22 7.5 12 2ZM2 7.5v9L12 22l10-5.5v-9M12 13v9',
    rotate: 'M9 5 5 8l4 3M5 8h7c6 0 10 2 10 5s-4 5-10 5S2 16 2 13',
    centre: 'M2 12h5m10 0h5M12 2v5m0 10v5M12 4a8 8 0 1 1 0 16 8 8 0 1 1 0-16Z',
    people:
      'M7 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-6 8a6 6 0 0 1 12 0m2-16a4 4 0 0 1 0 8m1 2a6 6 0 0 1 6 6',
    plan: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15',
    compare: 'M12 3v17m-5 1h10M4 7l8-2 8 2M5 7l-4 8h8zM19 7l-4 8h8z',
    notes: 'M16 3H5v18h14v-9M3 7h4m-4 5h4m-4 5h4M10 15l1-4 8-8 3 3-8 8z',
    down: 'm6 9 6 6 6-6',
    back: 'm15 6-6 6 6 6',
    right: 'm9 6 6 6-6 6',
    arrow: 'M3 12h17m-6-6 6 6-6 6',
    out: 'M5 19 19 5M6 5h13v13',
    folder: 'M2 19V5h7l3 3h10v11zM3 11h18',
    close: 'M5 5l14 14m0-14L5 19',
    connect: 'M9 15l6-6M6 12l-2 2a4 4 0 0 0 6 6l3-3M11 7l3-3a4 4 0 1 1 6 6l-2 2',
    reset: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
    check: 'M4 12l5 5L20 6',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    search: 'M18 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 5 6',
    move: 'M2 12h20M12 2v20M9 5l3-3 3 3M5 9l-3 3 3 3m14-6 3 3-3 3M9 19l3 3 3-3',
    expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    collapse: 'M3 9h6V3m6 0v6h6m0 6h-6m-6 0v-6H3',
    plus: 'M4 12h16M12 4v16',
    minus: 'M4 12h16',
  }
  let { name, size = 18 }: { name: keyof typeof paths; size?: number } = $props()
</script>

<svg
  aria-hidden="true"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.65"
  stroke-linecap="round"
  stroke-linejoin="round"><path d={paths[name]} /></svg
>
