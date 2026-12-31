<script lang="ts">
  import { camera, radius, span } from '../sphere'
  import type { Pose, XY } from '../types'
  import { catalogue, type Motif } from './catalogue'
  import { anchor } from './anchors'
  import { reading, labels, resemblance } from './evidence'
  import { plates } from './sources'
  import {
    humanKm,
    greedKm,
  } from '../../../../../../packages/canon-compiler/src/geography/atlas/planet'
  import { ranges, glyphWidth, type Mode } from './scale'
  import { phenomena } from './phenomena'
  import { glyphs } from './glyphs'
  let submerged = false
  function locationOf(m: Motif) {
    return 'at' in m ? (m.at as XY) : anchor(m.id)
  }
  function symbol(m: Motif) {
    return 'path' in m ? (m.path as string) : glyphs[m.id]
  }
  export let pose: Pose
  export let width: number
  export let height: number
  export let cap: number | null
  export let fr: boolean
  export let fly: (at: XY, zoom: number) => void
  export let close: () => void
  let mode: Mode = 'index'
  let reference = 1
  $: range = current && ranges[current.id]
  let factor = 1
  $: multiplier = mode === 'study' ? factor : 1
  let id = ''
  let uncertain = false
  let expanded = true
  const tr = (en: string, french: string) => (fr ? french : en)
  let lang: 'fr' | 'en'
  $: lang = fr ? 'fr' : 'en'
  $: all = [...catalogue(cap), ...phenomena(cap)]
  $: list = all.filter(
    (m) => (!submerged || m.group === 'sea') && (uncertain || reading(m) === 'clear'),
  )
  $: current = list.find((m) => m.id === id) ?? list[0]
  $: related = current && resemblance(current.id, all)
  // Fade out before the local city renderer takes over.
  $: opacity = Math.max(0, Math.min(1, (12 - pose.zoom) / 4))
  $: entries = list.map((m) => ({ m, at: locationOf(m), path: symbol(m) }))
  $: project = opacity > 0 ? camera({ width, height }, pose) : null
  $: world = (radius({ width, height }, pose) * span) / (pose.flat ? 1.3 : 1)
  function focus(m: Motif) {
    id = m.id
    expanded = true
    fly(locationOf(m), m.plate === 'route' ? 4 : 2.6)
  }
</script>

