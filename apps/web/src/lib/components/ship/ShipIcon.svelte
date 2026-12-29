<script lang="ts">
  const paths = {
    search: 'M20.5 20.5 16 16 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z',
    route:
      'M10 3 2 11q-1 1 0 2l9 9q1 1 2 0l9-9q1-1 0-2l-9-9q-1-1-3 1Z M9 15v-3q0-1 1-1h6m-2-2 2 2-2 2',
    place:
      'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
    character: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z M4 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2',
    object: 'm12 2 9 5v10l-9 5-9-5V7Z M3 7l9 5 9-5m-9 5v10',
    event: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z M12 7v5l3 2',
    save: 'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z',
    share: 'M9 14l6-6 M10 6l1-1a5 5 0 0 1 8 7l-2 2 M14 18l-1 1a5 5 0 0 1-8-7l2-2',
    guide: 'M12 3 2 7v14l10-4 10 4V7Z M12 3v14',
    layers: 'm12 3 10 5-10 5L2 8Z M2 12l10 5 10-5M2 16l10 5 10-5',
    eye: 'M2 12q10-15 20 0-10 15-20 0Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    close: 'M6 6l12 12M6 18 18 6',
    arrow: 'M4 12h16m-6-6 6 6-6 6',
    swap: 'M8 3v18m-4-4 4 4 4-4M16 21V3m-4 4 4-4 4 4',
    ship: 'M2 12l10-4 10 4-4 7m-12 0-4-7m4-2V5h12v5M12 5V2m0 6v8M3 20q5 3 9-1 4 4 9 1',
  }
  let { name }: { name: keyof typeof paths } = $props()
</script>

<svg
  width="20"
  height="20"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.7"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d={paths[name]} />
</svg>
