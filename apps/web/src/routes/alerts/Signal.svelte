<script lang="ts" module>
  const paths = {
    radar: 'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 8-8M12 12h.1',
    bell: 'M4 17h16l-2-3V9A6 6 0 0 0 6 9v5zM10 20q2 3 4 0M12 2V1',
    journal: 'M3 5h18v14H3zm0 8h5l2 3h4l2-3h5',
    rules: 'M2 7h6m4 0h10M2 17h11m4 0h5M8 5h4v4H8zM13 15h4v4h-4z',
    flag: 'M5 21V4m0 1q3-3 7-1t7 0v10q-3 2-7 0t-7 0',
    back: 'M20 12H4m7-7-7 7 7 7',
    decks: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    edit: 'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
    waveform: 'M1 12h4l2-5 3 11 4-15 3 13 2-4h4',
  }
</script>

<script lang="ts">
  let { name, size = 21 }: { name: keyof typeof paths; size?: number } = $props()
</script>

<svg
  aria-hidden="true"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"><path d={paths[name]} /></svg
>
