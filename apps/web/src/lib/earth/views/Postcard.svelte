<script lang="ts">
  import { terrain, seedId } from '../terrain'
  import { hash } from '../nature/field'
  export let id: string
  export let fr: boolean
  const n = Number(seedId(id).slice(3))
  const kind = terrain(id)
  const water =
    kind === 'port' || kind === 'deck' || kind === 'marsh' || [47, 66, 76, 77, 107].includes(n)
  const home = [16, 21, 22, 39, 40, 63, 64, 72, 94, 131].includes(n)
  const interior = [
    24, 25, 42, 43, 50, 100, 101, 105, 112, 116, 117, 131, 134, 147, 148, 149, 150, 154, 155, 157,
    158, 159, 163, 166, 176, 177, 182, 183, 185,
  ].includes(n)
  const urban =
    kind === 'town' && ![16, 21, 22, 35, 38, 39, 40, 63, 64, 67, 72, 89, 94, 124, 131].includes(n)
  const high = [
    23, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 59, 103, 104, 105,
  ].includes(n)
  const sand = kind === 'desert' || [60, 61, 62, 102].includes(n)
  const ink = sand ? '#673e36' : high ? '#20334f' : water ? '#103f51' : '#173e3c'
  const mid = sand ? '#bd7753' : high ? '#63758a' : water ? '#397d85' : '#527966'
  const rand = (i: number) => hash(i + 1, n + 1)
  const ridge = (j: number) =>
    '0,160 ' +
    Array.from(
      { length: 25 },
      (_, i) =>
        i * 20 +
        ',' +
        (72 +
          j * 19 +
          Math.sin(i * 0.68 + n) * 12 -
          rand(i + 100 * j) * (n === 36 || n === 28 ? 62 : 27)),
    ).join(' ') +
    ' 480,160'
</script>

<div
  class="land"
  style:background={sand
    ? 'linear-gradient(#c28164,#ffdb8d)'
    : high
      ? 'linear-gradient(#586189,#ffc495)'
      : water
        ? 'linear-gradient(#659bb6,#ffe5b6)'
        : 'linear-gradient(#72a7ae,#f5daa6)'}