<div class="field" class:submerged style:opacity>
  {#if project}
    {#each entries as { m, at, path } (m.id)}
      {@const p = project(at)}
      {@const w = glyphWidth(m.id, mode, { world, factor })}
      {#if p.z > 0 && p.x >= -w / 2 && p.y >= -w / 2 && p.x <= width + w / 2 && p.y <= height + w / 2}
        <button
          class="mark"
          class:selected={m === current}
          style:left={p.x + 'px'}
          style:top={p.y + 'px'}
          style:width={w + 'px'}
          title={m[lang]}
          aria-label={m[lang]}
          on:click={() => focus(m)}
        >
          <svg viewBox="0 0 64 40" aria-hidden="true">
            <path fill="currentColor" fill-rule="evenodd" d={path} />
          </svg>
        </button>
      {/if}
    {/each}
  {/if}
</div>
<aside aria-label={tr('Megafauna', 'Mégafaune')}>
  <header>
    <button aria-expanded={expanded} on:click={() => (expanded = !expanded)}>
      {expanded ? '−' : '+'}
      {tr('Megafauna', 'Mégafaune')} · {list.length}
    </button>
    <button aria-label={tr('Close', 'Fermer')} on:click={close}>×</button>
  </header>
  {#if expanded}
    <label>
      <input type="checkbox" bind:checked={submerged} />
      {tr('Underwater study', 'Vue sous-marine')}
    </label>
    {#if submerged && current}
      <svg viewBox="0 0 240 86" role="img" aria-label={current[lang]}>
        <rect width="240" height="86" fill="#051c30" />
        <path d="M0 10Q30 18 60 10T120 10T180 10T240 10V0H0Z" fill="#489ead" />
        <path
          d="M10 10L45 12L4 86H0ZM75 10L88 10L46 86H30ZM200 12L218 11L173 86H131Z"
          fill="#7ad8df"
          opacity=".14"
        />
        <path
          transform="translate(68 18) scale(1.6)"
          d={symbol(current)}
          fill="#76d5ce"
          fill-rule="evenodd"
        />
      </svg>
      <small>
        {tr(
          'Illustrative silhouette · depth unknown',
          'Silhouette illustrative · profondeur inconnue',
        )}
      </small>
    {/if}
    <small>
      {tr(
        'Interpretive positions · actual sizes unknown',
        'Positions interprétées · tailles réelles inconnues',
      )}
    </small>
    <label>
      <input type="checkbox" bind:checked={uncertain} />
      {tr('Include uncertain forms', 'Inclure les formes incertaines')}
    </label>
    <select
      aria-label={tr('Motif', 'Motif')}
      value={current?.id}
      on:change={(e) => {
        const m = list.find((m) => m.id === e.currentTarget.value)
        if (m) focus(m)
      }}
    >
      {#each list as m (m.id)}<option value={m.id}>{m.id} · {m[lang]}</option>{/each}
    </select>
    {#if current}
      <div class="profile">
        <svg width="66" height="42" viewBox="0 0 64 40" aria-hidden="true">
          <path fill="currentColor" fill-rule="evenodd" d={symbol(current)} />
        </svg>
        <span>
          {current.id} · {current[lang]}<br />
          <small>
            {current.group === 'sea'
              ? tr('Lake', 'Lac')
              : current.group === 'land'
                ? tr('Shore and sky', 'Rives et ciel')
                : tr('Environment', 'Milieu')} · {tr('Descriptive name', 'Nom descriptif')}
          </small>
        </span>
      </div>
      {#if related}
        <button
          on:click={() => {
            if (related) {
              uncertain = true
              focus(related)
            }
          }}
        >
          {tr('Possible resemblance', 'Ressemblance possible')} · {related[lang]}
        </button>
      {/if}
      <button on:click={() => focus(current)}>{tr('Locate', 'Localiser')}</button>
      <small>{plates[current.plate][lang]} · {labels[lang][reading(current)]}</small>
    {/if}
    <select aria-label={tr('Scale', 'Échelle')} bind:value={mode}>
      <option value="index">{tr('Symbols', 'Symboles')}</option>
      <option value="plate">{tr('Drawing ratios', 'Proportions du dessin')}</option>
      <option value="study">{tr('Size study', 'Simulation de taille')}</option>
    </select>
    {#if mode === 'study'}<label>
        ×{factor}<input type="range" min=".25" max="4" step=".25" bind:value={factor} />
      </label>{/if}
    {#if mode !== 'index'}
      {#if current && range}
        {@const upper = range[1] * multiplier}
        <select aria-label={tr('Reference', 'Référence')} bind:value={reference}>
          <option value={1}>{tr('Human world', 'Monde humain')}</option>
          <option value={greedKm / humanKm.width}>Greed Island</option>
        </select>

        <small>
          {current.id} ≈ {((range[0] * multiplier) / reference).toFixed(2)}–{(
            upper / reference
          ).toFixed(2)} × {tr('reference width', 'la largeur de référence')}
        </small>
        <div class="bars">
          <span style:width={(100 * upper) / Math.max(upper, reference) + '%'}></span><span
            style:width={(100 * reference) / Math.max(upper, reference) + '%'}
          ></span>
        </div>
        <small>
          {tr(
            'Drawing estimate (upper bound) / atlas reference · symbols clamped for readability',
            'Estimation graphique (borne haute) / référence de l’atlas · symboles bornés pour la lisibilité',
          )}
        </small>
      {:else}<small>
          {tr('No width estimate · fixed symbol', 'Largeur non estimée · symbole fixe')}
        </small>{/if}
    {/if}
  {/if}
</aside>

<style>
  .profile {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #edc56e;
  }
  .bars span {
    display: block;
    height: 5px;
    margin: 3px 0;
    background: #edc56e;
  }
  .bars span + span {
    background: #87d4cb;
  }
  .submerged {
    background: linear-gradient(#0086a333, #001629b0);
  }
  .mark svg {
    display: block;
    width: 100%;
    height: auto;
    position: static;
  }
  .submerged .mark {
    background: #003e52;
    color: #8ef0ec;
  }

  @media (prefers-reduced-motion: no-preference) {
    .mark {
      transition:
        width 150ms ease,
        color 150ms ease;
    }
  }
  @media (max-width: 640px) {
    aside {
      top: auto;
      bottom: 72px;
      max-height: 34%;
      width: calc(100% - 96px);
    }
  }
  .field {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
  }
  .mark {
    position: absolute;
    transform: translate(-50%, -50%);
    pointer-events: auto;
    background: #102c38;
    border-radius: 50%;
    min-height: 28px;
    border: 1px solid #90e6da;
    padding: 0;
    color: white;
  }
  .selected,
  .mark:hover {
    color: #ffd78a;
    z-index: 1;
    border-color: currentColor;
  }
  aside {
    position: absolute;
    z-index: 4;
    left: 12px;
    top: 76px;
    max-height: calc(100% - 170px);
    overflow: auto;
    width: min(270px, calc(100% - 86px));
    padding: 10px;
    background: #09202df5;
    border: 1px solid #568184;
    border-radius: 14px;
    color: #ebfaf7;
    display: grid;
    gap: 7px;
    font: 14px/1.35 system-ui;
  }
  header {
    display: flex;
    justify-content: space-between;
  }
  aside button,
  select {
    background: #173745;
    color: inherit;
    border: 1px solid #456475;
    padding: 6px;
    border-radius: 7px;
    font: inherit;
    min-width: 0;
  }
  button,
  select {
    cursor: pointer;
  }
  small {
    color: #b7d8d6;
  }
</style>
