<script lang="ts">
  import { activeHatsu, deactivateHatsu, emperorTimeLifeHours } from '$lib/nen/hatsuState'
  import { localizeHatsu, manifestationFor } from '$lib/i18n/hatsu'
  import { useDirectory } from './directoryState.svelte'
  import type { Profile } from './directory'
  import Icon from './Icon.svelte'
  let { p }: { p: Profile['character'] } = $props()
  const s = useDirectory()
  const selected = $derived(p.abilities.find((a) => a.id === $activeHatsu?.id))
</script>

{#if selected && $activeHatsu}
  {@const h = localizeHatsu($activeHatsu, s.lang)}
  <div class="bw-activation">
    <div class="bw-split">
      <Icon name="burst" /><b>{selected.name} · {s.fr ? 'Hatsu actif' : 'Active Hatsu'}</b>
      <button
        type="button"
        class="bw-circle"
        aria-label={s.fr ? 'Désactiver' : 'Deactivate'}
        data-hatsu-pass
        onclick={deactivateHatsu}><Icon name="x" /></button
      >
    </div>
    <p class="copy">{h.rule}</p>
    <p class="hint">{manifestationFor(h, s.lang)}</p>
    <p class="hint">{s.fr ? 'Coût' : 'Cost'} · {h.cost}</p>
    {#if h.id === 'emperor-time'}<p class="hint">
        {$emperorTimeLifeHours}{s.fr ? ' h de vie consommées' : ' h of lifespan spent'}
      </p>{/if}
    <details class="bw-more">
      <summary
        ><Icon name="burst" /><span>{s.fr ? 'Effet sur le site' : 'Effect on the site'}</span><Icon
          name="down"
        /></summary
      >
      <p class="copy">{h.instruction}</p>
    </details>
  </div>
{/if}
