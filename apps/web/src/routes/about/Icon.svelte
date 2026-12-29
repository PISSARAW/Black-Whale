<script lang="ts">
  let {
    name,
  }: {
    name:
      | 'compass'
      | 'book'
      | 'hide'
      | 'people'
      | 'arrow-down'
      | 'up-right'
      | 'down'
      | 'git'
      | 'YouTube'
      | 'TikTok'
      | 'X'
  } = $props()
</script>

<svg
  class="about-icon"
  width="20"
  height="20"
  aria-hidden="true"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.75"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  {#if name === 'compass'}
    <circle cx="12" cy="12" r="9.5" /><path d="m16.6 7.4-2.8 6.4-6.4 2.8 2.8-6.4Z" />
  {:else if name === 'book'}
    <path
      d="M12 5.8C9.4 4 5.4 3.8 2 4.7v14c3.4-.9 7.4-.6 10 1.1 2.6-1.7 6.6-2 10-1.1v-14c-3.4-.9-7.4-.7-10 1.1Zm0 0v14"
    />
  {:else if name === 'hide'}
    <path
      d="M2.5 2.5 21.5 21.5M9 5.8q7.4-2.1 13 6.2-1.1 2-3.3 4.1M6.3 6.9A18.2 18.2 0 0 0 2 12q6.7 9 14.8 5.5M9.8 9.8a3.1 3.1 0 0 0 4.4 4.4"
    />
  {:else if name === 'people'}
    <circle cx="9" cy="7.5" r="3.5" /><path
      d="M2 20v-1.4c0-3.1 3.3-4.9 7-4.9s7 1.8 7 4.9V20M16 4.3c3.7.7 3.7 5.7 0 6.4m2 3.6c2.4.7 4 2.1 4 4.2V20"
    />
  {:else if name === 'arrow-down'}
    <path d="M12 3.5v17m-7-7 7 7 7-7" />
  {:else if name === 'up-right'}
    <path d="M5 19 18.5 5.5M6.5 5.5h12v12" />
  {:else if name === 'down'}
    <path d="m6 9 6 6 6-6" />
  {:else if name === 'git'}
    <g fill="currentColor" stroke="none"
      ><path
        d="M12 .8A11.5 11.5 0 0 0 8.4 23.2c.6.1.8-.2.8-.6v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.7.4-1.3.8-1.5-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.1-1.2 3.1-1.2.7 1.6.3 2.8.2 3.1.7.8 1.1 1.8 1.1 3.1 0 4.4-2.7 5.4-5.3 5.7.5.4.8 1.1.8 2.2v3c0 .4.2.7.8.6A11.5 11.5 0 0 0 12 .8Z"
      /></g
    >
  {:else if name === 'YouTube'}
    <g stroke="none" fill="currentColor"
      ><path
        fill-rule="evenodd"
        d="M23 7.2c-.3-1.5-1.4-2.6-2.9-2.9C17.9 4 15 4 12 4s-5.9 0-8.1.3C2.4 4.6 1.3 5.7 1 7.2.7 8.8.7 10.6.7 12s0 3.2.3 4.8c.3 1.5 1.4 2.6 2.9 2.9 2.2.3 5.1.3 8.1.3s5.9 0 8.1-.3c1.5-.3 2.6-1.4 2.9-2.9.3-1.6.3-3.4.3-4.8s0-3.2-.3-4.8ZM9.7 8.4l6.2 3.6-6.2 3.6Z"
      /></g
    >
  {:else if name === 'TikTok'}
    <g stroke="none" fill="currentColor"
      ><path
        d="M16 1.5c0 3 2.1 5.5 5.6 5.8v3.8c-2.2.1-4.1-.6-5.6-1.7v6.2c0 4-2.9 7-6.9 7a6.9 6.9 0 1 1 1.2-13.7V13a3.1 3.1 0 1 0 1.8 2.8V1.5Z"
      /></g
    >
  {:else if name === 'X'}
    <g stroke="none" fill="currentColor"
      ><path
        fill-rule="evenodd"
        d="M1 1.7h6.6l5.8 7.9 6.9-7.9h2.3l-8.1 9.2L23 22.3h-6.7l-6.2-8.4-7.4 8.4H.5l8.6-9.8ZM4.3 3.4l12.8 17.2h2.5L6.8 3.4Z"
      /></g
    >
  {/if}
</svg>
