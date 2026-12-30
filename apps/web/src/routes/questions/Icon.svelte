<script lang="ts">
  const paths = {
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
    filter:
      'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm8 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    star: 'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z',
    history: 'M3 4v5h5M3 9a9 9 0 1 1 1 8m8-10v5l3 2',
    book: 'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    menu: 'M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3',
    arrow: 'M4 12h16m-7-7 7 7-7 7',
    next: 'm9 6 6 6-6 6',
    back: 'M20 12H4m7-7-7 7 7 7',
    close: 'M5 5l14 14m0-14L5 19',
    plus: 'M4 12h16M12 4v16',
    minus: 'M4 12h16',
    copy: 'M9 8h11v13H9zM5 16H3V3h11v2',
    share: 'M12 15V3m-5 5 5-5 5 5M5 11H3v10h18V11h-2',
    cite: 'M3 6h7v7l-4 5H3l3-5H3zM14 6h7v7l-4 5h-3l3-5h-3Z',
    check: 'm4 12 5 5L20 6',
    pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
    link: 'M8 16l8-8M10 6l2-2a5.6 5.6 0 0 1 8 8l-2 2M6 10l-2 2a5.6 5.6 0 0 0 8 8l2-2',
  }
  let {
    name,
    size = 18,
    fill = false,
  }: { name: keyof typeof paths; size?: number; fill?: boolean } = $props()
</script>

<svg
  aria-hidden="true"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill={fill ? 'currentColor' : 'none'}
  stroke="currentColor"
  stroke-width="1.7"
  stroke-linecap="round"
  stroke-linejoin="round"><path d={paths[name]} /></svg
>
