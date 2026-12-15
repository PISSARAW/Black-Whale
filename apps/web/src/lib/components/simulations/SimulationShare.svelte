<script lang="ts">
  import { resultQuery } from '$lib/seo/appCard'
  import { link, locale } from '$lib/i18n'
  import ResultShare from '../ResultShare.svelte'

  type Branch = {
    branch: { forkCursor: { chapterNumber: number } }
    snapshot: { entities: unknown[]; effects: { state: string }[] }
  }
  let { branch }: { branch: Branch } = $props()
  const fr = $derived($locale === 'fr')
  const fork = $derived(branch.branch.forkCursor.chapterNumber)
  const entities = $derived(branch.snapshot.entities.length)
  const active = $derived(
    branch.snapshot.effects.filter((effect) => effect.state === 'ACTIVE').length,
  )
</script>

{#key branch}
  <ResultShare
    path={$link('/simulations') + resultQuery([fork, entities, active])}
    summary={'Simulation · Ch. ' +
      fork +
      ' · ' +
      (fr ? 'Entités ' : 'Entities ') +
      entities +
      (fr ? ' · Effets actifs ' : ' · Active effects ') +
      active}
    hint={fr
      ? 'Le lien ouvre le laboratoire sans inclure votre branche.'
      : 'The link opens the lab without including your branch.'}
  />
{/key}
