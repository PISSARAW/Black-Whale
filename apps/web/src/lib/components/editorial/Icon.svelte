<script lang="ts">
  const paths = {
    pen: 'M4 20l5-1 12-12-4-4L5 15zM14 6l4 4M3 22h18',
    book: 'M6 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14V3zM3 18a3 3 0 0 1 3-3h14M8 3v8l3-2 3 2V3',
    paper: 'M5 5H2v14a2 2 0 0 0 4 0V3h16v16a2 2 0 0 1-2 2H4M10 7h8m-8 4h3v5h-3zM16 11h2m-2 5h2',
    external: 'M14 3h7v7m0-7L10 14m9 0v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5',

    search: 'M20.5 20.5 16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z',
    bell: 'M4 17h16l-2-3V9a6 6 0 0 0-12 0v5l-2 3ZM10 20a2.5 2.5 0 0 0 4 0M12 3V1.6',
    bookmark: 'M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 17l-6.5 4Z',
    tune: 'M3 6h3m5 0h10M3 12h10m5 0h3M3 18h3m5 0h10M11 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm7 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm-7 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
    film: 'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4M7 12h10',
    theory: 'M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8ZM10 21h4m-2-4v-6m-2-1 2 2 2-2',
    chapter: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Zm0 0v15',
    left: 'm14.5 5-7 7 7 7',
    right: 'm9.5 5 7 7-7 7',
    arrow: 'M4 12h16m-6-6 6 6-6 6',
    play: 'M6 4.7a.8.8 0 0 1 1.2-.7l12.3 7.3a.8.8 0 0 1 0 1.4L7.2 20a.8.8 0 0 1-1.2-.7Z',
    close: 'M6 6l12 12M6 18 18 6',
    check: 'm4 12 5 5L20 6',
    plus: 'M5 12h14M12 5v14',
    hide: 'M3 3l18 18M9 5.5Q16 3 22 12q-1 2-4 4.5M5.6 7Q3 9 2 12q6 10 14 6M9 9a4 4 0 0 0 6 6',
    share:
      'M8 14l8 4M8 10l8-4M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm0 14a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    person: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0',
    grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    list: 'M3 5h4v4H3zM3 15h4v4H3zM11 5h10M11 9h7M11 15h10m-10 4h7',
    more: 'M5 12h.1M12 12h.1M19 12h.1',
    link: 'm9 15 6-6M7 12l-2 2a4 4 0 0 0 6 6l3-3M10 7l3-3a4 4 0 1 1 6 6l-2 2',
    up: 'M12 21V4m-7 7 7-7 7 7',
    spark: 'M10 4q0 8-8 9 8 1 8 9 1-8 9-9-8-1-9-9ZM19 2v6m-3-3h6',
  }
  let {
    name,
    size = 20,
    filled = false,
  }: { name: keyof typeof paths; size?: number; filled?: boolean } = $props()
</script>

<svg
  aria-hidden="true"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill={filled ? 'currentColor' : 'none'}
  stroke="currentColor"
  stroke-width={name === 'more' ? 3.4 : 1.7}
  stroke-linejoin="round"
  stroke-linecap="round"
>
  <path d={paths[name]} />
</svg>
