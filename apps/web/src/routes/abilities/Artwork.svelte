<script lang="ts">
  import { base } from '$app/paths'
  import { link, locale } from '$lib/i18n'
  import { passengerPhoto, isApproximatePortrait } from '$lib/photos'
  import HatsuIcon from '$lib/nen/HatsuIcon.svelte'
  import Icon from '../theories/workspace/Icon.svelte'
  import type { Power } from './catalogue'
  let {
    power,
    portrait = false,
    heading,
  }: { power: Power; portrait?: boolean; heading?: string } = $props()
  const face = $derived(
    power.ownerId === 'hisoka'
      ? base + '/nen-academy/clash/hisoka-thumb.webp'
      : power.ownerId && !isApproximatePortrait(power.ownerId)
        ? passengerPhoto(power.ownerId)
        : undefined,
  )
</script>

{#snippet avatar()}
  {#if face}<img src={face} alt="" class:hisoka={power.ownerId === 'hisoka'} />
  {:else if power.profile}<HatsuIcon kind={power.profile.kind} size={portrait ? 25 : 60} />
  {:else}<Icon name="book" size={portrait ? 18 : 32} />{/if}
{/snippet}
{#if portrait}
  <span class="power-face" data-portrait={power.ownerId}>{@render avatar()}</span>
{:else}
  <div
    class="power-art"
    data-scene={power.effect}
    class:fight={!!power.scene?.fighter}
    class:still={!!power.scene?.still}
  >
    {#if power.scene?.fighter}
      <img alt="" class="arena" src={base + '/nen-academy/clash/arena.webp'} />
      <img
        alt=""
        class="fighter"
        src={base + '/nen-academy/clash/' + power.scene.fighter + '.webp'}
      />
    {:else if power.scene?.still}
      <div
        class="still-image"
        style:background-image={'url(' + base + '/cinema-media/' + power.scene.still + '.jpg)'}
      ></div>
    {:else}
      <span class="archive-portrait">{@render avatar()}</span>
    {/if}
    <div class="art-caption">
      {#if heading}<h1>{heading}</h1>{:else}<h2>
          <a
            href={$link('/abilities/' + power.id)}
            title={$locale === 'fr' ? 'Ouvrir le dossier' : 'Open dossier'}>{power.name}</a
          >
        </h2>{/if}
      {#if power.owner}<div>
          <span class="owner">{power.owner}</span><span class="category">{power.category}</span>
        </div>{/if}
    </div>
  </div>
{/if}
