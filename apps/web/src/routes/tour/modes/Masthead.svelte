<script lang="ts">
  import type { Snippet } from 'svelte'
  import Compass from './Compass.svelte'
  let {
    art,
    title,
    children,
  }: {
    art: 'library' | 'online' | 'club' | 'achievements'
    title?: string
    children: Snippet
  } = $props()
</script>

<header class="masthead" data-art={art}>
  <img src={'/games/art/' + art + '.svg'} alt="" fetchpriority="high" />
  <div class="copy">
    {#if title}
      <div class="crest"><Compass /></div>
      <h2>{title}</h2>
    {/if}
    {@render children()}
  </div>
</header>

<style>
  .masthead {
    position: relative;
    isolation: isolate;
    display: flex;
    align-items: center;
    padding: clamp(5.6rem, 6.6vw, 7.8rem) var(--gutter) clamp(2.5rem, 3.8vw, 4.7rem);
    min-height: clamp(355px, 29vw, 515px);
    overflow: hidden;
    background: var(--launch);
    color: #fff9e9;
  }
  img,
  .masthead::after {
    position: absolute;
    inset: 0;
    height: 100%;
  }
  img {
    width: 75%;
    margin-left: auto;
    object-fit: cover;
    object-position: 60% 51%;
    z-index: -2;
  }
  .masthead::after {
    content: '';
    z-index: -1;
    background:
      linear-gradient(0deg, var(--launch), #090f1455 13%, transparent 32%),
      linear-gradient(90deg, var(--launch) 25%, #090f14ed 31%, #090f14ad 41%, transparent 60%),
      linear-gradient(180deg, #071018ec, #07101855 16%, transparent 30%);
  }
  .copy {
    width: 50%;
    max-width: 52rem;
  }
  .crest {
    width: clamp(8.7rem, 12.5vw, 13.4rem);
    color: var(--accent);
    margin-bottom: 0.75rem;
  }
  .masthead .copy h2 {
    color: #fff9eb;
    font:
      normal clamp(3rem, 5.35vw, 6.3rem)/1 Georgia,
      'Times New Roman',
      serif;
    letter-spacing: -0.055em;
    text-wrap: balance;
    overflow-wrap: anywhere;
  }
  .copy :global(p) {
    max-width: 42ch;
    margin-top: 1rem;
    color: #e0e5e9;
    font-size: clamp(0.97rem, 1.15vw, 1.16rem);
    line-height: 1.55;
    text-wrap: pretty;
  }
  .copy :global(.action.primary) {
    margin-top: 1.4rem;
    min-height: 47px;
    font-size: 1rem;
    background: var(--accent);
    color: #241908;
    border-radius: 5px;
  }
  .copy :global(.action.primary:hover) {
    background: #ffe5a7;
  }
  @media (max-width: 980px) {
    .masthead img {
      width: 72%;
    }
    .masthead::after {
      background:
        linear-gradient(0deg, var(--launch), transparent 30%),
        linear-gradient(90deg, var(--launch) 28%, #090f14b8 45%, transparent 62%),
        linear-gradient(#071018f2, transparent 30%);
    }
    .copy {
      width: 53%;
    }
    .copy :global(p) {
      max-width: 34ch;
    }
  }
  @media (max-width: 760px) {
    .masthead {
      min-height: 0;
      align-items: end;
      padding-block: clamp(12.5rem, 50vw, 18rem) 1.65rem;
    }
    .masthead img {
      width: 100%;
      height: clamp(17rem, 71vw, 24rem);
      object-position: 73% 50%;
      mask-image: linear-gradient(#000 56%, transparent 100%);
    }
    .masthead::after {
      background:
        linear-gradient(180deg, #071018f2 0, #07101866 13%, transparent 28%),
        linear-gradient(0deg, var(--launch) 3%, transparent 56%),
        linear-gradient(90deg, #090f1455, transparent 68%);
    }
    .copy {
      width: 100%;
    }
    .masthead .copy h2 {
      font-size: clamp(2.1rem, 10vw, 3.75rem);
    }
    .crest {
      display: none;
    }
    .copy :global(p) {
      max-width: 42ch;
      margin-top: 0.62rem;
      font-size: 0.925rem;
      line-height: 1.46;
    }
    .copy :global(.action.primary) {
      margin-top: 1rem;
      min-height: 44px;
      font-size: 0.925rem;
    }
  }
</style>
