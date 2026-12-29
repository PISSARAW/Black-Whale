<script lang="ts" module>
  const paths = {
    search: 'M21 21l-5-5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    shelf: 'M3 4v16M7 4v16M12 4v16M16 4l5 16',
    filter: 'M3 7h3m4 0h11M3 17h11m4 0h3 M6 5h4v4H6zM14 15h4v4h-4z',
    save: 'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1z',
    copy: 'M9 15l6-6m-4-3 2-2a5 5 0 0 1 7 7l-3 3m-4 4-2 2a5 5 0 0 1-7-7l3-3',
    highlight: 'M4 16l2 2 4-1L21 6l-4-4L6 13zM2 21h15',
    note: 'M12 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M10 15l1-4 8-8 3 3-8 8z',
    room: 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
    deck: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    graph: 'M9 2h6v5H9zM2 17h6v5H2zm14 0h6v5h-6zM12 7v5m-7 5v-5h14v5',
    expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    shrink: 'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
    reset: 'M4 11a8 8 0 1 1 2 7M4 5v6h6',
    plus: 'M4 12h16M12 4v16',
    minus: 'M4 12h16',
    close: 'M5 5l14 14M19 5 5 19',
    next: 'M9 5l7 7-7 7',
    arrow: 'M3 12h18m-7-7 7 7-7 7',
    external: 'M6 18 18 6M6 6h12v12',
    pin: 'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12zM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    check: 'M4 12l5 5L20 6',
  }
  export type SymbolName = keyof typeof paths
</script>

<script lang="ts">
  let {
    name,
    size = 18,
    filled = false,
  }: { name: SymbolName; size?: number; filled?: boolean } = $props()
</script>

<svg
  aria-hidden="true"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill={filled ? 'currentColor' : 'none'}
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
