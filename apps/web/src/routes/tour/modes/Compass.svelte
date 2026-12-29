<svg
  viewBox="0 0 226 44"
  width="226"
  height="44"
  aria-hidden="true"
  fill="none"
  stroke="currentColor"
>
  <path d="M0 22h90m46 0h90M19 18h66m56 0h66M19 26h66m56 0h66" stroke-width=".8" />
  <path fill="currentColor" stroke="none" d="m2 22 5-2 5 2-5 2zm212 0 5-2 5 2-5 2z" />
  <circle cx="113" cy="22" r="15.5" stroke-width=".8" />
  <circle cx="113" cy="22" r="18" stroke-width="1.5" stroke-dasharray=".65 3.39" />
  <g transform="translate(113 22)">
    {#each [0, 90, 180, 270] as angle (angle)}
      <g transform={'rotate(' + angle + ')'}>
        <path fill="currentColor" stroke="none" d="M0-22 4-4 0 0Zm-9 13 6 3-2 2Z" />
        <path d="M0-22-4-4 0 0" stroke-width=".7" />
      </g>
    {/each}
  </g>
</svg>

<style>
  svg {
    height: auto;
    max-width: 100%;
    display: block;
  }
</style>
