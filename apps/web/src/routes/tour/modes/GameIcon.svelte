<script lang="ts">
  import type { GameId } from '$lib/games/library'
  let { id, size = 36 }: { id: GameId; size?: number } = $props()
</script>

<svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges">
  {#if id === 'free'}
    <path fill="#9dd4f5" d="M0 0h32v32H0z" />
    <path fill="#fff5df" d="M1 7h3V5h5v2h2v2H1zM24 10h3V8h5v4h-8z" />
    <path fill="#121e2f" d="M5 26V15h2v-3h2V9h3V7h8v2h3v3h2v3h2v11z" />
    <path fill="#506078" d="M9 13h2v-3h3V9h3v2h-3v2h-3v3H9z" />
    <path fill="#fff" fill-rule="evenodd" d="M20 13h4v4h-4zM21 14h2v2h-2z" />
    <path fill="#fff5df" d="M5 26v-5h3v-2h16v2h3v5z" />
    <path fill="#8496a7" d="M9 20h1v5H9zm4 0h1v6h-1zm5 0h1v6h-1zm4 0h1v6h-1z" />
    <path fill="#27689b" d="M0 22h5v2h7v2h8v-2h8v-2h4v10H0z" />
    <path fill="#68c6e8" d="M0 25h5v2h6v2H5v-2H0zm20 4v-2h6v-2h6v2h-5v2z" />
  {:else if id === 'clash'}
    <path fill="#802636" d="M0 0h32v32H0z" />
    <path fill="#cc3f38" d="M0 0h32L0 32z" />
    {#each [false, true] as flip (flip)}
      <g transform={flip ? 'translate(32 0) scale(-1 1)' : undefined}>
        <path fill="#301b2c" d="m3 3 8 2 12 13 3-3 3 3-4 4 5 5-3 3-5-5-4 4-3-3 3-3L5 10z" />
        <path fill="#e1ebeb" d="m4 4 6 1 13 14-4 4L5 10z" />
        <path fill="#8095af" d="m4 4 17 17-2 2L5 10z" />
        <path fill="#ffc650" d="m16 25 9-9 3 2-10 10zm10 3 2-2 2 2-2 2z" />
      </g>
    {/each}
  {:else if id === 'island'}
    <path fill="#136259" d="M0 0h32v32H0z" />
    <path fill="#209978" d="M0 0h32v5L0 27z" />
    <g transform="rotate(13,16,16)">
      <path fill="#0c353b" d="M7 4h19v26H7z" />
      <path fill="#ffdc72" d="M7 3h18v25H7z" />
      <path fill="#153f43" d="M9 5h14v21H9z" />
      <path fill="#e39931" d="m16 7 2 6 5 2-5 2-2 6-2-6-5-2 5-2z" />
      <path fill="#fff3a7" d="m16 7 2 6-2 2-2 2-5-2 5-2zM10 6h2v2h-2zm10 17h2v2h-2z" />
    </g>
    <path fill="#fff4b6" d="M5 7h2v2h2v2H7v2H5v-2H3V9h2zM25 19h2v2h2v2h-2v2h-2v-2h-2v-2h2z" />
  {:else if id === 'meteor'}
    <path fill="#c85f45" d="M0 0h32v32H0z" />
    <path fill="#ff9953" d="M0 7h32v25H0z" />
    <path fill="#ffdb83" d="M9 9h2V7h3V6h6v1h3v2h2v3h1v6H8v-6h1z" />
    <path fill="#a44a39" d="M0 16h6v-5h2v8h5v-3h4v2h5v-5h4v3h6v16H0z" />
    <path fill="#3f2738" d="M0 12h3v6h4v3h3v-2h3v4h4v2h4v-5h4V9h2v9h5v14H0z" />
    <path fill="#ffb558" d="M2 21h2v2H2zm4 3h2v2H6zm21-4h3v2h-3zm-4 4h2v2h-2z" />
  {:else if id === 'infiltration'}
    <path fill="#444276" d="M0 0h32v32H0z" />
    <path fill="#8884c4" d="M0 0h32v5L0 25z" />
    <path fill="#17172d" d="M1 32v-4h4v-3h3v-3H6V10h2V7h3V5h11v2h3v3h2v12h-2v3h3v3h3v4z" />
    <path fill="#383557" d="M8 16v-6h2V8h4V7h6v2h-5v2h-3v2h-2v3zM8 22h16v2H10z" />
    <path fill="#b9f4d0" d="M9 14h3v1h3v3h-4v-1H9zm10 1h3v-1h3v3h-2v1h-4z" />
  {:else if id === 'arena'}
    <path fill="#542937" d="M0 0h32v32H0z" />
    <path fill="#aa3041" d="M0 0h32v15L0 24z" />
    <path fill="#2a1a2a" d="M5 12h3V7h3V4h12v2h3v3h2v9h-2v4h-3v8H9v-7H6v-3H4v-6h1z" />
    <path fill="#ed5040" d="M10 8h2V6h10v2h2v2h2v7h-2v3h-3v2H11v-2H8v-2H6v-4h5v3h2v-5h-3z" />
    <path fill="#ffae7a" d="M12 9h2V8h6v2h-5v2h-3zm-5 5h3v2H7z" />
    <path fill="#a8293f" d="M13 18h8v-2h3v-3h2v4h-2v3h-3v2H11v-2h2z" />
    <path fill="#eee7d6" d="M11 24h10v4H11z" />
  {:else if id === 'strategy'}
    <path fill="#986429" d="M0 0h32v32H0z" />
    <path fill="#e2a947" d="M0 0h16v16H0zm16 16h16v16H16z" />
    <path fill="#382536" d="M6 28v-4h3v-3h2v-8H8v-2H6V5h5v3h3V5h4v3h3V5h5v6h-2v2h-3v8h2v3h3v4z" />
    <path
      fill="#fff1c9"
      d="M8 10V6h2v3h5V6h2v3h5V6h2v4h-2v2H10v-2zm5 4h6v7h-6zm-2 8h10v2H11zm-3 3h16v2H8z"
    />
  {:else if id === 'investigation'}
    <path fill="#266177" d="M0 0h32v32H0z" />
    <path fill="#3e98a7" d="M0 0h28L0 28z" />
    <path fill="#142534" d="M4 8h2V6h2V4h11v2h2v2h2v11h-2l9 8-4 4-8-10v2H8v-2H6v-2H4z" />
    <path fill="#eed494" d="M6 9h2V7h2V6h7v1h2v2h2v8h-2v2h-2v2H9v-2H7v-2H6z" />
    <path fill="#71cbe9" d="M8 10h2V8h7v2h2v7h-2v2h-7v-2H8z" />
    <path fill="#eafffb" d="M10 11h2V9h4v2h-3v2h-1v2h-2z" />
  {:else if id === 'hunt'}
    <path fill="#213f33" d="M0 0h32v32H0z" />
    <circle cx="16" cy="16" r="13" fill="#528452" />
    <circle cx="16" cy="16" r="9" stroke="#ffe6aa" stroke-width="2" fill="#294339" />
    <path fill="#fff0c1" d="M15 2h2v9h-2zm0 19h2v9h-2zM2 15h9v2H2zm19 0h9v2h-9z" />
    <path fill="#ff7046" d="M14 14h4v4h-4z" />
  {:else if id === 'morena'}
    <path fill="#542344" d="M0 0h32v32H0z" />
    <path fill="#ab4864" d="M0 0h32v9L0 22z" />
    <g transform="rotate(-16 12 16)">
      <path fill="#efa3a9" d="M5 4h14v22H5z" />
      <circle cx="12" cy="14" r="4" fill="none" stroke="#372339" stroke-width="2" />
    </g>
    <g transform="rotate(12 20 18)">
      <path fill="#342130" d="M12 7h16v23H12z" />
      <path fill="#fff0d6" d="M13 8h14v21H13z" />
      <path stroke="#342130" stroke-width="2" d="m16 14 8 8m-8 0 8-8" />
    </g>
  {:else}
    <path fill="#4a4666" d="M0 0h32v32H0z" />
    <path fill="#8883a0" d="M0 0h32L0 26z" />
    <path fill="#201e33" d="M0 5h32v22H0z" />
    <path
      fill="#fff7db"
      d="M2 7h4v2H2zm8 0h4v2h-4zm8 0h4v2h-4zm8 0h4v2h-4zM2 23h4v2H2zm8 0h4v2h-4zm8 0h4v2h-4zm8 0h4v2h-4z"
    />
    <path fill="#a7b3d4" d="M6 11h20v10H6z" />
    <path fill="#252641" d="m14 12 6 4-6 4z" />
  {/if}
</svg>

<style>
  svg {
    flex: none;
    border-radius: 6px;
  }
</style>
