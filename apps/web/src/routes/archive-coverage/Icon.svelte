<script lang="ts">
  let {
    name,
  }: {
    name:
      | 'bars'
      | 'trend'
      | 'info'
      | 'prev'
      | 'next'
      | 'map'
      | 'way'
      | 'net'
      | 'up-right'
      | 'down'
      | 'book'
      | 'hide'
  } = $props()
</script>

<svg
  class="coverage-icon"
  width="19"
  height="19"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.75"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {#if name === 'bars'}<path d="M4 20V10m5.3 10V4m5.4 16v-7M20 20V7" stroke-width="2.6" />
  {:else if name === 'trend'}<path d="m2 18 7-7 4 3 9-10m-7 0h7v7" stroke-width="2" />
  {:else if name === 'info'}<circle cx="12" cy="12" r="9.3" /><path
      d="M12 11v5m0-9v.3"
      stroke-width="2.2"
    />
  {:else if name === 'prev'}<path d="m14.8 5-7 7 7 7" />
  {:else if name === 'next'}<path d="m9.2 5 7 7-7 7" />
  {:else if name === 'map'}<path d="m2.5 5.5 6-3 7 3 6-3v16l-6 3-7-3-6 3zM8.5 2.5v16m7-13v16" />
  {:else if name === 'way'}<circle cx="5" cy="6" r="2.5" /><circle cx="19" cy="18" r="2.5" /><path
      d="M7.5 6H17c4.5 0 4.5 6 0 6H7c-4.5 0-4.5 6 0 6h9.5"
    />
  {:else if name === 'net'}<circle cx="12" cy="5" r="2.8" /><circle
      cx="5"
      cy="18.5"
      r="2.8"
    /><circle cx="19" cy="18.5" r="2.8" /><path d="m6.3 15.9 4.4-8.3m2.6 0 4.4 8.3m-9.9 2.6h8.4" />
  {:else if name === 'up-right'}<path d="M5 19 18.5 5.5M6.5 5.5h12v12" />
  {:else if name === 'down'}<path d="m6 9 6 6 6-6" />
  {:else if name === 'book'}<path
      d="M12 5.8C9.4 4 5.4 3.8 2 4.7v14c3.4-.9 7.4-.6 10 1.1 2.6-1.7 6.6-2 10-1.1v-14c-3.4-.9-7.4-.7-10 1.1Zm0 0v14"
    />
  {:else if name === 'hide'}<path
      d="M2.5 2.5 21.5 21.5M9 5.8q7.4-2.1 13 6.2-1.1 2-3.3 4.1M6.3 6.9A18.2 18.2 0 0 0 2 12q6.7 9 14.8 5.5M9.8 9.8a3.1 3.1 0 0 0 4.4 4.4"
    />
  {/if}
</svg>
