<script lang="ts">
  import type { Snippet } from 'svelte'
  import { link, locale } from '$lib/i18n'
  import { cinemaCopy } from './copy'
  import Icon from './Icon.svelte'
  import './theatre.css'

  let { children }: { children: Snippet } = $props()
</script>

<div class="cinema-index ticket">
  <div class="cinema-feature playing" id="watch">
    <div class="auditorium">
      <a class="return" href={$link('/cinema#catalogue')}>
        <Icon name="back" size={18} />{cinemaCopy[$locale].back}
      </a>
      <div class="projection-screen">{@render children()}</div>
    </div>
  </div>
</div>

<style>
  .cinema-index.ticket {
    padding: 0;
  }
  .return {
    position: absolute;
    inset: 0 auto auto var(--side);
    height: var(--top);
    display: flex;
    align-items: center;
    gap: 0.55rem;
    color: var(--cinema-paper);
    font-size: 0.915rem;
    padding-inline: 0.5rem;
  }
  .return:hover {
    color: var(--cinema-gold);
  }
  .ticket .cinema-feature .auditorium {
    --floor: clamp(2rem, 4.7cqw, 5rem);
  }
</style>
