<script lang="ts">
  import type { Editor } from './editor.svelte'
  import type { Frame, View } from './camera'
  import { clamp } from './camera'
  import { passengerPhoto } from '$lib/photos'
  import { statuses } from './narrative'
  import { layerName } from './atlas'
  let {
    editor,
    fr,
    frame,
    view,
    size,
  }: { editor: Editor; fr: boolean; frame: Frame; view: View; size: number } = $props()
  let pin = $derived(editor.pin)
  const x = $derived(frame.width / 2 + view.x + (size * (pin.x - 500)) / 1000)
  const y = $derived(frame.height / 2 + view.y + (size * (pin.y - 300)) / 1000)
  const person = $derived(editor.catalogue.characters.find((c) => c.id === pin.character))
  const photo = $derived(pin.photo || (person && passengerPhoto(person.id)))
  const name = $derived(
    pin.label || person?.name || (fr ? 'Repère ' : 'Pin ') + (editor.selected + 1),
  )
  const caption = $derived(
    pin.status ? statuses(fr)[pin.status] : layerName(editor.layer, editor.active, fr),
  )
  const width = $derived(Math.min(236, frame.width - 18))
</script>

{#if x >= 0 && x <= frame.width && y >= 0 && y <= frame.height && frame.height >= 132}
  <aside
    class="callout"
    class:under={y < 106}
    style:left={clamp(x - width / 2, 9, frame.width - width - 9) + 'px'}
    style:top={y + 'px'}
    style:width={width + 'px'}
  >
    {#if photo}<img src={photo} alt="" />{/if}
    <div>
      <strong>{name}</strong><small>{caption} · Ch. {editor.dateOf(pin)}</small>
      {#if pin.note}<p>{pin.note}</p>{/if}
    </div>
  </aside>
{/if}

<style>
  .callout {
    position: absolute;
    z-index: 5;
    pointer-events: none;
    display: flex;
    align-items: center;
    gap: 10px;
    transform: translateY(calc(-100% - 24px));
    padding: 10px 12px;
    border-radius: 9px;
    background: #fcfbf5;
    color: #162832;
    box-shadow: 0 4px 18px #01101c66;
    font-size: 0.86rem;
  }
  .under {
    transform: translateY(24px);
  }
  div {
    flex: 1;
    min-width: 0;
  }
  img {
    width: 46px;
    height: 46px;
    object-fit: cover;
    border-radius: 6px;
  }
  strong,
  small,
  p {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  small {
    color: #486478;
    font-size: 0.73rem;
  }
  p {
    color: #213b47;
    font-size: 0.78rem;
  }
</style>
