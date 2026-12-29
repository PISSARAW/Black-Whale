<script lang="ts">
  const paths = {
    play: 'M3 4h18v14H3zM10 8l5 3-5 3zM8 21h8M12 18v3',
    move: 'M5 3 20 13 13 14 9 21Z',
    select: 'M3 8V3h5m8 0h5v5M3 16v5h5m13-5v5h-5M9 3h2m2 0h1M9 21h2m2 0h1M3 11v2m18 0v-2',
    text: 'M4 8V4h16v4M12 4v16M8 20h8',
    note: 'M4 4h16v10l-6 6H4zM14 20v-6h6M8 8h8m-8 4h3',
    pen: 'm4 15 11-11 5 5L9 20l-6 1zM13 6l5 5M4 15l5 5',
    box: 'M3 5h18v14H3Z',
    ellipse: 'M21 12a9 8 0 1 1-18 0 9 8 0 1 1 18 0Z',
    arrow: 'M4 20 20 4M10 4h10v10',
    upload: 'M20 11 11 20a6 6 0 0 1-8-8l9-9a4 4 0 0 1 6 6l-9 9a2 2 0 0 1-3-3l8-8',
    undo: 'M9 5 3 11l6 6M3 11h12q6 0 6 7',
    redo: 'M15 5l6 6-6 6m6-6H9q-6 0-6 7',
    layer: 'm2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
    more: 'M5 11h1v2H5ZM11.5 11h1v2h-1zm6.5 0h1v2h-1z',
    trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    copy: 'M8 8h12v13H8zM15 8V3H3v13h5',
    lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3',
    share: 'M12 15V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2',
    group: 'M3 3h11v11H3ZM10 14v7h11V10h-7',
    align: 'M12 3v18M3 7h18v3H3ZM6 14h12v3H6Z',
    vAlign: 'M3 12h18M7 3v18h3V3ZM14 6v12h3V6Z',
  }
  let { name }: { name: keyof typeof paths } = $props()
</script>

<svg
  width="19"
  height="19"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.75"
  stroke-linejoin="round"
  stroke-linecap="round"
  aria-hidden="true"><path d={paths[name]} /></svg
>
