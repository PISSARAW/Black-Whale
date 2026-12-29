<script lang="ts">
  import { locale } from '$lib/i18n'
  import { labels } from '../atlas/labels'
  import { fills, inks, lines, hasCaption, type Piece } from './document'
  let { item: i }: { item: Piece } = $props()
  const ink = $derived(inks[i.color])
  const categories = {
    q: 'question',
    o: 'object',
    p: 'person',
    f: 'group',
    n: 'ability',
    k: 'fact',
    e: 'scene',
    l: 'place',
  } as const
  const source = $derived(categories[i.ref?.[0] as keyof typeof categories])
  const headed = $derived(source && hasCaption(i))
  const text = $derived(i.kind === 'text')
  const words = $derived(lines(i))
</script>

<g transform={'translate(' + i.x + ' ' + i.y + ')'} data-object={i.id}>
  {#if i.kind === 'pen'}
    {@const path = i.points?.map((p) => p.x * i.w + ',' + p.y * i.h).join(' ')}
    <polyline points={path} fill="none" stroke="transparent" stroke-width="15" />
    <polyline
      points={path}
      fill="none"
      stroke={ink}
      stroke-width="3"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  {:else if i.kind === 'arrow'}
    <line x2={i.w} y2={i.h} stroke="transparent" stroke-width="18" />
    <line x2={i.w} y2={i.h} stroke={ink} stroke-width="2.8" stroke-linecap="round" />
    <path
      d="M-14 -7 0 0 -14 7"
      transform={'translate(' +
        i.w +
        ' ' +
        i.h +
        ') rotate(' +
        (Math.atan2(i.h, i.w) * 180) / Math.PI +
        ')'}
      stroke={ink}
      stroke-width="2.8"
      fill="none"
      stroke-linejoin="round"
      stroke-linecap="round"
    />
  {:else if i.kind === 'image'}
    <image width={i.w} height={i.h} href={i.media} preserveAspectRatio="xMidYMid meet" />
  {:else}
    {#if i.kind === 'ellipse'}
      <ellipse
        cx={i.w / 2}
        cy={i.h / 2}
        rx={i.w / 2}
        ry={i.h / 2}
        fill={fills[i.color]}
        stroke={ink}
        stroke-width="2"
      />
    {:else if i.kind === 'note'}
      <rect x="1" y="3" width={i.w} height={i.h} fill="#172135" opacity=".11" rx="2" />
      <rect width={i.w} height={i.h} fill={fills[i.color]} rx="2" />
      <path d={'M0 0h' + i.w + 'v7H0Z'} fill={ink} opacity=".16" />
    {:else if text}
      <rect width={i.w} height={i.h} fill="transparent" />
    {:else}
      {@const paper = i.kind === 'source' || i.kind === 'file'}
      <rect
        width={i.w}
        height={i.h}
        fill={paper ? 'white' : fills[i.color]}
        stroke={paper ? '#c3cad4' : ink}
        stroke-width={paper ? 1.3 : 2}
        rx="9"
      />
      {#if paper}<rect width="5" x="1" y="4" height={Math.max(i.h - 8, 1)} rx="2" fill={ink} />{/if}
    {/if}
    {#if headed}
      <text
        x="17"
        y="24"
        font-family="system-ui, sans-serif"
        font-size="12"
        font-weight="600"
        fill={ink}
      >
        {i.caption}{i.caption ? '  ·  ' : ''}{labels[$locale][source]}
      </text>
    {/if}
    <text
      font-family="system-ui, sans-serif"
      font-size={text ? 20 : 14}
      font-weight={text || i.kind === 'source' ? 600 : 470}
      fill={text ? ink : '#1a2636'}
      text-anchor="middle"
      pointer-events="none"
    >
      {#each words as line, j (j)}
        <tspan
          font-weight={headed && j ? 420 : undefined}
          fill={headed && j ? '#4a596c' : undefined}
          x={headed ? 17 : i.w / 2}
          text-anchor={headed ? 'start' : 'middle'}
          y={headed ? 49 + j * 19 : i.h / 2 + (j - (words.length - 1) / 2) * (text ? 25 : 19) + 5}
          >{line}</tspan
        >
      {/each}
    </text>
  {/if}
  {#if i.locked}<path
      d="M6 12v9h12v-9zM8 12V9a4 4 0 1 1 8 0v3"
      fill="white"
      stroke="#435364"
      stroke-width="1.6"
    />{/if}
</g>
