<script lang="ts">
  const icons = {
    pause: 'M6 4h3v16H6zM15 4h3v16h-3z',
    more: 'M5 11a1 1 0 1 0 .01 0M12 11a1 1 0 1 0 .01 0M19 11a1 1 0 1 0 .01 0',
    down: 'm6 9 6 6 6-6',
    back: 'm10 5-7 7 7 7M3 12h18',
    reel: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 22h10M10 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m0 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0M5 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0m10 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0',

    play: 'M6 4v16l14-8z',
    heart:
      'M20.8 4.8a5.6 5.6 0 0 0-7.9 0l-.9.9-.9-.9a5.6 5.6 0 0 0-7.9 7.9L12 21l8.8-8.3a5.6 5.6 0 0 0 0-7.9Z',
    plus: 'M3 5h14M3 11h10M3 17h7M18 13v9M13.5 17.5h9',
    next: 'm9 5 7 7-7 7',
    prev: 'm15 5-7 7 7 7',
    close: 'M6 6l12 12M6 18 18 6',
    search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 5.5 5.5',
    library: 'M4 4v16M9 4v16M14 5l6 14',
    trailer: 'M3 9h18v11H3zM3 9l-1-4 18-3 1 4zM7 4l3 3m4-4 3 3',
    sort: 'M3 6h12M3 12h8M3 18h5M18 8v12m-4-4 4 4 4-4',
    check: 'm4 12 5 5L20 6',
    tune: 'M3 7h3m5 0h10M3 17h10m5 0h3M6 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M13 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  }
  let {
    name,
    size = 18,
    fill = false,
  }: { name: keyof typeof icons; size?: number; fill?: boolean } = $props()
</script>

<svg
  aria-hidden="true"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill={fill ? 'currentColor' : 'none'}
  stroke="currentColor"
  stroke-linecap="round"
  stroke-linejoin="round"
  stroke-width="1.8"
>
  <path d={icons[name]} />
</svg>
