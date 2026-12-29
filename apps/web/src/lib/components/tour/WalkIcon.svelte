<script lang="ts">
  const paths = {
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
