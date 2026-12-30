<script lang="ts">
  import { passengerPhoto } from '$lib/photos'
  import { shortName, type Royal } from './model'
  let { person }: { person: Royal } = $props()
  const image = $derived(passengerPhoto(person.id))
</script>

<span
  class="head"
  class:camilla={person.id === 'prince-camilla'}
  class:woble={person.id === 'prince-woble'}
>
  {#if image}<img src={image} alt="" width="96" height="96" decoding="async" />{:else}{shortName(
      person,
    )[0]}{/if}
</span>

<style>
  .head {
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: 50%;
    flex: none;
    background: #0e222a;
  }
  img {
    width: 100%;
    height: 100%;
    min-height: 0;
    display: block;
    object-fit: cover;
    object-position: 50% 12%;
    transform: scale(1.18);
    transform-origin: 50% 34%;
  }
  .camilla img {
    transform: scale(1.48);
    transform-origin: 50% 44%;
  }
  .woble img {
    transform: scale(1.35);
    transform-origin: 50% 42%;
  }
</style>
