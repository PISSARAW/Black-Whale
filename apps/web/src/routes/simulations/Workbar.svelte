<script lang="ts">
  import { locale, t, link } from '$lib/i18n'
  import Mark from '../nen-academy/Mark.svelte'
  import type { Lab } from './model'
  let {
    data,
    title,
    mode,
    immersive,
    changeMode,
    open,
    toggleFull,
  }: {
    data: Lab
    title: string | undefined
    mode: string
    immersive: boolean
    changeMode: (mode: string) => void
    open: () => void
    toggleFull: () => void
  } = $props()
  let fr = $derived($locale === 'fr')
  let record = $derived(data.history)
  let policy = $derived(data.branch.branch.rulePolicy)
  let fork = $derived(data.events.find((e) => e.id === record.fork))
</script>

<header class="workbar">
  <a
    class="homelink"
    href={$link('/simulations')}
    aria-label={fr ? 'Retour au Labo' : 'Back to Lab'}
    ><Mark name="back" size={18} /><span>{fr ? 'Labo' : 'Lab'}</span></a
  >
  <div class="branchname">
    <h1>
      {title || (fr ? 'Chapitre ' : 'Chapter ') + fork?.chapter.number + ' · ' + fork?.sequence}
    </h1>
    <small
      >{record.shared
        ? fr
          ? 'Lecture seule'
          : 'Read only'
        : policy === 'SANDBOX'
          ? $t.simulations.policies.sandbox
          : policy === 'STRICT_CANON'
            ? $t.simulations.policies.strictCanon
            : $t.simulations.policies.ruleCompatible}</small
    >
  </div>
  <select
    aria-label={fr ? 'Mode du Labo' : 'Lab mode'}
    class="mode"
    value={mode}
    onchange={(e) => changeMode(e.currentTarget.value)}
  >
    {#if !record.shared}
      <option value="edit" selected={mode === 'edit'}>{fr ? 'Éditeur' : 'Editor'}</option>
      <option value="simulate" selected={mode === 'simulate'}>Simulation</option>
    {/if}
    <option value="compare" selected={mode === 'compare'}>{fr ? 'Comparaison' : 'Compare'}</option>
    <option value="replay" selected={mode === 'replay'}>Replay</option>
    <option value="observe">{fr ? 'Observateur' : 'Observer'}</option>
  </select>
  <button onclick={open} class="tool" aria-label={fr ? 'Enregistrer et partager' : 'Save and share'}
    ><Mark name="files" /><span>{fr ? 'Partager' : 'Share'}</span></button
  >
  <button
    class="tool"
    aria-pressed={immersive}
    aria-label={fr ? 'Plein écran' : 'Full screen'}
    onclick={toggleFull}><Mark name="enlarge" size={18} /></button
  >
</header>