>
  <svg viewBox="0 0 480 160" aria-hidden="true">
    <circle cx={72 + rand(2) * 330} cy="48" r="26" fill="#fff1c8" />
    {#each Array(12) as _, i (i)}
      <rect
        x={rand(i) * 480 - 45}
        y={12 + rand(i + 8) * 58}
        width={32 + rand(i + 4) * 68}
        height={1 + rand(i) * 3}
        rx="3"
        fill="#fff5da"
        opacity=".38"
      />
    {/each}
    <polygon points={ridge(0)} fill={mid} opacity=".42" />
    <polygon points={ridge(1)} fill={mid} />
    {#if urban}
      {#each Array(32) as _, i (i)}
        {@const h = 10 + rand(i) * (high ? 76 : 30)}
        <g transform={'translate(' + i * 15 + ' ' + (126 - h) + ')'}>
          <rect
            width={16 + rand(i + 2) * 12}
            height={h + 2}
            fill={ink}
            opacity={0.65 + rand(i) * 0.35}
          />
          {#if !high}<path d="M-3 0L10 -9L23 0Z" fill={ink} />{/if}
          {#each Array(Math.floor(h / 8)) as _, j (j)}<path
              d={'M3 ' + (j * 8 + 4) + 'h10'}
              stroke="#ffd28c"
              opacity={rand(i * 33 + j) * 0.8}
              stroke-width="2"
              stroke-dasharray="3 2"
            />{/each}
        </g>
      {/each}
    {:else if !sand && kind !== 'deck'}
      {#each Array(56) as _, i (i)}
        <path
          d="M-12 0L-5 -13H-10L0 -36L10 -13H5L12 0Z"
          transform={'translate(' + i * 9 + ' 128) scale(' + (0.5 + rand(i) * 1.1) + ')'}
          fill={ink}
          opacity=".83"
        />
      {/each}
    {/if}
    <g fill={ink}>
      {#if home}
        {#each [0, 1, 2] as i (i)}
          <g
            transform={'translate(' +
              (145 + i * 88) +
              ' ' +
              (i === 1 ? 68 : 90) +
              ') scale(' +
              (i === 1 ? 1 : 0.7) +
              ')'}
          >
            <rect x="-32" width="64" height="60" fill="#aa7149" />
            <path
              d="M-44 4L-4 -29L44 4L36 8L-4 -19L-38 9Z M-34 2H34V9H-34Z M-32 3H-27V60H-32Z M27 3H32V60H27Z"
            />
            <path d="M-9 60V26Q0 16 9 26V60Z" />
            <path stroke="#ffda8b" stroke-width="9" d="M-19 18v12M19 18v12" />
          </g>
        {/each}
      {:else if [14, 15, 19, 30, 78, 90, 119].includes(n)}
        <path d="M12 120H128L110 132H32ZM59 118V30H62V118ZM81 119V65H84V119Z" />
        <path d="M56 40L16 107L56 103ZM66 49L79 95L66 104ZM88 69L120 105L88 108Z" fill="#ffe4ae" />
        <path d="M297 125V95H437V125ZM288 95L325 72H411L448 95Z" />
        <path d="M316 107H423" stroke="#ffe0a6" stroke-dasharray="9 7" stroke-width="9" />
      {:else if n === 38}
        {#each [0, 1, 2, 3] as i (i)}
          <rect
            x={155 + 17 * i}
            y={20 + 22 * i}
            width={170 - 34 * i}
            height={110 - 22 * i}
            fill={i % 2 ? mid : ink}
            stroke="#bbb28d"
            stroke-width="2"
          />
        {/each}
        <path d="M240 20V130" stroke="#d7bb81" stroke-width="2" />
      {:else if [57, 107].includes(n)}
        <path d="M330 130V48H314L306 22H378L370 48H354V130ZM341 22V2H343V22Z" />
        <path d="M312 27H372L368 39H316Z" fill="#f3c793" />
        <path
          d="M82 34L129 32L100 9H113L155 32L182 32Q199 34 182 38L151 38L110 59H97L128 38H82L65 23H73Z"
        />
      {:else if [44, 45, 46].includes(n)}
        <g fill="#f3f2e7" stroke="#8596a7" stroke-width=".8">
          <path
            d="M206 129L217 99L221 75L226 74L233 24L236 22V10Q240 3 244 10V22L247 24L253 67L258 73L263 104L276 129Z"
          />
          <path
            d="M234 30L226 120M246 29L253 120M242 88V119M237 52L235 82"
            fill="none"
            stroke-width="2"
          />
          {#each [[228, 32], [252, 47], [223, 60], [260, 82], [214, 97]] as disk (disk)}
            <path
              d={'M' + disk[0] + ' ' + disk[1] + 'L240 ' + (disk[1]! + 14) + 'V' + disk[1] + 'Z'}
              fill="#bdcad2"
            />
            <ellipse cx={disk[0]} cy={disk[1]} rx="8" ry="3.5" />
          {/each}
        </g>
      {:else if kind === 'tower'}
        {#if n === 77}<path
            d="M231 129L238 52H258L266 129ZM231 52V46H265V52ZM232 31L248 18L264 31Z"
          /><rect x="239" y="32" width="18" height="14" fill="#ffda80" />
        {:else if n === 29}<path d="M198 126V23H276V126Z" /><path
            stroke={mid}
            stroke-width="3"
            d="M204 25V126M220 25V126M250 25V126M266 25V126"
          />
        {:else}<path
            d="M202 127L227 54L216 37H263L251 54L276 127ZM221 33L230 25H249L258 33ZM238 25V3H241V25Z"
          /><path stroke="#febf81" stroke-width="3" d="M218 40H261M225 49H254M214 94H265" />{/if}
      {:else if kind === 'tree'}
        <path d="M216 136Q246 100 230 51L173 25L236 45L284 17L248 55Q240 90 264 136Z" />
        {#each Array(21) as _, i (i)}<ellipse
            cx={155 + rand(i) * 170}
            cy={23 + rand(i + 30) * 26}
            rx={24 + rand(i + 5) * 32}
            ry="17"
          />{/each}
      {:else if kind === 'palace' || n === 38 || n === 61 || n === 81}
        {#each [0, 1, 2] as i (i)}<g
            transform={'translate(' + (178 + i * 62) + ' ' + (i === 1 ? 52 : 78) + ')'}
            ><rect x="-28" width="56" height="74" /><path d="M-39 1L0 -27L39 1Z" /><path
              stroke="#efbc7e"
              stroke-width="6"
              d="M-14 8v16M0 8v16M14 8v16"
            /></g
          >{/each}
      {:else if kind === 'deck' || n === 114}
        <path
          d="M92 96H384L357 132H137ZM136 93V75H318V93ZM172 73V58H277V73ZM186 55V35H201V55ZM223 55V41H238V55Z"
        /><path
          stroke="#ffd594"
          stroke-width="4"
          stroke-dasharray="6 6"
          d="M146 84H314M181 66H272"
        />
      {:else if n === 91 || n === 130}
        <path d="M155 128Q187 108 197 61Q207 19 245 36Q278 26 286 74L325 128Z" />
      {/if}
      <path d="M0 119Q125 132 241 123T480 120V160H0Z" />
    </g>
    {#if water}
      <rect y="129" width="480" height="32" fill={mid} />
      {#each Array(50) as _, i (i)}<rect
          x={rand(i) * 480}
          y={130 + rand(i + 90) * 30}
          width={rand(i + 8) * 55}
          height="1.5"
          fill="#ffe1a2"
          opacity={rand(i) * 0.7}
        />{/each}
    {/if}
    <path d="M0 138L29 134L132 160H0ZM480 126L413 141L342 160H480Z" fill={ink} />
    {#if interior}
      <path
        fill="#101c29"
        fill-rule="evenodd"
        d="M0 0H480V160H0Z M95 135V60Q95 9 150 9H330Q385 9 385 60V135Z"
      />
      {#each [127, 188, 292, 353] as x (x)}
        <path d={'M' + x + ' 8v132'} stroke="#1b2b35" stroke-width={n === 42 || n === 50 ? 8 : 4} />
      {/each}
      <path d="M82 135H398M62 145H418M42 155H438" stroke="#977351" stroke-width="4" />
      <path d="M42 42v29M438 42v29" stroke="#f4cc88" stroke-width="8" />
    {/if}
  </svg>
  <span>{fr ? 'Vue imaginée' : 'Artist’s impression'}</span>
</div>

<style>
  .land {
    position: relative;
    overflow: hidden;
    border-radius: 10px;
    margin: 9px 0;
  }
  .land svg {
    display: block;
    width: 100%;
    height: auto;
  }
  span {
    position: absolute;
    bottom: 4px;
    left: 6px;
    padding: 2px 6px;
    border-radius: 5px;
    background: #091825bc;
    color: #fff4d8;
    font-size: 10px;
  }
</style>
