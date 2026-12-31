<script lang="ts">
  import { dialogTrigger } from '$lib/components/navigationDialog'
  import { locale } from '$lib/i18n'
  import type { Scene } from './navigation'
  import { clockLabel, clockNote, precision } from './clock'
  let {
    scene,
    open,
    full = false,
  }: { scene: Scene; open: (scene: Scene) => void; full?: boolean } = $props()
  let event = $derived(scene.event)
  let kind = $derived(precision(event))
  let label = $derived(clockLabel(event, $locale, full ? 'full' : 'short'))
  let title = $derived(
    ($locale === 'fr' ? 'Source et datation' : 'Source and timing') + ' · ' + label,
  )
</script>

<button
  class="event-time"
  class:approximate={kind === 'span' || kind === 'day' || kind === 'unknown'}
  class:sourced={event.occurredAtSource === 'community'}
  aria-haspopup="dialog"
  aria-label={title}
  title={title + ' · ' + clockNote(event, $locale)}
  onclick={dialogTrigger(() => open(scene))}>{label}</button
>

<style>
  button.event-time {
    display: inline-flex;
    width: fit-content;
    align-items: center;
    position: relative;
    border: 0;
    background: none;
    padding: 0;
    color: var(--accent-gold-bright);
    text-align: left;
    font: inherit;
    line-height: 1.55;
    cursor: pointer;
    text-decoration: underline dotted #b3c5ca70;
    text-underline-offset: 0.26em;
  }
  button.event-time::after {
    content: '';
    position: absolute;
    inset: -5px -2px;
  }
  button.event-time:hover,
  button.event-time:focus-visible {
    color: var(--text-primary);
    text-decoration-style: solid;
  }
</style>
