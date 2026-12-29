<script lang="ts">
  let { href }: { href: string } = $props()
</script>

<svg
  width="40"
  height="40"
  viewBox="0 0 48 48"
  aria-hidden="true"
  focusable="false"
  fill="none"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  {#if href === '/hunter'}
    <g transform="rotate(-10 24 24)">
      <rect x="3" y="9" width="42" height="30" rx="5" fill="#d2e3fc" />
      <path d="M3 14q0-5 5-5h32q5 0 5 5v4H3Z" fill="var(--blue)" />
      <path d="M7 21h6l6 7-6 7H7l6-7Z" fill="var(--navy)" />
      <path d="M29 21h-6l-6 7 6 7h6l-6-7Z" fill="var(--red)" />
      <path d="m18 24 4 4-4 4-4-4Z" fill="var(--gold)" />
      <path d="M32 25h8m-8 6h5" stroke="var(--blue)" stroke-width="3" />
    </g>
  {:else if href === '/'}
    <!-- Gyo -->
    <path d="m29 29 12 12" stroke="var(--navy)" stroke-width="8" />
    <circle cx="19" cy="19" r="17" fill="var(--blue)" />
    <path d="M6 19Q19 3 32 19 19 35 6 19" fill="white" />
    <circle cx="19" cy="19" r="6.5" fill="var(--red)" />
    <circle cx="19" cy="19" r="3" fill="#932540" />
    <path d="m34 7 3-3m1 10 5-1" stroke="var(--gold)" stroke-width="3.5" />
  {:else if href === '/earth'}
    <path d="M23 39v5m-8 0h16" stroke="var(--navy)" stroke-width="4" />
    <path d="M9 8a20 20 0 0 0 28 28" stroke="var(--gold)" stroke-width="4" />
    <circle cx="24" cy="21" r="16" fill="var(--blue)" />
    <path
      d="M8 21A16 16 0 0 1 24 5l4 4-5 6h-6l-3 6Zm8 2 7-4 8 5-5 7-4 5-1-8Zm17-14q7 4 7 14l-7-3-3-6Z"
      fill="#67d5a5"
    />
    <path d="M38 1q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8" fill="var(--gold)" />
  {:else if href === '/ship'}
    <path
      d="M3 12q0-2 2-3l12-5 14 6 11-5q3-1 3 2v29q0 2-2 3l-12 5-14-6-11 5q-3 1-3-2Z"
      fill="#56c296"
    />
    <path d="m17 4 14 6v34l-14-6Z" fill="#75b9ff" />
    <path d="M7 31q2-12 13-16v-4h8v4q11 4 13 16-17-12-34 0Z" fill="var(--navy)" />
    <path d="m15 22 2-1m14 0 2 1m-21 11q5-3 12 0t12 0" stroke="white" stroke-width="3" />
  {:else if href === '/characters'}
    <!-- Hunter Exam badges -->
    <g transform="translate(2 -2) rotate(10 31 16)">
      <circle cx="31" cy="16" r="14" fill="var(--blue)" />
      <path
        transform="translate(0 -1)"
        d="M30 14a3 3 0 1 1-6 0 3 3 0 1 1 6 0q0 6-5 8m14-8a3 3 0 1 1-6 0 3 3 0 1 1 6 0q0 6-5 8"
        stroke="white"
        stroke-width="2.3"
      />
    </g>
    <g transform="translate(-1 1) rotate(-10 18 29)">
      <circle cx="18" cy="29" r="16" fill="var(--green)" />
      <path
        d="M10 24 6 30h6m-1-3v7m4-7a2.8 2.8 0 0 1 5.6 0v4a2.8 2.8 0 0 1-5.6 0zm14-3h-5v5q6-2 5 3-1 3-5 1"
        stroke="white"
        stroke-width="2.45"
      />
    </g>
  {:else if href === '/timeline'}
    <g transform="rotate(19 24 24)">
      <circle cx="24" cy="7" r="4.5" stroke="var(--gold)" stroke-width="4" />
      <circle cx="24" cy="27" r="18" fill="#7455cc" />
      <circle cx="24" cy="27" r="12.5" fill="#f3f0ff" />
      <path d="M17 23l7 4 4-8" stroke="#5734ad" stroke-width="3.5" />
      <circle cx="24" cy="27" r="2.5" fill="var(--gold)" />
    </g>
  {:else if href === '/tour'}
    <!-- Association airship -->
    <g transform="rotate(-14 24 24)">
      <rect x="16" y="28" width="17" height="11" rx="4" fill="var(--gold)" />
      <path d="m17 16-10-7Q4 7 4 11l2 10-2 9q0 4 3 2l10-7Z" fill="var(--red)" />
      <path d="M5 21C15 3 46 3 46 21S15 39 5 21Z" fill="var(--blue)" />
      <path d="M5 21h41c0 18-31 18-41 0" fill="#235bc4" />
      <path d="m21 16 5 5-5 5m14-10-5 5 5 5" stroke="white" stroke-width="3.5" />
      <path d="M3 36h7" stroke="#80b3ff" stroke-width="3" />
    </g>
  {:else if href === '/nen-archive'}
    <!-- Water divination -->
    <path d="M24 33v10m-9 0h18" stroke="var(--navy)" stroke-width="4.5" />
    <path d="M7 17h34v3a17 17 0 0 1-34 0Z" fill="#73cafc" />
    <path d="M7 20q8-5 17 0t17 0a17 17 0 0 1-34 0" fill="var(--blue)" />
    <path d="M15 16Q17 2 35 2q-1 17-20 14Z" fill="#70c66b" />
    <path d="M15 16 35 2q-1 17-20 14Z" fill="var(--green)" />
    <path d="M13 24q1 4 5 6" stroke="white" stroke-width="3" />
  {:else if href === '/cinema'}
    <path d="m29 26 13-7q3-2 3 2v16q0 4-3 2l-13-7Z" fill="#ac2539" />
    <rect x="3" y="18" width="31" height="23" rx="5" fill="var(--red)" />
    <circle cx="12" cy="14" r="8" fill="#c62c42" />
    <circle cx="30" cy="12" r="9" fill="#ff776c" />
    <circle cx="12" cy="14" r="3" fill="white" />
    <circle cx="30" cy="12" r="3.5" fill="white" />
    <path d="M15 25v11l10-5.5Z" fill="white" />
  {:else if href === '/discover/feed'}
    <circle cx="24" cy="24" r="19" fill="#008985" />
    <circle cx="24" cy="24" r="14" fill="#dcf8f2" />
    <path d="m24 1 4 18 19 5-19 4-4 19-4-19-19-4 19-5Z" fill="#53c4b8" />
    <path d="m11 37 7-19 12 12Z" fill="var(--navy)" />
    <path d="M18 18 37 11 30 30Z" fill="var(--red)" />
    <circle cx="24" cy="24" r="3" fill="white" />
  {:else if href === '/journeys'}
    <path d="M8 40Q13 11 35 6" stroke="var(--green)" stroke-width="5" />
    <path d="M6 43l5-14" stroke="var(--navy)" stroke-width="8" />
    <circle cx="16" cy="32" r="6" fill="var(--gold)" />
    <path d="M35 6v32q0 10-8 4l-1-4" stroke="var(--navy)" stroke-width="3" />
    <rect x="28" y="14" width="14" height="18" rx="7" fill="#a5d6ff" />
    <path d="M28 23v-2a7 7 0 0 1 14 0v2Z" fill="var(--red)" />
  {:else if href === '/my-maps'}
    <g transform="rotate(33 24 24)">
      <path d="M11 8q13-7 26 0l-4 18 4 14q-13-4-26 0l4-16Z" fill="#ffcf54" />
      <ellipse cx="24" cy="8" rx="13" ry="5" fill="#ee9017" />
      <path d="M16 8q8-3 16 0" stroke="#fff1bc" stroke-width="3" />
      <path d="m24 13-2 13 1 12q7-1 14 2l-4-14 4-18q-3 5-13 5" fill="var(--gold)" />
      <path d="M15 24h18" stroke="var(--red)" stroke-width="6" />
      <path d="m31 24 9 10-6-1-2 5-6-11Z" fill="#bd2641" />
      <circle cx="28" cy="24" r="6.5" fill="var(--red)" />
      <circle cx="28" cy="24" r="2.5" fill="white" />
    </g>
  {:else if href === '/war'}
    <g transform="rotate(-9 24 24)">
      <path d="M7 9q0-6 6-6h24q3 0 3 3v34q0 3-3 3H13q-6 0-6-6Z" fill="var(--navy)" />
      <path d="M14 3h23q3 0 3 3v26H14Z" fill="var(--blue)" />
      <path d="M15 37.5h25" stroke="white" stroke-width="5" />
      <path d="M27 8q1 7 9 10-8 2-9 10-2-8-9-10 7-3 9-10" fill="var(--gold)" />
      <path d="M22 35h9v11l-4.5-3-4.5 3Z" fill="var(--red)" />
    </g>
  {:else if href === '/relationships'}
    <!-- The Troupe's twelve legs -->
    <g stroke="#7952c7" stroke-width="3.6">
      <path
        d="m20 18-6-7 2-7m3 17L8 13 7 7m12 17L5 18l-2-5m16 13L5 28l-2 6m16-5L9 34l-1 6m12-9-5 8 1 5"
      />
      <path
        d="m28 18 6-7-2-7m-3 17 11-8 1-6M29 24l14-6 2-5m-16 13 14 2 2 6m-16-5 10 5 1 6m-12-9 5 8-1 5"
      />
    </g>
    <circle cx="24" cy="13" r="5.5" fill="#553398" />
    <ellipse cx="24" cy="28" rx="10" ry="12" fill="#553398" />
    <path d="m24 21 5 7-5 7-5-7Z" fill="#e1d2ff" />
  {:else if href === '/tour/modes'}
    <g transform="rotate(-16 17 25)">
      <rect x="5" y="7" width="24" height="34" rx="4" fill="var(--green)" />
      <path d="M12 12q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5" fill="white" />
    </g>
    <g transform="rotate(12 29 24)">
      <rect x="16" y="5" width="25" height="36" rx="4" fill="var(--gold)" />
      <path d="M16 11h25v24H16Z" fill="#fff1c7" />
      <path d="m28.5 14 7 9-7 9-7-9Z" fill="var(--red)" />
    </g>
  {:else if href === '/news'}
    <g transform="rotate(-7 24 24)">
      <rect x="3" y="12" width="38" height="30" rx="5" fill="var(--navy)" />
      <path d="M9 10q0-4 4-4h28q4 0 4 4v26q0 6-6 6H8q1-1 1-5Z" fill="#cfe4ff" />
      <path d="M9 10q0-4 4-4h28q4 0 4 4v7H9Z" fill="var(--blue)" />
      <path d="m22 9 3 3-3 3m10-6-3 3 3 3" stroke="white" stroke-width="2.8" />
      <rect x="14" y="22" width="11" height="14" rx="2" fill="var(--red)" />
      <path d="M30 24h9m-9 6h9m-9 6h5" stroke="var(--blue)" stroke-width="3" />
    </g>
  {:else if href === '/alerts'}
    <!-- Beetle phone -->
    <g transform="rotate(10 23 24)">
      <path d="m17 13-6-8m18 8 6-8" stroke="#007464" stroke-width="4" />
      <rect x="7" y="9" width="31" height="36" rx="14" fill="#007464" />
      <rect x="11" y="14" width="23" height="14" rx="5" fill="#b2f3d9" />
      <path d="M7 25h14v20Q7 44 7 31Zm31 0H24v20q14-1 14-14Z" fill="var(--green)" />
      <path d="M15 31h1m13 0h1m-15 6h1m13 0h1" stroke="white" stroke-width="3.3" />
      <circle cx="36" cy="11" r="9" fill="var(--red)" />
      <path d="M36 7v4m0 4v.1" stroke="white" stroke-width="3" />
    </g>
  {:else if href === '/nen-academy'}
    <!-- Six Nen affinities -->
    <path d="m24 2 19 11-19 11Z" fill="#43b881" />
    <path d="M43 13v22L24 24Z" fill="var(--blue)" />
    <path d="M43 35 24 46V24Z" fill="#754bce" />
    <path d="M24 46 5 35l19-11Z" fill="#cd4f9b" />
    <path d="M5 35V13l19 11Z" fill="var(--red)" />
    <path d="M5 13 24 2v22Z" fill="var(--gold)" />
    <path d="M23 10c1 6-5 8-5 14l-3-4c-6 22 27 21 18 0l-2 4q0-9-8-14" fill="white" />
    <path d="M24 23q-9 10 0 12 9-2 0-12" fill="#7843c3" />
  {:else if href === '/war?view=knowledge'}
    <path d="M24 4v5M9 9l4 4m26-4-4 4" stroke="var(--gold)" stroke-width="4" />
    <path d="M2 27Q24-2 46 27 24 56 2 27" fill="#754bce" />
    <circle cx="24" cy="27" r="11.5" fill="white" />
    <circle cx="24" cy="27" r="8" fill="var(--red)" />
    <circle cx="24" cy="27" r="4.4" fill="#762348" />
    <circle cx="27" cy="24" r="2.5" fill="white" />
  {:else if href === '/theories'}
    <path d="M19 35h10v4a5 5 0 0 1-10 0Z" fill="var(--navy)" />
    <path d="M17 35c0-6-8-8-8-17a15 15 0 0 1 30 0c0 9-8 11-8 17Z" fill="var(--gold)" />
    <path d="M19 16c0-8 12-7 10 0-1 3-5 3-5 7m0 5v.1" stroke="#854208" stroke-width="3.8" />
    <path d="M18 36h12" stroke="var(--blue)" stroke-width="5" />
    <path d="m4 8 2 2m-3 12 2-1M44 8l-2 2m3 12-2-1" stroke="#f69c18" stroke-width="3" />
  {:else if href === '/war?view=cases'}
    <!-- Kakin's Seed Urn -->
    <path d="M16 17C0 5-1 24 12 27m20-10c16-12 17 7 4 10" stroke="#ac8ce9" stroke-width="5" />
    <path d="M16 7h16v6c0 4 8 5 8 14q0 10-10 14H18Q8 37 8 27c0-9 8-10 8-14Z" fill="#774fc9" />
    <path d="M9 31q15 6 30 0-3 10-15 11Q12 41 9 31" fill="#553398" />
    <ellipse cx="24" cy="7" rx="12" ry="5" fill="var(--gold)" />
    <ellipse cx="24" cy="7" rx="8" ry="2.5" fill="#49317c" />
    <path d="m24 15 9 11-9 9-9-9Z" fill="var(--gold)" />
    <path d="m24 20 4 6-4 4-4-4Z" fill="#ca3554" />
    <path d="M16 42h16" stroke="#efa11c" stroke-width="5" />
  {:else if href === '/war?view=council'}
    <path d="m3 13 12 8 9-15 9 15 12-8-5 23H8Z" fill="var(--gold)" />
    <path d="m3 13 12 8 9 15H8Zm42 0-12 8-9 15h16Z" fill="#ff961b" />
    <path d="M10 40h28" stroke="#f2940d" stroke-width="5" />
    <path d="m24 17 6 8-6 8-6-8Z" fill="var(--red)" />
    <g fill="#e64449">
      <circle cx="24" cy="7" r="4" />
      <circle cx="4.5" cy="13" r="3.5" />
      <circle cx="43.5" cy="13" r="3.5" />
    </g>
  {:else if href === '/war?view=positions'}
    <g transform="rotate(-18 14 29)">
      <path d="M8 32q-6-17 3-19c7-2 11 8 9 19Z" fill="var(--green)" />
      <path d="M8 35h12v3a6 6 0 0 1-12 0Z" fill="#007464" />
    </g>
    <g transform="rotate(18 34 19)">
      <path d="M28 22q-2-22 8-19 10 2 4 19Z" fill="var(--blue)" />
      <path d="M28 25h12v3a6 6 0 0 1-12 0Z" fill="var(--navy)" />
    </g>
    <path d="m30 43 6-5 6 5" stroke="var(--gold)" stroke-width="4" />
  {:else if href === '/results'}
    <!-- Stealth Dolphin -->
    <path
      d="M7 29q3-10 14-14l-3-8q9 0 12 8 10 1 14 10-6-1-8 5-1-5 2-7-8-5-15 4l4 6q-7 2-10-3-5 5-14 3-4-3 4-4"
      fill="var(--blue)"
    />
    <path d="M4 33q12-1 19-9 7-7 15-1c-10-4-11 13-34 10" fill="#83d3ff" />
    <circle cx="13" cy="25" r="2" fill="white" />
    <path d="M39 2q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8" fill="var(--gold)" />
    <path d="M9 40q6-3 12 0t12 0" stroke="#559fff" stroke-width="4" />
  {:else if href === '/archive-coverage'}
    <rect x="6" y="6" width="31" height="39" rx="5" fill="#008667" />
    <rect x="11" y="11" width="21" height="28" rx="2" fill="#cdf3e3" />
    <rect x="15" y="3" width="13" height="10" rx="3" fill="var(--gold)" />
    <path d="M16 19h11m-11 6h6" stroke="var(--green)" stroke-width="3" />
    <circle cx="34" cy="34" r="12" fill="var(--blue)" />
    <path d="m28 34 4 4 8-9" stroke="white" stroke-width="3.5" />
  {:else if href === '/war?view=network'}
    <g transform="rotate(40 24 24)">
      <rect
        x="15"
        y="2"
        width="18"
        height="24"
        rx="9"
        stroke="#7651cf"
        stroke-width="6"
        transform="translate(0 3)"
      />
      <rect x="15" y="19" width="18" height="24" rx="9" stroke="var(--gold)" stroke-width="6" />
      <path d="M33 15v5q0 4-3 6" stroke="#7651cf" stroke-width="6" />
    </g>
    <path d="M8 5v7m-3-3.5h6m29 28v6m-3-3h6" stroke="#a682e6" stroke-width="3" />
  {:else if href === '/scenarios'}
    <path d="M24 5v39" stroke="var(--navy)" stroke-width="6" />
    <path d="M6 9q0-2 2-2h29l8 7-8 7H8q-2 0-2-2Z" fill="#20aa79" />
    <path d="M42 26q0-2-2-2H11l-8 7 8 7h29q2 0 2-2Z" fill="var(--red)" />
    <path d="M30 14h7m-26 17h7" stroke="white" stroke-width="3" />
    <circle cx="24" cy="14" r="2.5" fill="#006f5e" />
    <circle cx="24" cy="31" r="2.5" fill="#aa2b42" />
  {:else if href === '/simulations'}
    <path d="M17 6h14v12l12 19q4 7-5 7H10q-9 0-5-7l12-19Z" fill="#acdfff" />
    <path d="M12 26q7-4 13 0t11 0l7 11q4 7-5 7H10q-9 0-5-7Z" fill="#008e87" />
    <path d="M16 5h16" stroke="var(--blue)" stroke-width="6" />
    <circle cx="24" cy="17" r="3.5" fill="#36bd96" />
    <circle cx="9" cy="13" r="4" fill="var(--gold)" />
    <circle cx="19" cy="33" r="3.5" fill="#8ff1c7" />
    <circle cx="30" cy="37" r="2.5" fill="#8ff1c7" />
  {:else if href === '/fighting'}
    <path d="M4 4l10 3 22 23-6 6L7 14Z" fill="#71b3ff" />
    <path d="m4 4 29 29-3 3L7 14Z" fill="var(--blue)" />
    <path d="m31 31 11 11" stroke="var(--navy)" stroke-width="7" />
    <path d="m27 38 11-11" stroke="var(--gold)" stroke-width="5" />
    <path d="m44 4-10 3-22 23 6 6 23-22Z" fill="#ff8b7b" />
    <path d="M44 4 15 33l3 3 23-22Z" fill="var(--red)" />
    <path d="M17 31 6 42" stroke="#b42b49" stroke-width="7" />
    <path d="M21 38 10 27" stroke="var(--gold)" stroke-width="5" />
  {:else if href === '/tiktok'}
    <path
      d="M24 29V6h9q1 8 11 9v8q-7 0-12-4v12A14 14 0 1 1 15 17v9a5.5 5.5 0 1 0 9 4"
      fill="#24c6be"
      transform="translate(-2 -2)"
    />
    <path
      d="M24 29V6h9q1 8 11 9v8q-7 0-12-4v12A14 14 0 1 1 15 17v9a5.5 5.5 0 1 0 9 4"
      fill="#f34165"
      transform="translate(1 1)"
    />
    <path
      d="M25 7h6q1 9 11 10v4q-7 0-12-4v12a14 14 0 0 1-21 12q-10-14 7-23v5q-7 0-7 7a8 8 0 0 0 16 1Z"
      fill="#303765"
    />
  {:else if href === '/community'}
    <path d="M17 30a14 14 0 1 1 24 10v6l-9-3q-15 1-15-13" fill="var(--blue)" />
    <path d="M2 19a16 16 0 1 1 16 16l-12 5 1-9q-5-5-5-12" fill="#0ab183" />
    <path d="M18 26C1 15 16 11 18 16c4-5 16 0 0 10" fill="white" />
    <path d="M29 36h7" stroke="white" stroke-width="3" />
  {:else if href === '/shorts'}
    <g transform="rotate(-24 24 24)">
      <rect x="7" y="5" width="34" height="18" rx="9" fill="#ff7365" />
      <rect x="7" y="25" width="34" height="18" rx="9" fill="#c92243" />
      <path d="M12 22h25l-1 4H11Z" fill="#d92e47" />
    </g>
    <circle cx="24" cy="24" r="13" fill="#f52c36" />
    <path d="M20 17v14l12-7Z" fill="white" />
  {:else if href === '/abilities'}
    <path d="M24 2 41 22 24 46 7 22Z" fill="#ac87fc" />
    <path d="M7 22h34L24 46Z" fill="#6f45cb" />
    <path d="M24 2v44L15 22Z" fill="#d8c6ff" />
    <path d="M24 2v44l9-24Z" fill="#8452e1" />
    <path d="M15 22h18l-9 13Z" fill="white" />
    <path
      d="M40 1q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7M8 31q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7"
      fill="var(--gold)"
    />
  {:else if href === '/tour/sources'}
    <path d="M3 11q9-2 21 4 12-6 21-4v30q-10-2-21 3-11-5-21-3Z" fill="var(--navy)" />
    <path d="M6 6q9-1 18 5v28q-8-5-18-4Z" fill="#93baff" />
    <path d="M42 6q-9-1-18 5v28q8-5 18-4Z" fill="#cfe4ff" />
    <path d="M11 16l8 2m-8 5 8 2m11 1 7-2m-7 8 7-2" stroke="var(--blue)" stroke-width="3" />
    <path d="M30 8q4-2 8-2v15l-4-3-4 4Z" fill="var(--red)" />
  {:else if href === '/about'}
    <circle cx="24" cy="24" r="21" fill="var(--blue)" />
    <path d="M4 30q6-4 15 0t15 0q6-3 10 0a21 21 0 0 1-40 0" fill="#1452b4" />
    <path d="M11 36q6-3 13 0t13 0" stroke="#83ceff" stroke-width="3.4" />
    <path d="M24 19v11" stroke="white" stroke-width="6" />
    <circle cx="24" cy="11.5" r="3.5" fill="white" />
  {:else if href === '/arena'}
    <g transform="rotate(-14 24 24)">
      <rect x="11" y="30" width="26" height="14" rx="4" fill="var(--navy)" />
      <path d="M11 33 5 24Q1 14 9 13q2-9 15-9 16 0 16 15 0 7-4 14Z" fill="var(--red)" />
      <path d="M10 13q6 0 7 11h19q3 0 3-4 2 4-3 13H11L5 24Q1 14 10 13" fill="#ba2b44" />
      <path d="M10 13q6 0 7 11l-5 2-7-3q-4-10 5-10" fill="#ff7666" />
      <path d="M19 38h10" stroke="white" stroke-width="3.5" />
      <path d="M27 7q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7" fill="var(--gold)" />
    </g>
  {:else if href === '/reconstruction'}
    <path d="m3 31 21-9 21 9v4L24 46 3 35Z" fill="var(--navy)" />
    <path d="m3 23 21-9 21 9v4L24 38 3 27Z" fill="#65b0ff" />
    <path d="m3 15 21-9 21 9v4L24 30 3 19Z" fill="#00a57f" />
    <path d="m3 15 21-9 21 9-21 11Z" fill="#8ae3b5" />
    <path d="M12 17q2-8 9-10V3h6v4q7 2 9 10-12-8-24 0" fill="var(--navy)" />
    <path d="M19 18h10" stroke="white" stroke-width="3" />
  {:else if href === '/compare'}
    <path d="M24 6v35m-10 1h20M6 13h36" stroke="var(--navy)" stroke-width="5" />
    <path d="M10 14 2 30h16Z" fill="var(--gold)" />
    <path d="M38 14 30 30h16Z" fill="var(--red)" />
    <circle cx="24" cy="13" r="5" fill="#8fb9ff" />
  {:else if href === '/perspectives'}
    <path d="M3 34Q8 8 12 8h6q4 0 4 6v20Z" fill="var(--blue)" />
    <path d="M45 34Q40 8 36 8h-6q-4 0-4 6v20Z" fill="#0ab183" />
    <path d="M18 21h12" stroke="var(--navy)" stroke-width="6" />
    <circle cx="12" cy="33" r="10" fill="var(--navy)" />
    <circle cx="36" cy="33" r="10" fill="#007464" />
    <path d="M8 33q0-4 4-4m20 4q0-4 4-4" stroke="white" stroke-width="3" />
  {:else}
    <rect x="5" y="5" width="38" height="38" rx="12" fill="var(--blue)" />
    <path d="m14 15 8 9-8 9m20-18-8 9 8 9" stroke="white" stroke-width="5" />
  {/if}
</svg>

<style>
  svg {
    flex: none;
    --blue: #387bf0;
    --navy: #174eaa;
    --green: #0c9965;
    --gold: #fbbc04;
    --red: #ea4335;
  }
</style>
