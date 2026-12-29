<script lang="ts">
  const icons = {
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
