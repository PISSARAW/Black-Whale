<script lang="ts">
  import { design } from './library'
  let { slug }: { slug: string } = $props()
  const art = $derived(design(slug).art)
</script>

<span class={'illustration ' + art}>
  <svg viewBox="0 0 240 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"
    ><use href={'#bwf-' + art} /></svg
  >
</span>

<style>
  .illustration {
    display: block;
    width: 100%;
    height: 100%;
    background: var(--paper);
    color: var(--paint);
    overflow: hidden;
  }
  .illustration svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  .snake {
    --paper: #dfebff;
    --paint: #203963;
    --sun: #accafa;
    --gleam: #d36a56;
  }
  .crown {
    --paper: #fff1d2;
    --paint: #764522;
    --sun: #f6d596;
    --gleam: #efaa43;
  }
  .cards {
    --paper: #fbe2e8;
    --paint: #682d50;
    --sun: #f6b6c7;
    --gleam: #ce4562;
  }
  .mountain {
    --paper: #dcefe6;
    --paint: #194f4c;
    --sun: #a2d0ba;
    --gleam: #edb879;
  }
  .spider {
    --paper: #ece4fc;
    --paint: #402e63;
    --sun: #cdb9f1;
    --gleam: #e4877f;
  }
  .urn {
    --paper: #d8f0f3;
    --paint: #164758;
    --sun: #a0d4de;
    --gleam: #e9b470;
  }
</style>
