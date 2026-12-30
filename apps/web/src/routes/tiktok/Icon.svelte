<script lang="ts">
  let {
    name,
  }: {
    name: 'brand' | 'prev' | 'next' | 'open' | 'play' | 'feed' | 'close' | 'lock' | 'hide'
  } = $props()
</script>

<svg
  width="20"
  height="20"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-linejoin="round"
  stroke-linecap="round"
  stroke-width="1.8"
  aria-hidden="true"
>
  {#if name === 'brand'}
    <path
      fill="currentColor"
      stroke="none"
      d="M16 1.5c0 3 2.1 5.5 5.6 5.8v3.8c-2.2.1-4.1-.6-5.6-1.7v6.2c0 4-2.9 7-6.9 7a6.9 6.9 0 1 1 1.2-13.7V13a3.1 3.1 0 1 0 1.8 2.8V1.5Z"
    />
  {:else if name === 'prev'}
    <path d="m14.8 5-7 7 7 7" />
  {:else if name === 'next'}
    <path d="m9.2 5 7 7-7 7" />
  {:else if name === 'open'}
    <path d="M5 19 18.5 5.5M6.5 5.5h12v12" />
  {:else if name === 'play'}
    <path
      fill="currentColor"
      stroke="none"
      d="M5.5 3.8Q5.5 2.5 7 3.25L21 11.2Q22.2 12 21 12.8L7 20.75Q5.5 21.5 5.5 20.2Z"
    />
  {:else if name === 'feed'}
    <rect x="4" y="2" width="16" height="20" rx="3" /><path d="M10 8.5v7l5-3.5Z" />
  {:else if name === 'close'}
    <path d="M5 5l14 14m0-14L5 19" />
  {:else if name === 'lock'}
    <rect x="4.5" y="10" width="15" height="11" rx="2.5" /><path
      d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"
    />
  {:else}
    <path
      d="m2 2 20 20M9 5.8Q16.4 3.7 22 12q-1.1 2-3.3 4.1M6.3 6.9A18.2 18.2 0 0 0 2 12q6.7 9 14.8 5.5M9.8 9.8a3.1 3.1 0 0 0 4.4 4.4"
    />
  {/if}
</svg>
