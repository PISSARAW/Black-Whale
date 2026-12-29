<script lang="ts">
  const paths = {
    close: 'M6 6l12 12M18 6 6 18',
    eye: 'M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7S2 12 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    hidden:
      'm3 3 18 18 M9.5 5.4 12 5c6.3 0 10 7 10 7s-.8 1.6-2.5 3.3 M6 7C3.4 9 2 12 2 12s3.7 7 10 7q2 0 4.5-1.2 M10 10a3 3 0 0 0 4 4',
    user: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-1a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v1',
    sync: 'M4 10a8.3 8.3 0 0 1 14.5-3l1.5 2m0-5v5h-5 M20 14a8.3 8.3 0 0 1-14.5 3L4 15m0 5v-5h5',
    save: 'M6 3h12v18l-6-4-6 4z',
    book: 'M12 6C10 4 6 4 2 5v14c4-1 8-1 10 1 2-2 6-2 10-1V5c-4-1-8-1-10 1v14',
    shield: 'M12 2 4 5v6q0 7 8 11 8-4 8-11V5Z m-3.5 10 2.5 2.5 4.5-5',
    out: 'M10 3H5q-2 0-2 2v14q0 2 2 2h5 M10 12h11m-4-4 4 4-4 4',
    next: 'm9 6 6 6-6 6',
    back: 'M20 12H4m7-7-7 7 7 7',
    award: 'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 15l-1 7 5-3 5 3-1-7',
    external: 'M6 18 18 6M7 6h11v11',
    flip: 'M3 11a9 9 0 1 1 3 8M3 5v6h6',
    download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
    copy: 'M9 9h12v12H9zM15 5V3H3v12h2',
    check: 'm4 12 5 5L20 6',
  }
  export let name: keyof typeof paths
  export let size = 21
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  focusable="false"
>
  <path d={paths[name]} />
</svg>

<style>
  svg {
    flex: none;
  }
</style>
