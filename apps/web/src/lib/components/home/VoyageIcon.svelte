<script lang="ts">
  let {
    name,
    size = 24,
  }: {
    name:
      | 'ship'
      | 'dice'
      | 'film'
      | 'lens'
      | 'globe'
      | 'map'
      | 'pin'
      | 'route'
      | 'down'
      | 'aura'
      | 'hatsu'
      | 'shield'
      | 'protected'
      | 'arrow'
      | 'chevron'
      | 'pause'
      | 'play'
    size?: number
  } = $props()
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 48 48"
  fill="none"
  stroke="currentColor"
  stroke-width="3.6"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  focusable="false"
>
  {#if name === 'ship'}
    <g fill="currentColor" stroke="none">
      <path
        fill-rule="evenodd"
        d="M3 36Q5 21 17 13L18 9H21V6H23V2H24V6H28V10H31L32 14Q41 20 45 36L40 34Q37 27 24 26Q10 26 8 34ZM13 24q-2-2 2-5 4-2 4 0t-3 4q-2 2-3 1Zm16-5q1-3 5 0t2 5q-1 1-5-2z"
      />
      <path
        d="m9 35 4-6-2 6 3 2-5-1zm5 2 3-9-1 10zm5 2 2-12v11zm5-1 1-11 1 11zm5-1-1-10 3 10zm5-1-2-8 5 7zM0 37q4-3 11 1t14 1q8-5 13-2l10 3q-6 2-12 0t-13 3Q15 45 9 40Q4 37 0 37Zm6 5q12 4 16 3 8-2 13-2-4 1-9 3Q15 49 6 42Z"
      />
    </g>
  {:else if name === 'dice'}
    <rect x="6" y="6" width="36" height="36" rx="7" />
    <path d="M15 15h.1M33 15h.1M24 24h.1M15 33h.1M33 33h.1" stroke-width="5.6" />
  {:else if name === 'film' || name === 'play'}
    <circle cx="24" cy="24" r="19" />
    <path d="M20 15 33 24 20 33Z" fill="currentColor" stroke="none" />
  {:else if name === 'pause'}
    <path d="M18 13v22M30 13v22" stroke-width="5" />
  {:else if name === 'lens'}
    <circle cx="21" cy="21" r="13.5" />
    <path d="m31 31 10 10" />
  {:else if name === 'globe'}
    <circle cx="24" cy="24" r="19" />
    <ellipse cx="24" cy="24" rx="8" ry="19" />
    <path d="M5 24h38" />
  {:else if name === 'map'}
    <path d="m5 11 13-6 12 6 13-6v32l-13 6-12-6-13 6ZM18 5v32m12-26v32" />
  {:else if name === 'pin'}
    <path d="M40 20c0 11-16 24-16 24S8 31 8 20a16 16 0 1 1 32 0Z" />
    <circle cx="24" cy="20" r="5.5" />
  {:else if name === 'route'}
    <circle cx="10" cy="37" r="5" /><circle cx="38" cy="11" r="5" />
    <path d="M15 37h19a6.5 6.5 0 0 0 0-13H14a6.5 6.5 0 0 1 0-13h19" />
  {:else if name === 'aura' || name === 'hatsu'}
    <g stroke="none">
      <path
        d="M22 2c1 10-10 13-9 24-3-2-5-6-5-10C-2 33 10 46 24 46c15 0 24-14 16-28-1 5-4 8-7 9C36 15 28 7 22 2"
        fill="#a589ff"
      />
      <path
        d="M22 2c9 20-12 21-8 35q2 8 10 9c15 0 24-14 16-28-1 5-4 8-7 9C36 15 28 7 22 2"
        fill="#f35167"
      />
      <path d="M25 21c1 7-10 10-9 18a8 8 0 0 0 16-1q1-8-7-17" fill="#ffca38" />
      {#if name === 'hatsu'}
        <path d="M39 1q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8" fill="#ffca38" />
      {/if}
    </g>
  {:else if name === 'shield' || name === 'protected'}
    {@const protectedMode = name === 'protected'}
    <path
      d="M22 3q2-1 4 0l16 6q2 1 2 4v7q0 16-20 26Q4 36 4 20v-7q0-3 2-4Z"
      fill={protectedMode ? '#43d6a5' : '#79baff'}
      stroke="none"
    />
    <path
      d="M24 2.5q1 0 2 .5l16 6q2 1 2 4v7q0 16-20 26Z"
      fill={protectedMode ? '#00986d' : '#387bf0'}
      stroke="none"
    />
    {#if protectedMode}
      <path d="m14 23 7 7 13-15" stroke="white" stroke-width="5.5" />
    {:else}
      <path d="M10 22q14-18 28 0-14 18-28 0" fill="white" stroke="none" />
      <circle cx="24" cy="22" r="5.7" fill="#174eaa" stroke="none" />
      <circle cx="26" cy="20" r="1.8" fill="white" stroke="none" />
    {/if}
  {:else if name === 'chevron'}
    <path d="m8 16 16 16 16-16" stroke-width="5" />
  {:else if name === 'arrow'}
    <path d="M5 24h37M27 9l15 15-15 15" />
  {:else}
    <path d="M24 5v37M9 27l15 15 15-15" />
  {/if}
</svg>
