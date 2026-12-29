<script lang="ts">
  const paths = {
    back: 'm15 5-7 7 7 7',
    next: 'm9 5 7 7-7 7',
    down: 'm5 9 7 7 7-7',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    row: 'M2 5h8v14H2zM14 5h8v14h-8z',
    gamepad:
      'M8 5h8c3 0 4 2 5 6l1 5c.6 3-2 4-4 2l-3-3H9l-3 3c-2 2-4.6 1-4-2l1-5c1-4 2-6 5-6ZM6 10h4M8 8v4m7-1h.2M18 9h.2',
    pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
    online:
      'M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 1 0 0 7ZM2 20v-1a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v1m0-16.5a3.5 3.5 0 0 1 0 6.6m2 4.4a5 5 0 0 1 4 5.5',
    search: 'M18 10.5a7.5 7.5 0 1 0-15 0 7.5 7.5 0 1 0 15 0Zm-2 5.5 5 5',
    heart: 'M12 21C9 18.5 2 14 2 8.5 2 3 9 1 12 6c3-5 10-3 10 2.5C22 14 15 18.5 12 21Z',
    play: 'M6 4.5a1 1 0 0 1 1.5-.9L20 11a1.2 1.2 0 0 1 0 2L7.5 20.4a1 1 0 0 1-1.5-.9Z',
    arrow: 'M3 12h17m-7-7 7 7-7 7',
    refresh: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6',
    lock: 'M5 10h14v11H5Zm3 0V7a4 4 0 0 1 8 0v3m-4 5v1',
    check: 'm4 12 5 5L20 6',
    user: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0',
  }
  let {
    name,
    size = 20,
    filled = false,
  }: { name: keyof typeof paths; size?: number; filled?: boolean } = $props()
</script>

<svg
  viewBox="0 0 24 24"
  width={size}
  height={size}
  aria-hidden="true"
  fill={filled ? 'currentColor' : 'none'}
  stroke="currentColor"
  stroke-width="1.85"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d={paths[name]} />
</svg>
