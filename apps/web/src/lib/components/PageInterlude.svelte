<script lang="ts">
  import { page } from '$app/stores'
  import VoyageIcon from './home/VoyageIcon.svelte'
  import { messagesFor, type Locale } from '$lib/i18n'
  import { markShown, nextIssue } from './interludes/loading'

  export let language: Locale
  export let onPlayback: (() => void) | undefined = undefined

  const portraits = [
    ['kurapika', 'Kurapika', 'クラピカ', '#ffbd39'],
    ['hisoka', 'Hisoka', 'ヒソカ', '#ff88a5'],
    ['illumi', 'Illumi', 'イルミ', '#89d8ba'],
    ['bonolenov-ndongo', 'Bonolenov', 'ボノレノフ', '#c4aeff'],
    ['prince-woble', 'Woble', 'ワブル', '#61c5e9'],
    ['melody', 'Melody', 'センリツ', '#9cdeb1'],
    ['prince-kacho', 'Kacho', 'カチョウ', '#bd9be0'],
    ['without-you', 'Without You', 'キミガイナイ', '#ffadbd'],
    ['feitan-portor', 'Feitan', 'フェイタン', '#ff744d'],
    ['shizuku-murasaki', 'Shizuku', 'シズク', '#77cedd'],
    ['phinks-magcub', 'Phinks', 'フィンクス', '#c5dc56'],
    ['prince-camilla', 'Camilla', 'カミーラ', '#f0a3c6'],
    ['bill', 'Bill', 'ビル', '#93d88a'],
    ['rising-sun', 'Feitan', 'フェイタン', '#ffb43c'],
    ['prince-tserriednich', 'Tserriednich', 'ツェリードニヒ', '#8ab7fa'],
    ['machi-komacine', 'Machi', 'マチ', '#ff97cf'],
    ['leorio-paradinight', 'Leorio', 'レオリオ', '#57cde4'],
    ['kalluto-zoldyck', 'Kalluto', 'カルト', '#ff91a9'],
    ['franklin-bordeau', 'Franklin', 'フランクリン', '#ffb04e'],
    ['hanzo', 'Hanzo', 'ハンゾー', '#94c6ff'],
    ['mizaistom-nana', 'Mizaistom', 'ミザイストム', '#ffdb51'],
    ['biscuit-krueger', 'Biscuit', 'ビスケ', '#ffa4bf'],
    ['prince-halkenburg', 'Halkenburg', 'ハルケンブルグ', '#69deff'],
    ['prince-fugetsu', 'Fugetsu', 'フウゲツ', '#ff9cb8'],
    ['hinrigh-biganduffno', 'Hinrigh', 'ヒンリギ', '#95e0c3'],
    ['basho', 'Bashô', 'バショウ', '#ff974f'],
    ['gel', 'Gel', 'ゲル', '#cea6ff'],
    ['zakuro-custard', 'Zakuro', 'ザクロ', '#ff6d82'],
    ['prince-zhanglei', 'Zhang Lei', 'チョウライ', '#ffda65'],
    ['prince-benjamin', 'Benjamin', 'ベンジャミン', '#ffc35e'],
    ['morena-prudo', 'Morena', 'モレナ', '#f291bd'],
    ['saiyu', 'Saiyu', 'サイユウ', '#ffd174'],
    ['theta', 'Theta', 'テータ', '#7cdbff'],
    ['rihan', 'Rihan', 'リハン', '#b6df86'],
    ['luini', 'Luini', 'ルイーニー', '#a990ff'],
    ['padaille', 'Padaille', 'パドイユ', '#ff995a'],
    ['prince-tyson', 'Tyson', 'タイソン', '#ff98cb'],
    ['cluck', 'Cluck', 'クルック', '#92e7c1'],
    ['musse', 'Musse', 'ムッセ', '#90c8fb'],
    ['sayird', 'Sayird', 'サイールド', '#6ae0fc'],
    ['longhi', 'Longhi', 'ロンギ', '#ffda85'],
    ['prince-momoze', 'Momoze', 'モモゼ', '#ffafc4'],
    ['prince-luzurus', 'Luzurus', 'ルズールス', '#ffad64'],
    ['prince-salesale', 'Salé-Salé', 'サレサレ', '#c9a6ff'],
    ['lynch-fullbokko', 'Lynch', 'リンチ', '#ff8598'],
    ['furykov', 'Furykov', 'フリコフ', '#87dcff'],
    ['prince-tubeppa', 'Tubeppa', 'ツベッパ', '#87e6b1'],
    ['yokotani', 'Yokotani', 'ヨコタニ', '#ffbd64'],
    ['terebellum', 'Terebellum', 'テレベルム', '#fc8967'],
    ['voconte', 'Voconte', 'ボコンテ', '#85decd'],
    ['kurton', 'Kurton', 'カートン', '#ffdc67'],
    ['prince-marayam', 'Marayam', 'マラヤーム', '#a5aaff'],
    ['nobunaga-hazama', 'Nobunaga', 'ノブナガ', '#ffb354'],
    ['queen-oito', 'Oito', 'オイト', '#89d7fa'],
    ['dogman', 'Dogman', 'ドッグマン', '#ff935a'],
    ['shikaku', 'Shikaku', 'シカク', '#b19aff'],
    ['vincent', 'Vincent', 'ビンセント', '#61dbea'],
    ['tokarine', 'Tokarine', 'トカリーヌ', '#f6cf61'],
    ['nasubi-hui-guo-rou', 'Nasubi', 'ナスビー', '#dc9fd9'],
    ['babimyna', 'Babimyna', 'バビマイナ', '#81e4b7'],
    ['borksen', 'Borksen', 'ボークセン', '#ff9cbd'],
    ['izunavi', 'Izunavi', 'イズナビ', '#ffcf60'],
    ['balsamilco-might', 'Balsamilco', 'バルサミルコ', '#74daff'],
    ['sarahell', 'Sarahell', 'サラヘル', '#cd92f2'],
    ['coventoba', 'Coventoba', 'コベントバ', '#ffbe5b'],
    ['belerainte', 'Belerainte', 'ベレレインテ', '#83d0ef'],
    ['salkov', 'Salkov', 'サルコフ', '#a6b0ff'],
    ['cheadle-yorkshire', 'Cheadle', 'チードル', '#76e1ba'],
    ['kanzai', 'Kanzai', 'カンザイ', '#ffac42'],
    ['kaiser', 'Kaiser', 'カイザル', '#fc98aa'],
    ['danjin', 'Danjin', 'ダンジン', '#7bdced'],
    ['myuhan', 'Myuhan', 'ミュハン', '#b798f5'],
    ['keni-wang', 'Ken’i Wang', 'オウ＝ケンイ', '#88e0bf'],
    ['hanal', 'Hanal', 'ハナル', '#ff917e'],
    ['botobai-gigante', 'Botobai', 'ボトバイ', '#ffd066'],
    ['keeney', 'Keeney', 'キーニ', '#72caff'],
    ['unma-hui-guo-rou', 'Unma', 'ウンマ', '#ffba68'],
    ['duazul-hui-guo-rou', 'Duazul', 'ドゥアズル', '#ee9cca'],
    ['tang-zhao-li-hui-guo-rou', 'Tang Zhao Li', 'トウチョウレイ', '#ffcf54'],
    ['katrono-hui-guo-rou', 'Katrono', 'カットローノ', '#ff94b6'],
    ['swinko-swinko-hui-guo-rou', 'Swinko-Swinko', 'スィンコスィンコ', '#cbaaff'],
    ['seiko-hui-guo-rou', 'Seiko', 'セイコ', '#8bdad9'],
    ['sevanti-hui-guo-rou', 'Sevanti', 'セヴァンチ', '#93bdfa'],
    ['shimanu', 'Shimanu', 'シマヌ', '#a0dfad'],
    ['misha-hao', 'Misha Hao', 'ミーシャ', '#b798f2'],
    ['ginta', 'Ginta', 'ギンタ', '#a5dca0'],
    ['saccho-kobayakawa', 'Saccho', 'サッチョウ', '#ffd265'],
    ['sanbica-norton', 'Sanbica', 'サンビカ', '#70ddda'],
    ['onior-longbao', 'Onior', 'オニオール', '#f5bc57'],
    ['brocco-li', 'Brocco Li', 'ブロッコ', '#fd9368'],
    ['otocin', 'Otocin', 'オトシン', '#85cbff'],
    ['tsudonke', 'Tsudonke', 'ツドンケ', '#ff9cbd'],
    ['loberry', 'Loberry', 'ロベリー', '#ed9cc2'],
    ['barrigen', 'Barrigen', 'バリゲン', '#ad94f5'],
    ['shedule', 'Shedule', 'シェジュール', '#7fceff'],
    ['tenftory', 'Tenftory', 'テンフトリー', '#ffd260'],
    ['maor', 'Maor', 'マオール', '#83ddb1'],
    ['vergei', 'Vergei', 'ウェルゲー', '#9cb9ff'],
    ['gelato', 'Gelato', 'ジェラート', '#ff8db8'],
    ['kakin-announcer', 'Kakin', 'カキン', '#ffc24a'],
  ]

  function stage(canvas: HTMLCanvasElement, slug: string) {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let controller: AbortController
    function refresh() {
      controller?.abort()
      canvas.hidden = true
      controller = new AbortController()
      const { signal } = controller

      if (motion.matches) return
      const revealAt = performance.now() + (onPlayback ? 0 : 220)
      // A cached player should never allocate a WebGL context for a fast navigation.
      const ready = new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, onPlayback ? 0 : 160)
        signal.addEventListener(
          'abort',
          () => {
            clearTimeout(timer)
            resolve()
          },
          { once: true },
        )
      })
      Promise.all([import('./interludes/player'), ready])
        .then(([{ play }]) => {
          if (signal.aborted) return
          play(canvas, slug, { signal, revealAt })
          onPlayback?.()
        })
        .catch(() => {
          /* Keep the portrait if WebGL or the asset is unavailable. */
        })
    }
    refresh()
    motion.addEventListener('change', refresh)
    return {
      destroy() {
        motion.removeEventListener('change', refresh)
        controller.abort()
      },
    }
  }

  const allowed: string[] | null = $page.data.playable?.interludes
  const issues = portraits.flatMap(([id], index) =>
    allowed === null || allowed?.includes(id) ? [index + 1] : [],
  )
  const issue = nextIssue(issues, !!onPlayback)
  $: copy = messagesFor(language).layout
  const [slug, name, kana, accent] = portraits[issue - 1] ?? [
    '',
    'Black Whale',
    'ブラックホエール',
    '#76ccef',
  ]
  const portrait =
    slug === 'without-you' ? 'prince-kacho' : slug === 'rising-sun' ? 'feitan-portor' : slug
