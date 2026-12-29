<script lang="ts">
  import { t, locale } from '$lib/i18n'
  import { words } from './copy'
  import { connector } from './geometry'
  import { inks, type Diagram, type Tie, type Item } from './model'
  import Crest from './Crest.svelte'

  let {
    diagram,
    tree,
    selected,
    person,
    choose,
    detail,
    folded,
    branches,
    toggle,
  }: {
    diagram: Diagram
    tree: boolean
    selected: string
    person?: string
    choose: (item: Item) => void
    folded: string[]
    branches: Diagram['lines']
    toggle: (id: string) => void
    detail: (tie: Tie) => void
  } = $props()
  const byId = $derived(new Map(diagram.items.map((item) => [item.id, item])))
  const w = $derived(words[$locale])
  const paths = $derived(
    diagram.lines.map((line) => ({
      ...line,
      ...connector(byId.get(line.from)!, byId.get(line.to)!, line),
    })),
  )
  const otherLinks = $derived.by(() => {
    if (!tree || !person) return []
    const margin = Math.min(...diagram.items.map((i) => i.x)) - 127
    return diagram.items.flatMap((item) =>
      (item.person?.parents.slice(1) ?? []).flatMap((id) => {
        if (person !== id && item.person?.id !== person) return []
        const parent = diagram.items.find((i) => i.person?.id === id)
        if (!parent) return []
        return [`M${parent.x} ${parent.y} H${margin} V${item.y + 12} H${item.x}`]
      }),
    )
  })
  let hovered = $state('')
  const highlight = $derived(paths.some((line) => line.tie?.id === hovered) ? hovered : selected)
  const labels = $derived({ ...$t.factions.relationTypes, recruitment: w.recruitment })
</script>

