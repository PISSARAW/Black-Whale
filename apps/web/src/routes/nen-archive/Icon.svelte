<script lang="ts">
  const paths = {
    menu: 'M3 5h18M3 12h18M3 19h18',
    close: 'm6 6 12 12M6 18 18 6',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    mic: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2m-7 9v3',
    expand: 'M8 3H4Q3 3 3 4v4m13-5h4q1 0 1 1v4M3 16v4q0 1 1 1h4m8 0h4q1 0 1-1v-4',
    reduce: 'M3 8h5V3m8 0v5h5m-18 8h5v5m8 0v-5h5',
    plus: 'M4 12h16M12 4v16',
    minus: 'M4 12h16',
    reset:
      'M12 2v3m0 14v3M2 12h3m14 0h3m-3 0a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-5 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    spin: 'M14 20c-4 4-9-9-7-15q2-6 6-.6l2 3M5 9c-9 5 7 10 14 6 4-2 3-5-3-6M13 13l4 2-2 4M8 12q5-2 10 0',
    pause: 'M7 4h3v16H7zM15 4h3v16h-3z',
    play: 'M6 4Q6 2 8 3l12 8q2 1 0 2L8 21Q6 22 6 20z',
    left: 'M15 6l-6 6 6 6',
    right: 'M9 6l6 6-6 6',
    down: 'M6 9l6 6 6-6',
    keyboard:
      'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M9 15h6',
    sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
    moon: 'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z',
    language: 'M2 5h12M8 2v3m4 0Q10 13 3 17m2-9q2 5 6 7m1 6 5-12 5 12m-8-4h6',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 3h.1',
    send: 'M12 20V4m-7 7 7-7 7 7',
    sort: 'M5 4v16m-3-3 3 3 3-3M10 5h12M10 10h8m-8 5h4',
    check: 'm4 12 5 5L20 6',
    search: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',
  }
  export let name: keyof typeof paths
</script>

<svg
  aria-hidden="true"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.9"
  stroke-linecap="round"
  stroke-linejoin="round"><path d={paths[name]} /></svg
>
