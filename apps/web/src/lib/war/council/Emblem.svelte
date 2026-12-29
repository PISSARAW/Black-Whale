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
      | 'plan'
      | 'tree'
      | 'seal'
      | 'portraits'
      | 'ship'
      | 'arrow'
      | 'outside'
    size?: number
  } = $props()
</script>

<svg
  width={size}
  height={name === 'ship' ? size / 2 : size}
  viewBox={name === 'ship' ? '0 0 80 38' : name === 'crown' ? '0 0 36 36' : '0 0 32 32'}
  fill="none"
  stroke="currentColor"
  stroke-width="1.85"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {#if name === 'crown'}
    <g stroke="none">
      <path
        d="M3 9 10 16 18 5 26 16 33 9 29 26Q18 23 7 26Z"
        fill="#d9b469"
        stroke="#181614"
        stroke-width="1.5"
      />
      <path d="M7 27Q18 24 29 27L28.7 31Q18 28 7.3 31Z" fill="#f3d996" />
      <path d="M18 11 21.5 17 18 22 14.5 17Z" fill="#cd4c32" stroke="#181614" stroke-width="1.5" />
      <path d="M9 18 11 22M27 18 25 22" stroke="#30231e" stroke-width="2" />
      <g fill="#f1d899"
        ><circle cx="3" cy="8" r="2" /><circle cx="18" cy="4" r="2.2" /><circle
          cx="33"
          cy="8"
          r="2"
        /></g
      >
    </g>
  {:else if name === 'book'}
    <g stroke="none">
      <path fill="#d9ac60" d="M1 7 14 9 16 11 18 9 31 7 29 26Q20 25 16 29 12 25 3 26Z" />
      <path
        fill="#f3e5b3"
        stroke="#191d21"
        stroke-width="1.6"
        d="M4 4Q10 3 16 7 22 3 28 4L27 23Q21 22 16 26 11 22 5 23Z M16 7V26"
      />
      <path
        d="M8 9 13 11M8 13 13 15M8 17 12 19M19 11 24 9M19 15 24 13M19 19 23 17"
        stroke="#43321e"
        stroke-width="1.3"
      />
      <path fill="#bb5035" d="M21 5 24 4 24 14 22 12 21 14Z" />
    </g>
  {:else if name === 'search'}
    <g stroke="none">
      <circle cx="12.5" cy="12.5" r="9" stroke="#172831" stroke-width="2.2" fill="#9bc5cc" />
      <circle cx="12.5" cy="12.5" r="6.8" stroke="#fbf4df" fill="none" />
      <path d="m19 19 4 4m-2 0 2-2 7 6-3 3Z" stroke="#222e32" stroke-width="2" fill="#b95636" />
      <path d="M8 12q0-3 4-4" stroke="#fff9ee" stroke-width="2" fill="none" />
    </g>
  {:else if name === 'ship'}
    <g stroke="none">
      <path
        d="M1 26 11 18h6l6-6h10V9h5V5h6v4h5v3h12l6 6h7l5 8-7 8H8Z"
        stroke="currentColor"
        fill="none"
        stroke-width="1.5"
      />
      <path d="M4 24h73M5 30h70M11 18h62M25 14h35M41 1v5" fill="none" stroke="currentColor" />
      <path d="M18 18 24 12h37l6 6Z" fill="#e1c47c" />
    </g>
  {:else if name === 'tree'}
    <path d="M16 10v6H6v6m10-6h10v6" stroke="#dac48f" stroke-width="2.2" />
    <g fill="#a5ced2" stroke="#18242c" stroke-width="1.5">
      <circle cx="16" cy="6.5" r="5" fill="#efcf83" /><circle cx="6" cy="25" r="5" /><circle
        cx="26"
        cy="25"
        r="5"
      />
    </g>
  {:else if name === 'seal'}
    <g stroke="#281e1a" stroke-width="1.2">
      <path d="m10 17-5 13 6-2 3 3 3-13 3 13 3-4 5 2-6-13" fill="#d0a356" />
      <path d="m16 1 4 2 5 1 1 4 2 5-2 4-2 4-5 1-4 2-4-2-5-2-1-5-2-4 3-4 1-4 5-1Z" fill="#c05940" />
      <circle cx="15.5" cy="12.5" r="7.5" fill="#903c2f" />
    </g>
    <path d="m11 10 2.5 3 2-5 2.5 5 2.5-3-1.6 6h-6Z" fill="#ffe1a0" stroke="none" />
  {:else if name === 'plan'}
    <path d="m2 6 9-3 10 3 9-3v23l-9 3-10-3-9 3Z" fill="#e2d4ad" stroke="#211f1a" />
    <path d="M11 4v21M21 7v21" stroke="#ae8952" />
    <path d="M5 10h11v6h10m-21 6h10v-6" stroke="#315765" />
    <circle cx="25" cy="16" r="3" fill="#bb5035" stroke="none" />
  {:else if name === 'portraits'}
    <path d="M4 3h24v26H4z" fill="#d6b571" stroke="#201d14" />
    <path d="M7 6h18v20H7z" fill="#33505a" stroke="#fee3a7" stroke-width="1" />
    <path d="M8 25q0-6 8-6t8 6" fill="#acced0" stroke="none" />
    <circle cx="16" cy="13" r="5" fill="#f3ddb5" stroke="#15272b" stroke-width="1.2" />
  {:else if name === 'close'}<path d="m8 8 16 16M8 24 24 8" />
  {:else if name === 'next'}<path d="m12 7 9 9-9 9" />
  {:else if name === 'down'}<path d="m7 12 9 9 9-9" />
  {:else if name === 'back'}<path d="m20 7-9 9 9 9" />
  {:else if name === 'arrow'}<path d="M4 16h24m-9-9 9 9-9 9" />
  {:else}<path d="M7 25 25 7M9 7h16v16" />
  {/if}
</svg>
