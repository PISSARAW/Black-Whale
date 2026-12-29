<script lang="ts">
  import { base } from '$app/paths'
  import { link, locale } from '$lib/i18n'
  import VoyageIcon from './VoyageIcon.svelte'

  const fr = $derived($locale === 'fr')
</script>

<a class="atlas" href={$link('/earth')} data-sveltekit-preload-data="off">
  <!-- A label-free export of Hunter Earth's globe keeps the map renderer off the home page. -->
  <img
    src="{base}/earth/globe-preview.webp"
    alt=""
    width="1080"
    height="1080"
    loading="lazy"
    decoding="async"
  />
  <div>
    <h3>Hunter Earth</h3>
    <p>
      {fr
        ? 'Suivez le trajet du Black Whale sur le globe en 3D, chapitre par chapitre.'
        : 'Follow the Black Whale’s voyage on the 3D globe, chapter by chapter.'}
    </p>
    <span>{fr ? 'Ouvrir la carte' : 'Open map'} <VoyageIcon name="arrow" size={18} /></span>
  </div>
</a>

<style>
  .atlas {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    display: flex;
    align-items: center;
    min-height: clamp(15rem, 21vw, 18.5rem);
    padding: clamp(1.5rem, 2.8vw, 2.75rem);
    border-radius: 0.6rem;
    color: #f8fafd;
    background: #020509 url('../../earth/stars.svg');
    text-decoration: none;
  }
  img {
    position: absolute;
    z-index: -1;
    width: 61%;
    height: auto;
    top: 50%;
    right: -7%;
    transform: translateY(-42%);
  }
  div {
    width: 45%;
  }
  h3 {
    margin: 0;
    font: 600 clamp(1.65rem, 2.6vw, 2.6rem)/1.12 system-ui;
    letter-spacing: -0.035em;
  }
  p {
    margin: 0.7rem 0 1.4rem;
    color: #c4cfda;
    line-height: 1.5;
    font-size: clamp(0.9rem, 1.15vw, 1.05rem);
    text-wrap: pretty;
  }
  span {
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
    min-height: 44px;
    padding: 0.65rem 1.05rem;
    border-radius: 2rem;
    font: 500 0.9rem/1.35 system-ui;
    background: #dce9ff;
    color: #094ca6;
  }
  .atlas:is(:hover, :focus-visible) span {
    background: #f8fafd;
  }
  @media (max-width: 1000px) {
    div {
      width: 55%;
    }
    img {
      width: 67%;
      right: -20%;
    }
  }
  @media (max-width: 760px) {
    .atlas {
      min-height: 14rem;
    }
    img {
      width: 57%;
      right: -9%;
    }
    div {
      width: 48%;
    }
  }
  @media (max-width: 520px) {
    .atlas {
      padding: 1.25rem 1rem;
      min-height: 13rem;
    }
    div {
      width: 60%;
    }
    img {
      width: 79%;
      right: -36%;
      transform: translateY(-50%);
    }
    h3 {
      font-size: clamp(1.35rem, 6vw, 1.8rem);
    }
    p {
      font-size: 0.85rem;
      margin: 0.55rem 0 1rem;
    }
    span {
      font-size: 0.85rem;
      gap: 0.5rem;
      padding-inline: 0.9rem;
    }
  }
</style>
