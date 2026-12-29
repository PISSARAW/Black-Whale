<script lang="ts">
  import type { Size } from './geometry'
  let { size, plan }: { size: Size; plan: string } = $props()
  const key = $props.id()
  const paint = (name: string) => 'url(#' + key + name + ')'
  const outline =
    'M-428 -260H336 C503 -260 600 -158 600 0 S503 260 336 260 H-428 C-535 260 -600 145 -600 0 S-535 -260 -428 -260Z'
  const dividers = Array.from(
    { length: 93 },
    (_, i) => 'M' + (i * 8 - 414) + ' -251v' + (i % 5 === 0 ? 10 : 4),
  ).join('')
  const ticks = Array.from({ length: 180 }, (_, i) => i * 2)
</script>

<svg
  class="net-deck"
  viewBox="-627 -282 1254 587"
  preserveAspectRatio="none"
  width={size.width * (size.width < 580 ? 1 : 0.945)}
  height={size.height * 0.832}
  aria-hidden="true"
>
  <defs>
    <linearGradient id={key + 'edge'} x1="0" x2="1" y1="0" y2=".33">
      <stop stop-color="#513922" /><stop offset=".09" stop-color="#d8bb7e" /><stop
        offset=".21"
        stop-color="#685235"
      /><stop offset=".31" stop-color="#a68858" /><stop offset=".53" stop-color="#d6b87b" /><stop
        offset=".72"
        stop-color="#796040"
      /><stop offset=".92" stop-color="#b99963" /><stop offset="1" stop-color="#4f3a29" />
    </linearGradient>
    <radialGradient id={key + 'felt'} cx=".48" cy=".35" r=".72">
      <stop stop-color="#315557" /><stop offset=".62" stop-color="#193b42" /><stop
        offset="1"
        stop-color="#0e252d"
      />
    </radialGradient>
    <linearGradient id={key + 'case'} x1="0" x2="1" y1="0" y2=".18">
      <stop stop-color="#0c1416" /><stop offset=".095" stop-color="#364349" /><stop
        offset=".2"
        stop-color="#1b292e"
      /><stop offset=".54" stop-color="#27393c" /><stop offset=".77" stop-color="#19282d" /><stop
        offset=".97"
        stop-color="#0a131a"
      />
    </linearGradient>
    <pattern id={key + 'hatch'} width="6" height="6" patternUnits="userSpaceOnUse"
      ><path d="M0 6 6 0" stroke="#bfd3be" stroke-width=".6" opacity=".23" /></pattern
    >
    <pattern id={key + 'weave'} width="3" height="3" patternUnits="userSpaceOnUse"
      ><path d="M0 0h3v1H0Z" fill="#04151b" opacity=".11" /><path
        d="M0 0v3"
        stroke="#acbeae"
        opacity=".08"
      /></pattern
    >
    <pattern id={key + 'grid'} width="45" height="42" patternUnits="userSpaceOnUse">
      <path d="M45 0H0V42" stroke="#a9c5b7" fill="none" stroke-width=".75" opacity=".25" />
      <path d="M-2 0H2M0 -2V2" stroke="#d7d0ac" fill="none" stroke-width=".85" opacity=".32" />
    </pattern>
    <clipPath id={key + 'clip'}><path d={outline} transform="scale(.972 .94)" /></clipPath>
  </defs>
  <g stroke-linejoin="round">
    <path
      d={outline}
      transform="translate(0 26)"
      fill="#040e13"
      stroke="#040d12"
      stroke-width="9"
    />
    <path
      d={outline}
      transform="translate(0 21)"
      fill={paint('case')}
      stroke={paint('edge')}
      stroke-width="3"
    />
    <path
      d={outline}
      transform="translate(0 13)"
      fill={paint('case')}
      stroke="#06161d"
      stroke-width="2"
    />
    <path d={outline} transform="translate(0 6)" fill={paint('case')} stroke="#425050" />
    <path d={outline} fill="#172a2c" stroke={paint('edge')} stroke-width="5" />
    <path d={outline} transform="scale(.988 .972)" fill="none" stroke="#040e13" stroke-width="5" />
    <path
      d={outline}
      transform="scale(.98 .956)"
      fill={paint('felt')}
      stroke={paint('edge')}
      stroke-width="2.5"
    />
    <g clip-path={paint('clip')}>
      <path d={outline} fill={paint('weave')} opacity=".52" />
      <path d={outline} fill={paint('grid')} />
      <g
        transform="scale(4.52 3.32)"
        stroke="#acd2c5"
        stroke-width=".22"
        fill="#709693"
        fill-opacity=".09"
        opacity=".22"><path d={plan} /></g
      >
      <g stroke="#c1cdb2" opacity=".33" stroke-width=".8" fill="none">
        <path d="M-590 0H590M0-256V256" stroke-dasharray="14 5 2 5" />
        <path d="M-580 -145H580M-580 145H580M-382 -250V250M382 -250V250" stroke-dasharray="3 6" />
        {#each [1, -1] as side (side)}
          <g transform={'scale(' + side + ' 1)'}>
            <path
              d="M455 -198 Q583 -105 566 51 Q553 159 452 205 L452 181 Q622 12 455 -176Z"
              fill={paint('hatch')}
            />
            <path d="M433 -230V230M441 -204V204 M465 -103A143 143 0 0 1 465 103" />
            <path d="M456 -29h98v58h-98Z M465 -20h78v40h-78Z" fill={paint('hatch')} />
          </g>
        {/each}
      </g>
    </g>
    <path
      d={outline}
      transform="scale(.957 .897)"
      fill="none"
      stroke="#bdad77"
      stroke-width=".9"
      opacity=".68"
    />
    {#each [1, -1] as side (side)}
      <g transform={'scale(1 ' + side + ')'}>
        <path d={dividers} stroke="#b89961" stroke-width="1" opacity=".85" />
        {#each [-409, -217, -21, 175, 319] as x (x)}
          <circle cx={x} cy="-260" r="4.3" fill="#192528" stroke="#ccaa6b" stroke-width="1.3" />
          <circle cx={x} cy="-260" r="1.8" fill="#c6a669" />
        {/each}
      </g>
    {/each}
  </g>
  <g transform="scale(1 .79)" fill="none" stroke="#ddc691" opacity=".57">
    <circle r="135" stroke-width="1.5" /><circle r="131" /><circle r="111" />
    <circle r="103" stroke-dasharray="1 4" />
    {#each ticks as deg (deg)}
      <path
        transform={'rotate(' + deg + ')'}
        d={'M0 -131V' + (deg % 10 ? '-127' : '-118')}
        stroke-width={deg % 10 ? 0.8 : 1.55}
      />
    {/each}
    {#each [0, 45, 90, 135, 180, 225, 270, 315] as angle (angle)}
      <g transform={'rotate(' + angle + ') scale(' + (angle % 90 ? 0.68 : 1) + ')'}>
        <path d="M0 -157 16 -45 0 -29 -16 -45Z" fill="#163137" />
        <path d="M0 -157V-29L-16 -45Z" fill="#ddc691" fill-opacity=".61" />
      </g>
    {/each}
  </g>
</svg>
