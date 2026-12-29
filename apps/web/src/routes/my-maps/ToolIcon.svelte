<script lang="ts">
  const icons = {
    layers: 'M2 8 12 3 22 8 12 13ZM2 12l10 5 10-5M2 16l10 5 10-5',
    cloud: 'M6 19a5 5 0 0 1-1-10 7 7 0 0 1 13.5 1A4.5 4.5 0 0 1 18 19Z',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 7-6 13 0 20 6-7 6-13 0-20Z',
    photo: 'M3 4h18v16H3ZM3 17l6-6 5 5 3-3 4 4M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
    play: 'M6 3l14 9-14 9Z',
    pause: 'M7 4v16M17 4v16',
    next: 'M5 5l10 7-10 7ZM19 5v14',
    previous: 'M19 5 9 12l10 7ZM5 5v14',
    clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',

    table: 'M3 4h18v16H3ZM3 10h18M3 15h18M10 10v10',
    filter: 'M3 5h18l-7 8v6l-4 2v-8Z',
    expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
    select: 'M5 3l15 10-7 1-3 7Z',
    pin: 'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    person: 'M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2Z M16 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    star: 'm12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
    flag: 'M5 22V4c6-5 9 4 15 0v11c-6 4-9-5-15 0',
    danger: 'M12 3 1 21h22ZM12 10v4m0 3v.2',
    eye: 'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    hidden: 'M3 3l18 18M9 5Q17 3 22 12l-3 4M5 8l-3 4q6 10 14 6',
    key: 'M13 11a5 5 0 1 0-1-2L2 19v3h5v-3h3v-4Z',
    line: 'M3 17 10 6l5 8 6-8M2 16h2v2H2zM20 5h2v2h-2Z',
    arrow: 'm4 20 16-16M9 4h11v11',
    zone: 'M4 6 15 3l6 10-6 8-12-3ZM8 17l8-10m-3 11 5-6M6 13l5-6',
    route: 'M7 6h10a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h8m-3-3 3 3-3 3M7 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    library: 'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z',
    panel: 'M3 4h18v16H3ZM9 4v16',
    export: 'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
    import: 'M12 15V3m-5 5 5-5 5 5M4 15v6h16v-6',
    close: 'M5 5l14 14m0-14L5 19',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    undo: 'm8 4-5 5 5 5M3 9h11a6 6 0 0 1 0 12h-2',
    redo: 'm16 4 5 5-5 5M21 9H10a6 6 0 0 0 0 12h2',
    edit: 'm4 16 12-12a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1 1-5ZM14 6l4 4',
    back: 'M20 12H4m7-7-7 7 7 7',
    up: 'M12 20V4m-7 7 7-7 7 7',
    down: 'M12 4v16m-7-7 7 7 7-7',
    move: 'M2 12h20m-3-3 3 3-3 3M5 9l-3 3 3 3M12 2v20M9 5l3-3 3 3M9 19l3 3 3-3',
    delete: 'M4 6h16M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7',
    target:
      'M21 12h-4M7 12H3m9-9v4m0 10v4m7-9a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-6 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
    share:
      'M18 5 6 12l12 7 M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm13 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    save: 'M4 3h13l4 4v14H4ZM8 3v6h8V3M8 21v-8h9v8',
    copy: 'M8 8h12v13H8zM4 16H3V3h12v1',
    check: 'm4 12 5 5L20 6',
    more: 'M5 12h.2M12 12h.2M19 12h.2',
    past: 'M4 5v5h5m-5 0a8.5 8.5 0 1 1 1 7M12 7v5l3 2',
  }
  let { name, size = 18 }: { name: keyof typeof icons; size?: number } = $props()
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width={name === 'more' ? 3.4 : 1.75}
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"><path d={icons[name]} /></svg
>
