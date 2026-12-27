<script lang="ts">
  import { getContext } from 'svelte'
  import type { evidence } from './evidence.server'
  export let id: string
  export let label: string
  export let chapter: number | null | undefined = undefined
  export let route = false
  const { fr, refs } = getContext<{ fr: boolean; refs: ReturnType<typeof evidence> }>(
    'earth-evidence',
  )
  const tr = (en: string, french: string) => (fr ? french : en)
  const kinds: Record<string, string> = {
    map: tr('Map showing the region', 'Carte de la région'),
    plan: tr('Layout shown in a plan', 'Disposition sur un plan'),
    view: tr('View of the site', 'Vue du lieu'),
    scene: tr('Scene associated with the site', 'Scène associée au lieu'),
    context: tr(
      'Context only, exact site unconfirmed',
      'Contexte uniquement, emplacement non confirmé',
    ),
  }
  $: frames = refs[id] ?? []
</script>

<details>
  <summary
    >{route
      ? tr('Approximate route', 'Tracé approximatif')
      : tr(
          'Approximate position · Simulated buildings',
          'Position approximative · Bâtiments simulés',
        )} · Sources</summary
  >
  <p>
    <strong>Manga</strong> · {label} — {frames.length
      ? tr('Indexed material', 'Éléments répertoriés')
      : tr(
          'No dated panel identified for this marker.',
          'Aucune planche datée disponible pour ce repère dans cette sélection.',
        )}
    {#each frames as frame (frame)}
      <span
        >{kinds[frame.kind]} · Ch. {frame.chapter}
        {#if frame.source}<a
            href={'https://hunterxhunter.fandom.com/wiki/' + frame.source}
            target="_blank"
            rel="noopener noreferrer">{tr('Image source', 'Source de l’image')} ↗</a
          >{/if}</span
      >{/each}
  </p>
  <p>
    <strong>{tr('Verification', 'Vérification')}</strong> · {tr(
      'No page checked against a specific edition.',
      'Aucune page contrôlée dans une édition identifiée.',
    )}
    {#if chapter}{tr('Reading checkpoint', 'Repère de lecture')} · Ch. {chapter}{/if}
  </p>
  <p>
    <strong>Simulation</strong> · {route
      ? tr(
          'Path, distances and pace between stops.',
          'Tracé, distances et rythme entre les étapes.',
        )
      : tr(
          'Coordinates, outlines, streets, building shapes and interiors.',
          'Coordonnées, contours, rues, forme des bâtiments et intérieurs.',
        )}
  </p>
</details>

<style>
  details {
    font: 13px/1.5 system-ui;
    margin: 10px 0;
    overflow-wrap: anywhere;
  }
  summary {
    cursor: pointer;
    color: #edcf91;
    padding: 6px 0;
  }
  span {
    display: block;
  }
  strong {
    color: #e2edef;
  }
</style>