<svg class="edges" width="1" height="1" aria-hidden="true">
  {#each paths as line (line.to + '@' + line.from)}
    {@const edge = line.tie}
    {#if edge}
      <!-- Same action as the focusable text label, with a wider pointer target. -->
      <path
        role="presentation"
        data-connection={edge.id}
        d={line.d}
        fill="none"
        stroke="transparent"
        stroke-width="16"
        pointer-events="stroke"
        cursor="pointer"
        onclick={() => detail(edge)}
        onpointerenter={() => (hovered = edge.id)}
        onpointerleave={() => (hovered = '')}
      />
    {/if}
    <path
      d={line.d}
      stroke={line.tie ? inks[line.tie.type] : '#98a4b1'}
      fill="none"
      stroke-width={tree ? 1.5 : line.tie?.id === highlight ? 3.5 : line.secondary ? 1.7 : 2.4}
      stroke-dasharray={line.secondary ? '6 4' : undefined}
      opacity={highlight && highlight !== line.tie?.id ? 0.22 : line.secondary ? 0.7 : 0.9}
    />
  {/each}
  {#each otherLinks as d (d)}<path
      {d}
      stroke="#6958a7"
      fill="none"
      stroke-dasharray="5 4"
      stroke-width="2"
    />{/each}
</svg>
{#each paths as line (line.to + '@' + line.from)}
  {@const tie = line.tie}
  {#if tie}
    <button
      class="label"
      style:left={line.x + 'px'}
      style:top={line.y + 'px'}
      style:--ink={inks[tie.type]}
      class:secondary={line.secondary}
      class:lit={tie.id === highlight}
      aria-label={byId.get(line.from)?.faction.name +
        ' · ' +
        labels[tie.type] +
        ' · ' +
        byId.get(line.to)?.faction.name}
      title={tie.label + ' · ' + $t.common.chapterShort(tie.chapter)}
      onclick={() => detail(tie)}
      onmouseenter={() => (hovered = tie.id)}
      onmouseleave={() => (hovered = '')}
      onfocus={() => (hovered = tie.id)}
      onblur={() => (hovered = '')}
    >
      <span>{labels[tie.type]}</span>
    </button>
  {/if}
{/each}
{#each diagram.items as item (item.id)}
  {@const f = item.faction}
  {#if tree}
    <button
      class="org"
      class:primary={item.focus}
      class:assigned={item.person?.assigned}
      class:chosen={person && person === item.person?.id}
      style:left={item.x + 'px'}
      style:top={item.y + 'px'}
      data-move={item.id}
      onclick={() => choose(item)}
    >
      <Crest faction={f} person={item.person} size={item.focus ? 48 : 38} />
      <span
        ><strong>{item.person?.name ?? f.name}</strong><small
          >{item.person?.role ?? w.members}</small
        ></span
      >
    </button>
    {@const count = branches.filter((l) => l.from === item.id).length}
    {#if count}
      {@const name = item.person?.name ?? f.name}
      {@const hint =
        (folded.includes(item.id)
          ? $locale === 'fr'
            ? 'Déplier'
            : 'Expand'
          : $locale === 'fr'
            ? 'Replier'
            : 'Collapse') +
        ' · ' +
        name}
      <button
        class="fold"
        style:left={item.x + 'px'}
        style:top={item.y + (item.focus ? 45 : 40) + 'px'}
        aria-expanded={!folded.includes(item.id)}
        aria-label={hint}
        title={hint}
        onclick={() => toggle(item.id)}>{folded.includes(item.id) ? '+' : '−'} {count}</button
      >
    {/if}
  {:else}
    <button
      class="node"
      class:active={item.focus}
      class:outer={item.outer}
      data-move={item.id}
      style:left={item.x + 'px'}
      style:top={item.y + 'px'}
      aria-pressed={item.focus}
      title={f.name + ' · ' + $t.factions.recordCount(f.members.length)}
      onclick={() => choose(item)}
    >
      <span class="disc"><Crest faction={f} size={item.focus ? 100 : item.outer ? 60 : 76} /></span>
      <strong>{f.name}</strong>
    </button>
  {/if}
{/each}

<style>
  .fold {
    height: 24px;
    padding: 1px 9px;
    border-radius: 14px;
    font: 600 12px system-ui;
    background: white;
    border: 1px solid #b9c9de;
    color: var(--blue);
    box-shadow: 0 1px 3px #12284019;
  }
  .fold:hover {
    background: #e2ebfc;
  }
  .edges {
    position: absolute;
    overflow: visible;
    pointer-events: none;
  }
  button {
    position: absolute;
    transform: translate(-50%, -50%);
    white-space: nowrap;
    touch-action: none;
  }
  .label {
    color: var(--ink);
    font: 560 calc(13px * var(--read))/1.35 system-ui;
    padding: 8px 0;
  }
  .label span {
    display: block;
    background: var(--board);
    padding: 2px 6px;
    border-radius: 4px;
  }
  .label span::first-letter {
    text-transform: uppercase;
  }
  .label.secondary {
    font-size: calc(12px * var(--read));
    font-weight: 500;
  }

  @container (max-width:530px) {
    .outer strong,
    .node strong {
      max-width: 166px;
      white-space: normal;
      width: max-content;
      line-height: 1.15;
    }
    .node.active strong {
      max-width: 225px;
    }
    .label span {
      padding: 2px 3px;
    }
    .org strong {
      font-size: 15px;
    }
    .org small {
      font-size: 13px;
    }
  }
  .label:hover,
  .label.lit {
    z-index: 3;
  }
  .label:hover span,
  .label.lit span {
    color: white;
    background: var(--ink);
  }
  .node {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    border-radius: 50%;
  }
  .disc {
    display: flex;
    border: 4px solid white;
    box-shadow:
      0 0 0 1px #19253726,
      0 3px 6px #15212f26;
    border-radius: 50%;
    background: #fff;
    transition: box-shadow 120ms;
  }
  .active .disc {
    box-shadow:
      0 0 0 3px var(--blue),
      0 0 0 8px #2c64d514,
      0 4px 10px #1016251f;
  }
  .node:hover .disc {
    box-shadow:
      0 0 0 3px var(--blue),
      0 4px 10px #10162524;
  }
  .node strong {
    position: absolute;
    top: calc(100% + 6px);
    font-size: calc(16px * var(--read));
    line-height: 1.4;
    font-weight: 640;
    letter-spacing: -0.3px;
    background: var(--board);
    padding: 0 4px;
    border-radius: 3px;
  }
  .outer strong {
    font-size: calc(14px * var(--read));
    font-weight: 560;
  }
  .active strong {
    font-size: calc(19px * var(--read));
    letter-spacing: -0.5px;
  }
  .org {
    display: flex;
    align-items: center;
    gap: 10px;
    background: white;
    text-align: left;
    width: 190px;
    height: 80px;
    padding: 10px;
    border: 1px solid #c8d0d9;
    border-radius: 10px;
    box-shadow: 0 2px 4px #0f172a10;
    white-space: normal;
  }
  .org span {
    min-width: 0;
  }
  .org strong {
    overflow-wrap: anywhere;
    display: block;
    font-weight: 600;
    line-height: 1.18;
    font-size: calc(14px * var(--read));
  }
  .org small {
    display: block;
    color: var(--dim);
    line-height: 1.2;
    font-size: calc(11.5px * var(--read));
    margin-top: 3px;
  }
  .org.assigned {
    border-style: dashed;
    border-color: #9673ad;
    background: #fdfaff;
  }
  .org.primary {
    width: 224px;
    height: 90px;
    border-color: #94afde;
    background: #f8fbff;
  }
  .org:hover,
  .org.chosen {
    outline: 2px solid var(--blue);
  }
</style>
