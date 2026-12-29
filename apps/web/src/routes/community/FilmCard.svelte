<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { Film } from './types'
  import Icon from './Icon.svelte'
  let { film, feature = false }: { film: Film; feature?: boolean } = $props()
  const fr = $derived($locale === 'fr')
  const duration = $derived(
    Math.floor(film.seconds / 60) + ':' + String(film.seconds % 60).padStart(2, '0'),
  )
</script>

<a class:feature href={$link(film.url + '#watch')}>
  <div>
    <img loading={feature ? 'eager' : 'lazy'} src={film.image} alt="" width="480" height="270" />
    <i><Icon name="play" fill size={feature ? 18 : 13} /></i>
    {#if film.seconds}<small>{duration}</small>{/if}
  </div>
  <section>
    <span
      >{film.status === 'trailer'
        ? fr
          ? 'Bande-annonce'
          : 'Trailer'
        : film.genre}{#if film.chapter && !film.genre.includes(String(film.chapter))}
        · Ch. {film.chapter}{/if}</span
    >
    <h3>{film.title}</h3>
  </section>
</a>

<style>
  a {
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 14px 0;
    border-bottom: 1px solid var(--hair);
  }
  div {
    position: relative;
    flex: 0 0 37%;
    border-radius: 8px;
    overflow: hidden;
    background: #1a2934;
  }
  img {
    width: 100%;
    aspect-ratio: 16/9;
    object-fit: cover;
    transition: transform 0.35s;
  }
  a:hover img {
    transform: scale(1.05);
  }
  i,
  small {
    position: absolute;
    display: grid;
    place-items: center;
    bottom: 7px;
    right: 7px;
    background: #07121cda;
    color: white;
    font-size: 11px;
    padding: 2px 5px;
    border-radius: 5px;
  }
  i {
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 29px;
    height: 29px;
    border-radius: 50%;
    border: 1px solid #ffffff99;
  }
  span {
    display: block;
    font-size: 11px;
    color: var(--muted);
    margin-bottom: 5px;
  }
  h3 {
    font-size: 14px;
    line-height: 1.35;
    font-weight: 620;
  }
  .feature {
    display: block;
    position: relative;
    padding: 0;
    overflow: hidden;
    border-radius: 14px;
    border: 0;
    color: white;
    margin: 1px 0 4px;
    box-shadow: 0 5px 16px #0e1e2b14;
  }
  .feature img {
    aspect-ratio: 1.78;
  }
  .feature div {
    border-radius: 0;
  }
  .feature section {
    position: absolute;
    inset: auto 0 0;
    padding: 50px 18px 15px;
    background: linear-gradient(transparent, #05131ced);
  }
  .feature span {
    color: #f7d99d;
    letter-spacing: 1.4px;
    font-size: 10px;
    font-weight: 650;
    text-transform: uppercase;
  }
  .feature h3 {
    font:
      500 22px/1.13 Georgia,
      serif;
    text-wrap: balance;
  }
  .feature small {
    top: 13px;
    right: 13px;
    bottom: auto;
  }
  .feature i {
    width: 40px;
    height: 40px;
    top: 39%;
    background: #0007;
    backdrop-filter: blur(7px);
  }
</style>
