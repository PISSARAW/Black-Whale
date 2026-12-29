<script lang="ts">
  let {
    name,
    size = 20,
  }: {
    name:
      | 'crown'
      | 'search'
      | 'down'
      | 'next'
      | 'back'
      | 'close'
      | 'book'
      | 'plus'
      | 'arrow'
      | 'outside'
    size?: number
  } = $props()
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 32 32"
  fill="none"
  stroke="currentColor"
  stroke-width="1.85"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {#if name === 'crown'}
    <g fill="currentColor" stroke="none">
      <path
        d="M3 9.5 10 15l6-10 6 10 7-5.5-3 13Q16 20 6 22.5ZM6 24.5Q16 22 26 24.5l-.4 3Q16 25.3 6.4 27.5Z"
      />
      <circle cx="2.7" cy="7.5" r="1.9" /><circle cx="29.3" cy="7.5" r="1.9" /><circle
        cx="16"
        cy="3"
        r="2.1"
      />
    </g>
    <path
      d="m16 11 3 4.7-3 4-3-4Z"
      stroke="var(--surface-void)"
      fill="#b94837"
      stroke-width="1.45"
    />
    <path d="m7 16 1.2 3m16.8-3-1.2 3" stroke="var(--surface-void)" stroke-width="1.4" />
  {:else if name === 'book'}
    <path
      fill="currentColor"
      stroke="none"
      d="M2 7.5 4 7l1 16q5-.5 11 3 6-3.5 11-3l1-16 2 .5-.8 18q-6-.7-12 3h-2q-6-3.7-12-3ZM5.2 4Q11 3.8 15 7v16.5Q11 21 6 21Zm21.6 0Q21 3.8 17 7v16.5Q21 21 26 21Z"
    />
    <path
      stroke="var(--surface-void)"
      stroke-width="1.4"
      d="m8 9 4.2 1.4M8 13l4.2 1.3M8 17l3 .9m8-1 4-1.4m-2-11-.3 7 1.8-1 1 1 .5-8"
    />
  {:else if name === 'search'}
    <circle cx="13.8" cy="13.8" r="9.5" /><path d="m21 21 7 7" stroke-width="2.7" />
  {:else if name === 'close'}<path d="m8 8 16 16M8 24 24 8" />
  {:else if name === 'plus'}<path d="M6 16h20M16 6v20" />
  {:else if name === 'next'}<path d="m12 7 9 9-9 9" />
  {:else if name === 'down'}<path d="m7 12 9 9 9-9" />
  {:else if name === 'back'}<path d="m20 7-9 9 9 9" />
  {:else if name === 'arrow'}<path d="M4 16h24m-9-9 9 9-9 9" />
  {:else}<path d="M7 25 25 7M9 7h16v16" />
  {/if}
</svg>
