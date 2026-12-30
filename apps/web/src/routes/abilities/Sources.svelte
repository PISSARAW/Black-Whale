<script module lang="ts">
  const contexts: Record<string, Record<number, [string, string]>> = {
    'bungee-gum': {
      39: [
        'Premier repère de l’archive pour Hisoka, pendant l’examen Hunter.',
        'The first archive reference for Hisoka during the Hunter Exam.',
      ],
      55: [
        'Après le duel contre Kastro, Machi recoud les bras de Hisoka. Les fils d’aura expliquent le retour des objets lancés pendant le combat.',
        'After the Kastro duel, Machi stitches Hisoka’s arms back on. Strands of aura explain how thrown objects returned during the fight.',
      ],
      62: [
        'Face à Gon, Hisoka exploite le fil fixé à son adversaire pour le ramener à portée.',
        'Hisoka uses the strand attached to Gon to pull him back within reach.',
      ],
      176: [
        'À Greed Island, Hisoka utilise l’élasticité de son aura pour renvoyer la balle de Razor.',
        'On Greed Island, Hisoka uses his elastic aura to return Razor’s ball.',
      ],
      353: [
        'Dans les gradins, Hisoka se sert de ses points d’ancrage pour se déplacer au milieu de la foule.',
        'In the stands, Hisoka uses anchors to manoeuvre through the crowd.',
      ],
      357: [
        'Avant de mourir, Hisoka ordonne à sa gomme de masser son cœur et ses poumons. Son Nen agit après sa mort.',
        'Before dying, Hisoka orders his gum to pump his heart and lungs. His Nen acts after death.',
      ],
    },
    'skill-hunter': {
      98: [
        'Pendant le duel contre les Zoldyck, Zeno déduit que le vol d’un pouvoir impose plusieurs conditions à Chrollo.',
        'During the fight with the Zoldycks, Zeno deduces that Chrollo must meet several conditions to steal an ability.',
      ],
      351: [
        'Le marque-page permet à Chrollo de maintenir une capacité tout en changeant de page.',
        'The bookmark lets Chrollo keep an ability active while turning the page.',
      ],
      352: [
        'Chrollo combine les capacités du livre pour transformer la foule en piège.',
        'Chrollo combines abilities from the book to turn the crowd into a trap.',
      ],
      357: [
        'Après le duel, Hisoka s’en prend aux membres de la Brigade dont Chrollo a emprunté les pouvoirs.',
        'After the duel, Hisoka targets the Spiders whose powers Chrollo borrowed.',
      ],
    },
    'emperor-time': {
      83: [
        'Face à Uvogin, les yeux écarlates de Kurapika révèlent son passage à la Spécialisation.',
        'Facing Uvogin, Kurapika reveals his shift to Specialization when his eyes turn scarlet.',
      ],
      84: [
        'Kurapika distingue le niveau acquis dans une catégorie et l’efficacité avec laquelle il peut l’utiliser.',
        'Kurapika distinguishes acquired skill level from the efficiency with which he can use it.',
      ],
      364: [
        'Chaque seconde d’Emperor Time coûte une heure de vie à Kurapika.',
        'Every second of Emperor Time takes one hour off Kurapika’s life.',
      ],
      369: [
        'Avec un pouvoir encore chargé dans Stealth Dolphin, Emperor Time continue même quand Kurapika perd connaissance.',
        'With a power loaded in Stealth Dolphin, Emperor Time continues even when Kurapika loses consciousness.',
      ],
    },
    'texture-surprise': {
      55: [
        'Hisoka recouvre les sutures de Machi d’une imitation de peau.',
        'Hisoka covers Machi’s stitches with imitation skin.',
      ],
      106: [
        'Hisoka modifie le texte de la prédiction que lit la Brigade.',
        'Hisoka alters the fortune the Troupe reads.',
      ],
      357: [
        'Hisoka masque ses blessures en recouvrant ses prothèses de gomme.',
        'Hisoka hides his wounds by covering his gum prosthetics.',
      ],
    },
    'chain-jail': {
      84: [
        'La chaîne immobilise Uvogin et le force à entrer en Zetsu.',
        'The chain immobilizes Uvogin and forces him into Zetsu.',
      ],
      85: [
        'Kurapika a mis sa vie en jeu pour restreindre ses cibles à la Brigade.',
        'Kurapika has staked his life on restricting his targets to the Troupe.',
      ],
      114: [
        'La capture de Chrollo donne à Kurapika un moyen de pression sur la Brigade.',
        'Capturing Chrollo gives Kurapika leverage over the Troupe.',
      ],
    },
    'double-machine-gun': {
      75: [
        'Franklin ouvre le feu pendant la vente aux enchères de York Shin.',
        'Franklin opens fire at the Yorknew auction.',
      ],
      76: [
        'Les balles de Nen percent les défenses de la salle.',
        'The Nen bullets pierce the room’s defenses.',
      ],
    },
    'ripper-cyclotron': {
      226: [
        'Phinks fait quinze tours de bras. Il estime ensuite que la moitié aurait suffi.',
        'Phinks winds up fifteen times, then estimates half that would have been enough.',
      ],
    },
    'indoor-fish': {
      97: [
        'Lorsque la pièce s’ouvre, les poissons disparaissent et les blessures prennent effet.',
        'When the room opens, the fish vanish and the wounds take effect.',
      ],
    },
    'melody-enchanting-music': {
      77: ['La musique de Melody apaise ses compagnons.', 'Melody’s music soothes her companions.'],
      120: [
        'Melody s’appuie sur les battements de cœur pour comprendre ses interlocuteurs.',
        'Melody reads heartbeats to understand those around her.',
      ],
    },
  }
