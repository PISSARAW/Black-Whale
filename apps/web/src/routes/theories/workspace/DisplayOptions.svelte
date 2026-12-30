<script lang="ts">
  import { locale } from '$lib/i18n'
  import { theoryLabel } from './labels'
  import { settings, update } from './preferences'
  import Icon from './Icon.svelte'
  const fr = $derived($locale === 'fr')
  const earth = $derived($settings.scene === 'earth')
  const themeLabel = $derived(
    $settings.night
      ? fr
        ? 'Mode jour'
        : $theoryLabel('Light mode')
      : fr
        ? 'Mode nuit'
        : $theoryLabel('Dark mode'),
  )
  const sceneLabel = $derived(earth ? 'La Traversée' : 'Hunter Earth')
</script>

<div class="bw-pill bw-options">
  <button
    title={sceneLabel}
    aria-label={sceneLabel}
    onclick={() => update(() => ({ scene: earth ? 'sea' : 'earth' }))}
    ><Icon name={earth ? 'ship' : 'globe'} /></button
  >
  <button
    title={themeLabel}
    aria-label={themeLabel}
    onclick={() => update((s) => ({ night: !s.night }))}
    ><Icon name={$settings.night ? 'sun' : 'moon'} /></button
  >
</div>