</script>

<div
  class="interlude"
  class:surprise={!!onPlayback}
  lang={language}
  style:--spot={accent}
  on:animationstart={(event) => {
    if (issue && event.target === event.currentTarget) markShown(issue)
  }}
>
  <div class="print" class:heat={slug === 'rising-sun'} aria-hidden="true">
    <div class="panel">
      <div class="portrait">
        {#if issue}
          <canvas hidden use:stage={slug}></canvas>
          <img src="/photos/portraits/{portrait}.webp" alt="" width="300" height="360" />
        {:else}
          <div class="emblem"><VoyageIcon name="ship" size={120} /></div>
        {/if}
      </div>
      <div class="lettering" class:sewn={slug === 'machi-komacine'}>
        <div class="issue">
          {#if issue}
            <div class="brand">Black Whale</div>
            <b>×</b>
            {copy.issueNumber}
            {String(issue).padStart(2, '0')}
          {/if}
        </div>
        <strong class:long={name.length > 10}>{name}</strong>
        <span lang="ja">{kana}</span>
      </div>
    </div>
  </div>
  <div class="loading">{copy.pageLoading}</div>
</div>

<style>
  .interlude {
    position: fixed;
    inset: 0;
    z-index: 210;
    overflow: hidden;
    display: grid;
    place-items: center;
    background: #090b0e;
    color: #090b0e;
    visibility: hidden;
    --delay: 220ms;
    animation: reveal 0s var(--delay) forwards;
  }
  .surprise {
    --delay: 0ms;
  }
  @keyframes reveal {
    to {
      visibility: visible;
    }
  }
  .print {
    width: 100%;
    transform: skewY(-5deg);
    background:
      radial-gradient(#18120c30 1px, transparent 1.2px) 0 0 / 5px 5px,
      #f8f2df;
    border-block: 4px solid #090b0e;
    outline: 2px solid var(--spot);
  }
  @media (prefers-reduced-motion: no-preference) {
    .heat:has(canvas:not([hidden]))::before {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at 32% 40%, #fff5b4 5%, #ffa72b 50%, #f14713);
      animation: heat 2.4s var(--delay) infinite;
    }
    @keyframes heat {
      0%,
      10%,
      100% {
        opacity: 0;
      }
      42%,
      76% {
        opacity: 0.85;
      }
    }
  }
  .panel {
    font-size: min(1vw, 1.65vh, 14px);
    height: 34em;
    max-width: 90em;
    margin: auto;
    position: relative;
    display: flex;
    align-items: center;
  }
  .portrait {
    position: absolute;
    inset: 0 53% 0 0;
    overflow: hidden;
    clip-path: polygon(14% 0, 100% 0, 86% 100%, 0 100%);
    background: var(--spot);
    isolation: isolate;
  }
  .portrait::before {
    content: '';
    position: absolute;
    inset: -55% -50% -45%;
    background: repeating-conic-gradient(from 25deg, #fff3 0deg 1deg, transparent 1deg 9deg);
  }
  .emblem {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    transform: skewY(5deg);
  }
  canvas:not([hidden]) + img {
    display: none;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: skewY(5deg) scale(1.11);
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 25%;
    transform: skewY(5deg) scale(1.13);
    filter: grayscale(1) brightness(0.76) contrast(1.85);
    mix-blend-mode: hard-light;
  }
  .lettering {
    margin-left: 46%;
    transform: skewX(-7deg);
    text-transform: uppercase;
  }
  .brand {
    display: inline-block;
  }
  @media (prefers-reduced-motion: no-preference) {
    .sewn .brand {
      position: relative;
      color: transparent;
      font-size: 1.55em;
      background: repeating-linear-gradient(
          115deg,
          transparent 0 0.23em,
          #cf146e 0.23em 0.31em,
          transparent 0.31em 0.43em
        )
        0 52% / 0 0.34em no-repeat;
      animation: stitch 2.4s var(--delay) infinite;
    }
    .sewn .brand::before,
    .sewn .brand::after {
      content: 'Black Whale';
      color: #090b0e;
      position: absolute;
      inset: 0;
      clip-path: inset(0 0 50%);
      animation: mend 2.4s var(--delay) infinite;
      --gap: -0.34em;
    }
    .sewn .brand::after {
      clip-path: inset(50% 0 0);
      --gap: 0.34em;
    }
    @keyframes mend {
      0%,
      12%,
      100% {
        translate: 0 var(--gap);
      }
      60%,
      85% {
        translate: 0 0;
      }
    }
    @keyframes stitch {
      0%,
      12%,
      100% {
        background-size: 0 0.34em;
      }
      60%,
      85% {
        background-size: 100% 0.34em;
      }
    }
  }
  .issue {
    font: 600 1.35em var(--font-mono);
    letter-spacing: 0.14em;
  }
  b {
    padding-inline: 0.4em;
  }
  strong.long {
    font-size: 7.3em;
    white-space: nowrap;
  }
  strong {
    display: block;
    font: 700 9.5em/1 var(--font-condensed);
    letter-spacing: -0.035em;
    text-shadow: 0.035em 0.035em var(--spot);
    margin: 0.03em 0 0.15em -0.03em;
  }
  span {
    display: inline-block;
    background: #090b0e;
    color: var(--spot);
    font: 900 1.9em/1.5 sans-serif;
    padding: 0 0.5em 0 0.85em;
    letter-spacing: 0.35em;
  }
  .loading {
    position: absolute;
    bottom: 7%;
    right: 6%;
    display: flex;
    align-items: center;
    gap: 1em;
    font: 600 0.8rem var(--font-mono);
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: #f8f2df;
  }
  .loading::before {
    content: '';
    width: 48px;
    height: 12px;
    transform: skewX(-25deg);
    background: repeating-linear-gradient(90deg, var(--spot) 0 8px, transparent 8px 12px);
  }
  @media (prefers-reduced-motion: no-preference) {
    .print {
      animation: unfold 240ms var(--delay) cubic-bezier(0.16, 1, 0.3, 1) backwards;
    }
    .portrait::before {
      animation: rays 2s linear infinite;
    }
    .lettering {
      animation: slide-in 320ms calc(var(--delay) + 60ms) cubic-bezier(0.16, 1, 0.3, 1) backwards;
    }
    span {
      animation: stamp 180ms calc(var(--delay) + 240ms) ease-out backwards;
    }
    .loading::before {
      animation: scroll 650ms linear infinite;
    }
  }
  @keyframes unfold {
    from {
      clip-path: inset(49% 0);
    }
    to {
      clip-path: inset(-4px 0);
    }
  }
  @keyframes rays {
    to {
      transform: rotate(9deg);
    }
  }
  @keyframes slide-in {
    from {
      translate: 48% 0;
      opacity: 0;
    }
    70% {
      translate: -2% 0;
      opacity: 1;
    }
    to {
      translate: 0 0;
    }
  }
  @keyframes stamp {
    from {
      scale: 1.45;
      opacity: 0;
    }
    75% {
      scale: 0.94;
      opacity: 1;
    }
    to {
      scale: 1;
    }
  }
  @keyframes scroll {
    to {
      background-position: 12px 0;
    }
  }
  @media (max-aspect-ratio: 4/5) {
    .panel {
      font-size: min(1vw, 0.66vh);
      height: 108em;
      justify-content: center;
      align-items: end;
    }
    .portrait {
      inset: 0 6% 31% 6%;
    }
    .lettering {
      margin: 0 0 3em;
      font-size: 1.65em;
      text-align: center;
    }
    .issue {
      display: inline-block;
      padding: 0.25em 0.75em;
      background: #f8f2df;
    }
  }
</style>