</script>

<script lang="ts">
  import { link, locale, t } from '$lib/i18n'
  import Icon from '../theories/workspace/Icon.svelte'
  import { featuredChapters, type Power } from './catalogue'
  import type { PageData } from './$types'

  let { power, chapters }: { power: Power; chapters: PageData['chapters'] } = $props()
  let open = $state(0)
  let more = $state(false)
  const fr = $derived($locale === 'fr')
  const main = $derived(featuredChapters(power))
  const list = $derived(more ? power.sources : main)
  const extra = $derived(power.sources.length - main.length)
  const event = $derived(power.profile ? contexts[power.id]?.[open]?.[fr ? 0 : 1] : undefined)
</script>

{#if list.length}
  <div class="archive-sources">
    <span><Icon name="book" size={16} />{$t.abilities.sources}</span>
    {#each list as n (n)}
      <button
        onclick={() => (open = open === n ? 0 : n)}
        aria-expanded={open === n}
        aria-label={(fr ? 'Chapitre ' : 'Chapter ') + n + ' · ' + power.name}
        ><span class="chapter-prefix">ch. </span>{n}</button
      >
    {/each}
    {#if extra > 0}<button
        aria-label={more
          ? fr
            ? 'Réduire'
            : 'Show less'
          : $t.abilities.sources + ' (' + power.sources.length + ')'}
        aria-expanded={more}
        onclick={() => {
          more = !more
          if (!more && !main.includes(open)) open = 0
        }}>{more ? '−' : '+' + extra}</button
      >{/if}
  </div>
  {#if open}
    <section class="source-context" aria-live="polite">
      <div>
        <strong>{fr ? 'Chapitre' : 'Chapter'} {open}</strong><button
          aria-label={fr ? 'Fermer le contexte' : 'Close context'}
          onclick={() => (open = 0)}><Icon name="close" size={16} /></button
        >
      </div>
      <p>{event ?? chapters[open] ?? power.profile?.rule ?? $t.discovery.ability.capped}</p>
      <a href={$link(chapters[open] ? '/chapters/' + open : '/abilities/' + power.id)}
        >{chapters[open]
          ? fr
            ? 'Lire le résumé'
            : 'Read chapter summary'
          : fr
            ? 'Voir le dossier'
            : 'Open dossier'} →</a
      >
    </section>
  {/if}
{/if}
