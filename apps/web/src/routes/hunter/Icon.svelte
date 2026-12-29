<script lang="ts">
  const paths = {
    close: 'M4 5 6 3l6 7 6-7 2 2-6 7 6 7-2 2-6-7-6 7-2-2 6-7Z',
    eye: 'M1 12Q11-4 23 12 12 27 1 12Zm3 0q8 10 16 0-8-9-16 0Z',
    hidden:
      'm2 3 2-2 18 20-2 2-4-5Q7 21 1 12l5-5Zm2 9q4 5 10 4l-6-7Q5 10 4 12Zm6-7q8-2 13 7l-4 5-2-2 3-3q-3-4-8-4Z',
    out: 'M3 2h11v5h-2V4H7l3 2v14l-7 2Zm9 9h6l-2-4 7 5-7 5 2-4h-6Z',
    next: 'M8 4 17 12 8 20 7 19 13 12 7 5Z',
    down: 'M4 8 5 7 12 13 19 7 20 8 12 17Z',
    back: 'M1 12 11 4 8 10.5 22 11v2l-14 .5 3 6.5Z',
    external: 'm4 18 11-11-6-1 1-2h10v10l-2 1-1-6L6 20Z',
    flip: 'M2 3l3 3q8-8 15 0t-2 14q-8 5-14-3l2-1q6 6 12 0 4-6-2-10-5-3-9 2l3 3H2Z',
    download: 'M10 2h4v10l5-2-7 8-7-8 5 2ZM2 15h2v5h16v-5h2v7H2Z',
    copy: 'M3 2h13v3H6v12H3Zm5 5h10l4 4v11H8Zm2 2v11h10v-8h-4V9Z',
    check: 'm2 12 3-2 5 5L21 3l1 2-12 16Z',
  }
  export let name: keyof typeof paths
  export let size = 21
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="currentColor"
  fill-rule="evenodd"
  aria-hidden="true"
  focusable="false"
>
  <path d={paths[name]} />
  {#if name === 'eye'}
    <path d="M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0Zm2-1a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 1 0-2.4 0Z" />
  {/if}
</svg>

<style>
  svg {
    flex: none;
  }
</style>
