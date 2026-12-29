<script lang="ts">
  export let name: keyof typeof paths
  export let size = 20
  const paths = {
    book: 'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14',
    affinity: 'M12 2l9 5v10l-9 5-9-5V7zM12 2v20M3 7l18 10M3 17 21 7',
    hatsu:
      'M12 22c5 0 8-3 8-8 0-3-1-5-3-7 .5 3-1 4-2 4 0-4-1-7-5-10 1 7-6 7-6 14 0 4 4 7 8 7ZM12 22q-5-2 0-8 5 6 0 8Z',
    files: 'M2 7V5a1 1 0 0 1 1-1h6l2 3h10q1 0 1 1v11q0 1-1 1H3q-1 0-1-1zM2 10h20',
    field: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM17 7l-3 7-7 3 3-7Z',
    dojo: 'M2 4q10 3 20 0M3 10h18M7 6 6 21M17 6l1 15M12 6v4M4 21h4m8 0h4',
    chapters: 'M8 5h14M8 12h14M8 19h14M2 5h1M2 12h1M2 19h1',
    check: 'm4 12 5 5L20 6',
    close: 'M5 5l14 14m0-14L5 19',
    help: 'M20 15a3 3 0 0 1-3 3h-6l-7 4v-5q-2 0-2-3V6q0-3 3-3h12q4 0 4 3v9h-1ZM6 8h11M6 13h7',
    enlarge: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    down: 'm6 9 6 6 6-6',
    double:
      'M7 3a3 3 0 1 1 0 6 3 3 0 1 1 0-6ZM1 20v-3a6 6 0 0 1 12 0v3M15 3a3 3 0 1 1 0 6m1 2a6 6 0 0 1 6 6v3',
    back: 'm15 5-7 7 7 7',
    forward: 'm9 5 7 7-7 7',
    medal: 'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM8 15 6 22l6-3 6 3-2-7',
    lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  }
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.7"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d={paths[name]} />
</svg>
