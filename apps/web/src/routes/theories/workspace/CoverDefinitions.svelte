<svg
  style="position:absolute;pointer-events:none"
  xmlns="http://www.w3.org/2000/svg"
  width="0"
  height="0"
  aria-hidden="true"
>
  <defs>
    <pattern id="bwf-dot" width="4" height="4" patternUnits="userSpaceOnUse"
      ><circle cx="1" cy="1" r=".7" fill="currentColor" /></pattern
    >
    <pattern
      id="bwf-line"
      width="4"
      height="4"
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(32)"
      ><path d="M0 0v5" stroke="currentColor" stroke-width="1.5" /></pattern
    >
    <path id="bwf-spark" d="M0-6Q.6-.6 5 0Q.6.6 0 6Q-.6.6-5 0Q-.6-.6 0-6Z" fill="currentColor" />
    <path id="bwf-gleam" d="m0-4 2 4-2 4-2-4Z" fill="var(--gleam)" />
    <g id="bwf-night">
      <circle cx="120" cy="51" r="44" fill="var(--sun)" />
      <circle
        cx="120"
        cy="51"
        r="49"
        stroke="currentColor"
        opacity=".3"
        stroke-width=".7"
        fill="none"
      />
      <circle
        cx="120"
        cy="51"
        r="52"
        stroke="currentColor"
        opacity=".35"
        stroke-width="1.4"
        stroke-dasharray=".8 4.2"
        fill="none"
      />
      <path
        d="M-25 92Q35 80 103 12L65 3-27 4ZM168 90Q210 54 273 68v30Z"
        fill="url(#bwf-dot)"
        opacity=".15"
      />
      <g opacity=".8"
        ><use href="#bwf-spark" x="48" y="33" /><use
          href="#bwf-spark"
          transform="translate(184 65) scale(.8)"
        /><use href="#bwf-spark" transform="translate(61 72) scale(.6)" /></g
      >
      <g fill="currentColor" opacity=".54"
        ><circle cx="36" cy="56" r="1.1" /><circle cx="176" cy="26" r="1.5" /><circle
          cx="199"
          cy="46"
          r="1"
        /><circle cx="165" cy="75" r="1.1" /><circle cx="84" cy="14" r="1.5" /></g
      >
    </g>
    <symbol id="bwf-snake" viewBox="0 0 240 100">
      <use href="#bwf-night" />
      <g fill="none" stroke="currentColor" opacity=".24" stroke-width=".8"
        ><path
          d="M-4 87Q42 95 92 44T249 10M-42 85Q55 90 90 40T250 7M-22 81Q49 83 90 35T260 5M8 100Q121 60 246 72M40 104Q114 65 246 75"
        /></g
      >
      <g fill="currentColor" stroke-linejoin="round"
        ><path
          d="M153 109c-6-12-19-16-34-18-22-3-37-4-38-16-2-17 19-23 42-29 21-6 28-14 17-20-6-4-13-3-20 1l-9 7-14-1-18-6 11-7 11-6 12 1C137 1 161 17 158 35c-3 15-22 20-40 25-16 5-18 10-7 12 27 4 54 5 67 37Z"
          stroke="var(--paper)"
          stroke-width="1.5"
        />
        <path
          d="M80 27q-11 7-16 4l-7-4m9 4-9 4"
          stroke="var(--gleam)"
          stroke-width="1.5"
          fill="none"
        />
        <path
          d="m81 27 18-9 11 1-12 5 7 1-9 3Zm4 1 15 1 10-3 5-5 3 2-10 7-9 1Z"
          fill="var(--sun)"
        />
        <path d="m103 21 9-3-3 4-6 1" fill="var(--gleam)" /><path d="m108 19 1 3-2-2Z" />
        <path
          d="M132 13c23 4 32 26-3 38-23 7-38 12-36 23s30 10 54 18m-14-76c19 4 24 20-2 31M96 62c-13 9-12 17 1 22m20-5c28 4 41 5 53 24"
          fill="none"
          stroke="var(--paper)"
          stroke-width="1.1"
        />
        <path
          d="M115 73c-29-3-5-13 10-17l21-9-5 5-27 12c-8 5-4 7 1 9m-17-1c8 11 48 5 64 28-22-16-51-9-64-28"
          fill="var(--sun)"
        />
        <path
          d="m142 22 3-4 6 6 3-1m-28 25-4-6m-2 8-3-6m-5 8-3-5m-4 8-3-5M98 76l2-4 5 3 2-2m24 10-5 7m13-5-4 7m12-5-3 7"
          stroke="var(--paper)"
          stroke-width=".85"
          fill="none"
        />
      </g><use href="#bwf-spark" x="163" y="18" />
    </symbol>
    <symbol id="bwf-crown" viewBox="0 0 240 100">
      <use href="#bwf-night" />
      <g stroke="currentColor" fill="none" opacity=".42"
        ><path
          d="M0 78 90 56 24 65M66-4l34 37L78-4m85 0-24 36 42-36m69 74-73-14 73 26M38 81l25-9m123-3 21 8M18 45l47 2m127-2 41-4"
        /><circle cx="120" cy="51" r="36" stroke-dasharray="1 3" /></g
      >
      <g
        transform="rotate(-8 120 52)"
        stroke="currentColor"
        stroke-width="2.1"
        stroke-linejoin="round"
      >
        <path d="m83 34 21 13-1-21 17 21 17-21-1 22 21-14-9 33H92Z" fill="currentColor" />
        <path d="m81 33 12 34q26-7 54 0l12-34q-21 31-39-15-16 45-39 15Z" fill="var(--paper)" />
        <path
          d="m89 45 7 17 12-2-6-7-6 4Zm62 0-7 17-12-2 6-7 6 4Z"
          fill="currentColor"
          stroke="none"
        />
        <path d="M92 68q26-7 56 0l-2 9q-26-6-52 0Z" fill="var(--gleam)" />
        <path d="m120 34 8 13-8 11-8-11Z" fill="var(--gleam)" />
        <path d="m120 39 3 7-3 8-3-8Z" fill="currentColor" stroke="none" />
        <g fill="var(--paper)"
          ><circle cx="81" cy="32" r="3.3" /><circle cx="159" cy="32" r="3.3" /><path
            d="m120 10 5 6-5 6-5-6Z"
          /></g
        >
        <path d="M98 71q22-5 44 0" fill="none" stroke-dasharray="2 3" stroke-width="2.5" />
      </g>
      <use href="#bwf-spark" x="160" y="17" /><use href="#bwf-spark" x="83" y="81" /><use
        href="#bwf-spark"
        x="113"
        y="84"
      />
    </symbol>
    <symbol id="bwf-cards" viewBox="0 0 240 100">
      <use href="#bwf-night" />
      <g stroke="currentColor" stroke-width="1" fill="none" opacity=".45"
        ><path
          d="M-20 70C17 12 72 101 145 52S230 31 254 62M-19 76C23 14 67 111 146 55S230 37 254 68M-18 82C27 16 66 121 150 56S230 43 254 74"
        /></g
      >
      <g transform="rotate(-19 105 53)">
        <rect x="78" y="16" width="51" height="71" rx="5" fill="currentColor" /><rect
          x="82"
          y="20"
          width="43"
          height="63"
          rx="3"
          fill="none"
          stroke="var(--paper)"
          stroke-width="1.2"
        />
        <path
          d="M103 35c-4 7-14 10-13 18 2 9 10 6 12 3l-5 9h13l-5-9c4 4 12 5 12-4 0-7-9-10-14-17Z"
          fill="var(--paper)"
        />
        <use href="#bwf-gleam" x="88" y="28" />
      </g>
      <g transform="rotate(14 137 51)">
        <rect
          x="111"
          y="14"
          width="50"
          height="71"
          rx="5"
          fill="var(--paper)"
          stroke="currentColor"
          stroke-width="2.2"
        />
        <rect
          x="115"
          y="18"
          width="42"
          height="63"
          rx="3"
          stroke="currentColor"
          stroke-width=".8"
          fill="none"
        />
        <path
          d="M136 64c-4-6-16-12-16-21a8 8 0 0 1 16-1 8 8 0 0 1 16 1c0 9-12 15-16 21Z"
          fill="var(--gleam)"
        />
        <use href="#bwf-gleam" x="121" y="25" /><use href="#bwf-gleam" x="151" y="74" />
      </g><use href="#bwf-spark" x="168" y="75" /><use href="#bwf-spark" x="69" y="21" />
    </symbol>
    <symbol id="bwf-mountain" viewBox="0 0 240 100">
      <circle cx="130" cy="47" r="36" fill="var(--gleam)" /><circle
        cx="130"
        cy="47"
        r="40"
        fill="none"
        stroke="currentColor"
        opacity=".28"
      />
      <path
        d="M-10 72 36 30l14 11 17-13 31 27 11-4 27-16 29 13 21-19 14 8 11-7 44 36v40H-10Z"
        fill="var(--sun)"
      />
      <path
        d="M-5 77 19 57l11-2 7-11 12 10 16 7 18-15 9-1 16-21 9 6 4 7 8 3 16 18 23-5 20-10 14 16 35-12 19 18v41H-5Z"
        fill="currentColor"
        opacity=".58"
      />
      <path
        d="m79 52 13-7 16-21 9 6 4 7 8 3 16 18-25-16 1 8-12-20-1 13-5-5-15 19 2-8Zm82 7 27-16 14 16-13-10-1 5-4-3Z"
        fill="var(--paper)"
      />
      <path
        d="M-8 46q27 6 49 25l21 8 34 5 20 18H-8Zm267 3-38 8-32 19-27 5-21 19h119Z"
        fill="currentColor"
      />
      <g fill="var(--paper)"
        ><path
          d="m39 75 55-4-19-3 83-1-38 5 19 4-40 2 23 6-8 2 46 2-20 5-27 8H78l29-10-37-6 21-4Z"
        /><path d="M-15 32h53l-11 2 31 2-60 1Zm142 4 48 1-10 2 42 1-71 2Z" opacity=".8" /></g
      >
      <g fill="currentColor" id="bwf-tree"
        ><path d="m0 0-5 11h3l-6 10h5l-8 10H11L3 21h5L2 11h3Z" /></g
      >
      <g fill="currentColor"
        ><use href="#bwf-tree" x="22" y="35" /><use href="#bwf-tree" x="35" y="45" /><use
          href="#bwf-tree"
          x="16"
          y="44"
        /><use href="#bwf-tree" x="205" y="42" /><use href="#bwf-tree" x="218" y="29" /><use
          href="#bwf-tree"
          x="230"
          y="38"
        /><use href="#bwf-tree" x="189" y="50" /></g
      >
      <path
        d="M52 24q6-2 10 3 0-5 7-7m0-5q4-1 6 2 1-3 5-4m65 12q5-1 7 3 2-5 8-5M95 68h16m-7 6h19M93 84h12m6 11h20"
        stroke="currentColor"
        stroke-width="1.3"
        stroke-linecap="round"
        fill="none"
      />
    </symbol>
    <symbol id="bwf-spider" viewBox="0 0 240 100">
      <circle cx="120" cy="50" r="43" fill="var(--sun)" />
      <g stroke="currentColor" stroke-width=".8" fill="none" opacity=".4">
        <path d="M120-5V110M-6 8l266 87M-12 98l264-98M60-10l119 120M184-12 56 112M-4 56l258-10" />
        <path
          id="bwf-web"
          d="M120 4Q145 17 158 14 158 28 177 29 169 42 183 48 170 57 178 69 158 67 157 84 139 81 120 97 103 81 83 86 82 68 62 71 71 61 57 53 71 41 64 32 81 31 83 16 104 22 120 4Z"
        />
        <use href="#bwf-web" transform="translate(30 12) scale(.75)" /><use
          href="#bwf-web"
          transform="translate(-60 -25) scale(1.5)"
        /><use href="#bwf-web" transform="translate(-144 -60) scale(2.2)" />
      </g>
      <g transform="rotate(12 120 51)" fill="currentColor" stroke-linejoin="round">
        <g id="bwf-legs"
          ><path
            d="M117 37 97 24 87 7l7 19 18 16Zm-2 5L86 32 65 17l19 19 29 11Zm-1 4L84 49 67 70l20-16 27-3Zm-1 4L94 65l-6 29 11-26 16-13Z"
            stroke="currentColor"
            stroke-width=".9"
          /></g
        >
        <use href="#bwf-legs" transform="translate(240 0) scale(-1 1)" />
        <path
          d="M120 83q-24-21-10-33l3-3c-6-4-6-15 0-18l-3-10 8 8h4l8-8-3 10c6 3 6 14 0 18l3 3q14 12-10 33Z"
        />
        <path d="m120 47 4 9 7 3-7 3-4 12-4-12-7-3 7-3Z" fill="var(--paper)" /><path
          d="m120 54 3 5-3 6-3-6Z"
          fill="var(--gleam)"
        />
        <circle cx="116" cy="34" r="1.6" fill="var(--paper)" /><circle
          cx="124"
          cy="34"
          r="1.6"
          fill="var(--paper)"
        />
      </g>
    </symbol>
    <symbol id="bwf-urn" viewBox="0 0 240 100">
      <use href="#bwf-night" />
      <g stroke="currentColor" stroke-width="1" opacity=".5" fill="none"
        ><path
          d="M-7 70Q39 40 77 56T167 55T255 30M-9 74Q34 45 77 60T167 59T255 34M30 90q14-7 41-5m98-42q33-11 69-2"
        /><ellipse cx="120" cy="89" rx="60" ry="6" /><ellipse cx="120" cy="89" rx="85" ry="9" /></g
      >
      <g fill="var(--paper)" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">
        <path
          id="bwf-ear"
          d="M100 48Q74 17 76 41c0 11 17 13 22 27L86 60Q59 41 74 28q8-6 19 8Z"
          fill="var(--gleam)"
        />
        <use href="#bwf-ear" transform="translate(240 0) scale(-1 1)" />
        <path d="M96 25q10 10-2 19-17 17 10 33l-6 9h44l-6-9q27-16 10-33-12-9-2-19Z" />
        <path
          d="m93 21 54 0-4 8H97Zm1 23q26-6 52 0l4 9q-30-7-60 0Zm10 33 32 0m-34 5h36"
          fill="var(--gleam)"
        />
        <path d="M100 21q20-18 40 0Z" fill="currentColor" /><ellipse
          cx="120"
          cy="11"
          rx="5"
          ry="4"
          fill="var(--gleam)"
        />
        <path d="M95 55q25-7 50 0-8 22-25 21t-25-21Z" fill="currentColor" />
        <path d="m101 57 14 3-5 4-8-2Zm38 0-14 3 5 4 8-2Z" fill="var(--paper)" stroke="none" /><path
          d="m120 51 3 10-3 7-3-7Z"
          fill="var(--gleam)"
          stroke="none"
        />
        <path d="m104 32 5 6 6-6 5 6 5-6 6 6 5-6" fill="none" stroke-width="1.4" />
      </g>
    </symbol>
  </defs>
</svg>
