<script lang="ts">
  const paths = {
    menu: 'M3 6h18M3 12h18M3 18h18',
    down: 'm6 9 6 6 6-6',
    back: 'm15 6-6 6 6 6',
    collapse: 'M3 3h18v18H3zM9 3v18',
    calendar: 'M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16m-12 5h2m4 0h2',
    target:
      'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    exit: 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    fit: 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
    next: 'M6 5l9 7-9 7ZM19 5v14',
    previous: 'M18 5l-9 7 9 7ZM5 5v14',
    play: 'M7 4v16l13-8Z',
    pause: 'M6 5h4v14H6ZM14 5h4v14h-4Z',
    check: 'm4 12 5 5L20 6',
    more: 'm9 6 6 6-6 6',
    external: 'M5 19 19 5M6 5h13v13',
    reset: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  }
  let { name }: { name: keyof typeof paths } = $props()
</script>

<svg
  width="18"
  height="18"
  viewBox="0 0 24 24"
  fill={['pause', 'play'].includes(name) ? 'currentColor' : 'none'}
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d={paths[name]} />
</svg>
