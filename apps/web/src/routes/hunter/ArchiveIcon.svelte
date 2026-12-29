<script lang="ts">
  export let name: 'terminal' | 'globe' | 'key' | 'book' | 'notes' | 'scroll' | 'disk' | 'saved'
  export let size = 26
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 32 32"
  fill="currentColor"
  stroke-linejoin="round"
  stroke-linecap="round"
  aria-hidden="true"
  focusable="false"
>
  {#if name === 'terminal'}
    <path d="M5 4 24 3l4 4v13l-4 3H6l-3-3V7Z" />
    <path class="ink" d="M6 7q9-1 16-1v13l-16 1Zm18-2 3 3v11l-3 2Z" />
    <path d="M8 9h4l3 4-3 4H8l3.3-4Zm12 0h-4l-3 4 3 4h4l-3-4ZM6 24h19l4 4H2Z" />
    <path class="etch" d="M7 26h8m3 0h1m2 0h1" />
  {:else if name === 'globe'}
    <g transform="rotate(-27 15 13)">
      <circle cx="15" cy="13" r="9.8" />
      <path
        class="etch"
        d="M15 3c-6 4-7 15 0 20 6-4 6-16 0-20ZM5 13h20M7 7q8 4 16 0M7 19q8-4 16 0"
      />
      <path fill="none" stroke="currentColor" stroke-width="2.1" d="M15 1a12.3 12.3 0 1 1 0 24.6" />
    </g>
    <path d="M17 24h3l1 3 5 1 1 2H10l1-2 5-1Z" />
  {:else if name === 'key'}
    <g transform="rotate(42 16 16)">
      <path
        fill-rule="evenodd"
        d="M13.5 13a7 7 0 1 1 5 0v11h4v5h-9ZM16 3.4a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 1 0 0-6.6Z"
      />
      <path d="M18 18h4v3h-4Zm-6-5h8v2H12Z" />
      <path class="etch" d="M16 16v11m3-1h1" />
    </g>
  {:else if name === 'book'}
    <path d="m1 8 2-1 1 16q6-.5 12 3 6-3 12-3l1-16 2 1-1 17q-7-.5-13 3h-2Q9 25 2 25Z" />
    <path d="M4 5q6-1 11 2.5L15 24Q10 21 5 21Zm24 0q-6-1-11 2.5V24q5-3 10-3Z" />
    <path
      class="etch"
      d="M7 9q3 0 6 1.7M7 12q3 0 6 1.7M7.5 15.5l3 .5M19 11l5-1.6M19 14l5-1.6M19 17l3-1"
    />
    <path class="ink" d="m21 5 3-.8-.4 9-1.3-1-1.5 2Z" />
  {:else if name === 'notes'}
    <g transform="rotate(-9 16 16)">
      <path d="M5 5h4v22h15v2H5ZM11 3h12l4 5v17H11Z" />
      <path
        class="ink"
        d="M22 3v6h5Zm-3.5 4.8 1.9 4.6 4.8.3-3.7 3.1 1.2 4.9-4.2-2.7-4.3 2.7 1.3-4.9-3.7-3.1 4.9-.3Z"
      />
      <path class="etch" d="M14 22.6h8" />
    </g>
  {:else if name === 'scroll'}
    <g transform="rotate(-27 16 16)">
      <path d="M4 7q-4 1-3 6 0 5 3 6h23q-4-7 0-12Z" />
      <ellipse cx="28" cy="13" rx="3.1" ry="6" />
      <ellipse class="ink" cx="28" cy="13" rx="1.6" ry="4.3" />
      <path class="etch" d="M2 15h23M6 9h5m8 0h4" />
      <path class="ink" d="M12 6h6q-3 6 0 14h-6q-3-8 0-14Z" />
      <path d="m12 18-3 10 3-2 2 2 2-10 1 10 2-2 3 1-4-10Z" />
      <circle cx="15" cy="17" r="4.5" stroke="var(--ocean)" stroke-width="1.5" />
      <circle class="ink" cx="15" cy="17" r="1.7" />
    </g>
  {:else}
    <path d="M4 3h20l5 5v21H4Z" />
    <path class="ink" d="M9 3h14v10H9Zm-2 13h19v12H7Z" />
    <path d="M17 4h4v7h-4ZM9 18h15v9H9Z" />
    <path class="etch" d="M11 21h10m-10 3h6" />
    {#if name === 'saved'}
      <circle class="ink" cx="23" cy="23" r="9" />
      <path fill="none" stroke="currentColor" stroke-width="3" d="m17.5 23 4 4 7.5-9" />
    {/if}
  {/if}
</svg>

<style>
  svg {
    display: block;
    flex: none;
  }
  .ink {
    fill: var(--ocean);
  }
  .etch {
    stroke: var(--ocean);
    stroke-width: 1.45;
    fill: none;
  }
</style>
