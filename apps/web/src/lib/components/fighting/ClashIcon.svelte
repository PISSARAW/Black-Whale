<script lang="ts">
  const paths = {
    fight:
      'M4 3l4 1 12 13-3 3L4 7zM14 20l6-6m-2 4 3 3M5 21l4-4M4 14l6 6M15 8l4-4 2-1-1 4-3 3M9 14l-3 3',
    solo: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0',
    pair: 'M11 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM1 20a6.5 6 0 0 1 13 0M15 5a3.5 3.5 0 1 1 0 6.5M16 14a6 6 0 0 1 6 6',
    online: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
    target:
      'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-5 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 1v4m0 14v4M1 12h4m14 0h4',
    dots: 'M4 11h2v2H4zM11 11h2v2h-2zM18 11h2v2h-2z',
    arrow: 'm9 6 6 6-6 6',
    back: 'm15 6-6 6 6 6',
    swap: 'M3 8h17l-4-4m5 12H4l4 4',
    play: 'M7 4v16l13-8Z',
    pause: 'M8 5v14m8-14v14',
    close: 'M5 5l14 14m0-14L5 19',
    sound: 'M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
    mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
    settings: 'M3 6h4m4 0h10M3 18h10m4 0h4M7 4h4v4H7zm6 12h4v4h-4z',
    expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    exit: 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',
    film: 'M3 5h18v14H3ZM7 5v14M17 5v14M3 10h4m10 0h4M3 14h4m10 0h4',
    cup: 'M7 3h10v6a5 5 0 1 1-10 0ZM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v6m-5 1h10',
    place: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2 5.5 5 5',
  }
  export let name: keyof typeof paths
</script>

<svg
  aria-hidden="true"
  width="20"
  height="20"
  viewBox="0 0 24 24"
  fill={name === 'play' ? 'currentColor' : 'none'}
  stroke="currentColor"
  stroke-width="1.65"
  stroke-linecap="round"
  stroke-linejoin="round"><path d={paths[name]} /></svg
>
