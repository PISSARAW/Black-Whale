<script lang="ts">
  import { link, locale, t } from '$lib/i18n'
  import { readingCopy } from './copy'

  let { cap }: { cap: number | undefined } = $props()
</script>

<div class="reading-notice">
  {#if cap !== undefined}
    <p class="spoiler-notice">{$t.factions.spoilerNotice(cap)}</p>
  {/if}
  {#if cap === undefined || cap >= 407}
    <a href={$link(`/recap?chapter=${cap ?? 407}#relations`)}
      >{readingCopy[$locale].relationPilot}</a
    >
  {/if}
</div>

<style>
  .reading-notice {
    max-width: var(--container-wide);
    margin: 0 auto 1rem;
  }

  a {
    display: inline-block;
    padding: 0.6rem 0;
    color: var(--accent-gold-bright);
  }

  .spoiler-notice {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    max-width: var(--container-wide);
    margin: 0 auto 1rem;
    padding: 0.7rem 1rem;
    border: 1px solid rgba(230, 182, 97, 0.25);
    color: var(--state-suspected);
    background: rgba(230, 182, 97, 0.06);
    font: 0.58rem/1.4 var(--font-mono);
    letter-spacing: 0.04em;
  }
</style>
