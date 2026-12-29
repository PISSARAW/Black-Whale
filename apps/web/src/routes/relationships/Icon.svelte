<script lang="ts">
  const paths = {
    pin: 'M19 10q0 5-7 12Q5 15 5 10a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    person: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 1 1 16 0Z',
    nen: 'M14 2 4 14h7l-1 8 10-12h-7z',
    eye: 'M2 12Q12 -3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    board: 'M3 4H21V20H3ZM7 8h4v5H7ZM14 12h3v4h-3Z',
    compare: 'M3 5h7v14H3zM14 5h7v14h-7z',
    route:
      'M7 6a2 2 0 1 0-4 0 2 2 0 0 0 4 0ZM7 6h10a3 3 0 1 1 0 6H7a3 3 0 0 0 0 6h10m0 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z',
    index: 'M4 3.5h16q1 0 1 1v15q0 1-1 1H4q-1 0-1-1v-15q0-1 1-1ZM9 4v16M5.5 8h1m-1 3h1',
    info: 'M4 3.5h16q1 0 1 1v15q0 1-1 1H4q-1 0-1-1v-15q0-1 1-1ZM15 4v16',
    close: 'M6 6l12 12M6 18 18 6',
    upRight: 'M5 19 19 5M7 5h12v12',
    right: 'm9 6 6 6-6 6',
    left: 'm15 6-6 6 6 6',
    down: 'm6 9 6 6 6-6',
    back: 'M20 12H4m7-7-7 7 7 7',
    plus: 'M4 12h16M12 4v16',
    minus: 'M4 12h16',
    graph:
      'M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm14 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6 15l4.7-7.3m2.6 0L18 15M8 18h8',
    tree: 'M9 3h6v5H9zM2 16h6v5H2zm14 0h6v5h-6zM12 8v4M5 16v-4h14v4',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
    fit: 'M3 9V4h5M3 15v5h5m8-16h5v5m0 6v5h-5M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    reset: 'M4 4v6h6M4 10a8.3 8.3 0 1 1 .8 6',
    link: 'm8.7 15.3 6.6-6.6M9 6l2-2a6 6 0 0 1 9 9l-2 2M6 9l-2 2a6 6 0 0 0 9 9l2-2',
    check: 'm4 12 5 5L20 6',
    note: 'M4 4h16v10l-6 6H4zM14 20v-6h6M8 8h8m-8 4h3',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    filter:
      'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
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
  stroke-width="1.75"
  stroke-linecap="round"
  stroke-linejoin="round"><path d={paths[name]} /></svg
>
