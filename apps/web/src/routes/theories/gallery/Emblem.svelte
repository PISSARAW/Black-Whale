<script lang="ts">
  import { colors, initial } from './catalog'
  let { slug, author, large = false }: { slug: string; author: string; large?: boolean } = $props()
  const palette = $derived(colors(slug))
</script>

<span
  class="seal"
  class:large
  aria-hidden="true"
  style:--sea={palette[0]}
  style:--mist={palette[1]}
  style:--light={palette[2]}>{initial(author)}</span
>

<style>
  .seal {
    width: 45px;
    height: 45px;
    display: grid;
    place-items: center;
    position: relative;
    flex: none;
    border-radius: 50%;
    background: radial-gradient(ellipse at 30% 5%, var(--mist), var(--sea) 85%);
    color: var(--light);
    font: 24px/1 var(--font-display);
  }
  .seal:after,
  .seal:before {
    content: '';
    position: absolute;
    inset: 3px;
    border-radius: 50%;
    border: 1px solid currentColor;
    opacity: 0.5;
  }
  .seal:before {
    display: none;
    inset: 7px;
    border-style: dotted;
  }
  .large {
    width: 72px;
    height: 72px;
    font-size: 39px;
    box-shadow: 0 6px 15px #17244324;
  }
  .large:before {
    display: block;
  }
</style>
