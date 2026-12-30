<script lang="ts">
  export let confirmed = false
</script>

<div class="face-off" class:confirmed aria-hidden="true">
  <svg class="split" viewBox="0 0 170 700" preserveAspectRatio="none">
    <path
      d="M142-20 87 176 114 130 62 336 87 313 47 457 56 448 2 729 92 430 77 454 120 262 96 290 146 84 130 97 169-20Z"
      fill="#060915"
    />
    <path
      d="M145-30 98 144 106 133 73 305 88 284 63 394 77 382 21 648 88 415 72 445 111 282 91 305 143 76 129 97 157-30Z"
      fill="#ffc34e"
    />
    <path
      d="M148-16 111 121 124 98 79 302 101 273 18 673 93 375 86 380 107 264 90 282 139 70 128 93 156-16Z"
      fill="#fff6c1"
    />
    <path
      d="M55 250 76 200 63 261 54 275 45 324ZM103 442l-12 90 28-124-14 40 14-68Z"
      fill="#fff3c0"
    />
  </svg>
  {#if confirmed}<svg class="versus" viewBox="0 0 222 200">
      <defs>
        <linearGradient id="versus-flare" x1="0" x2="0.22" y1="0" y2="1">
          <stop stop-color="#fffcdc" /><stop offset=".44" stop-color="#ffdc58" /><stop
            offset="1"
            stop-color="#ff712e"
          />
        </linearGradient>
      </defs>
      <path
        d="M11 68 64 76 24 48 78 68 66 8 103 55 158 10 143 51 203 32 160 75 222 80 153 107 207 142 154 129 167 189 117 151 87 196 80 145 22 184 46 132 1 124 42 100Z"
        fill="#0b1018"
      />
      <path
        fill="#f35a24"
        d="M109 65 135 12 118 63 211 37 148 72 209 70 139 113 167 154 126 137 67 193 82 141 0 152 58 110 3 81 65 93 32 21Z"
      />
      <path
        d="M23 56 89 72 115 26 107 67 185 40 146 81 214 85 145 109 197 164 129 126 96 176 100 141 37 182 54 122 13 126 55 106Z"
        fill="#070e19"
      />
      <g
        stroke-linejoin="round"
        stroke="#13101a"
        stroke-width="10"
        paint-order="stroke"
        fill="url(#versus-flare)"
      >
        <path
          d="m23 47 12 6-5-13 25 12 3 16 6-8 7 47 39-66-1 8 21-25-3 15 11-6-10 23-5 1-59 101-9 5-11-18-5-36 6 13-7-39Z"
        />
        <path
          d="m195 53-6 10 11-2-26 19 2-6q-22 2-40 17l34 7 6 9-5 4 5 5q-19 31-87 55l5-8-12-1 1-9 6-3-7-7 32-6-7 6 42-24-36-6-8-11 5-12q17-26 66-39l-5 6Z"
        />
      </g>
      <path
        d="m36 60 11 5 9 59-6-11ZM90 85l36-43-42 64ZM129 88q17-24 55-29l-18 6ZM101 151l42-20-35 22Z"
        fill="#fffcdc"
      />
    </svg>{/if}
</div>

<style>
  .face-off {
    position: absolute;
    inset: 0;
    pointer-events: none;
    --meet: 66.3%;
    mask-image: linear-gradient(black 68%, transparent 100%);
  }
  .split,
  .versus {
    position: absolute;
    left: var(--meet);
    transform: translate(-50%, -50%);
    top: 45%;
    overflow: visible;
  }
  .split {
    width: clamp(125px, 12vw, 280px);
    height: 114%;
    filter: drop-shadow(0 0 6px #ff7b37aa);
  }
  .versus {
    width: clamp(136px, 14vw, 320px);
    filter: drop-shadow(0 4px 1px #050811);
  }
  @media (max-width: 820px) and (orientation: portrait), (max-width: 675px) {
    .face-off {
      --meet: 50%;
    }
    .split {
      width: 23%;
    }
    .versus {
      width: 24%;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    .versus {
      animation: meet 0.34s cubic-bezier(0.15, 0.83, 0.3, 1.3) both;
    }
    .split {
      animation: flare 2.8s ease-in-out infinite alternate;
    }
  }
  @keyframes meet {
    from {
      transform: translate(-50%, -50%) scale(2.2) rotate(-13deg);
      opacity: 0;
    }
    to {
      transform: translate(-50%, -50%) scale(1);
      opacity: 1;
    }
  }
  @keyframes flare {
    from {
      filter: drop-shadow(0 0 4px #ff9822);
    }
    to {
      filter: drop-shadow(0 0 12px #fff596);
    }
  }
  .face-off.confirmed {
    --meet: 50%;
    mask-image: none;
  }
  .confirmed .split {
    width: 24%;
  }
  .confirmed .versus {
    width: 30%;
    top: 50%;
  }
</style>
