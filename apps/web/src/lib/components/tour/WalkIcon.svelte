<script lang="ts">
  const paths = {
    deck: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    plan: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
    find: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
    options: 'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM7 16h4v4H7z',
    full: 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
    close: 'M5 5l14 14M19 5 5 19',
    clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2',
    share: 'M12 15V3m-5 5 5-5 5 5M6 11H4v10h16V11h-2',
    tools: 'M3 7h3l2-3h8l2 3h3v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    expand: 'M5 10V5h5m4 0h5v5M5 14v5h5m4 0h5v-5',
    minus: 'M5 12h14',
    check: 'M4 13l5 5L20 6',
    arrow: 'm4 16 8-8 8 8',
    down: 'm6 9 6 6 6-6',
    open: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3q-8 9 0 18 8-9 0-18Z',
    street:
      'M12 22c3-4 7-8 7-13A7 7 0 1 0 5 9c0 5 4 9 7 13ZM9.5 9a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0Z',
    cinema: 'M3 5h18v14H3zM7 5v14m10-14v14M3 10h4m10 0h4M3 14h4m10 0h4M10 9l4 3-4 3z',
    pause: 'M8 5v14m8-14v14',
    play: 'M6 4l13 8-13 8Z',
    more: 'M5 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm7 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm7 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z',
    museum: 'm2 8 10-5 10 5H2Zm3 3v7m5-7v7m4-7v7m5-7v7M2 21h20',
    minimal: 'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M9 12h6',
    eye: 'M2 12Q12 -3 22 12 12 27 2 12ZM9 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0Z',
    split: 'M3 4h18v16H3zM14 4v16',
    arrows: 'M5 18l7-14 7 14-7-3-7 3Z',
    hidden: 'M3 3l18 18M8 12l-3 6 7-3 4 2m1-4L12 4l-2 4',
  }
  let { name }: { name: keyof typeof paths } = $props()
</script>

<svg
  width="20"
  height="20"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"><path d={paths[name]} /></svg
>
