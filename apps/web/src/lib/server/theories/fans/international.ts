import { videos } from '../internationalVideos'
import { fanTheory, type FanEntry } from './entry'

type Claim = Omit<FanEntry, 'source' | 'chapter'> & { topic: FanEntry['title'] }

function fromVideo({ topic, ...entry }: Claim) {
  const video = videos.find((v) => v.links[0] === entry.id)
  if (!video) throw new Error('Missing publication for ' + entry.id)
  const { author, originalTitle, published, chapter, id } = video
  return fanTheory(
    {
      ...entry,
      chapter,
      source: {
        platform: 'YouTube',
        author,
        originalTitle,
        published,
        url: 'https://www.youtube.com/watch?v=' + id,
        credit: {
          fr: 'D’après le titre et la description YouTube. Transcription indisponible.',
          en: 'Based on the YouTube title and description. Transcript unavailable.',
        },
      },
    },
    topic,
  )
}

const beyond = { fr: 'Beyond et les lignées', en: 'Beyond and the royal bloodlines' }
const kurta = { fr: 'Kurapika et les Kurta', en: 'Kurapika and the Kurta' }
const prince = { fr: 'Tserriednich et Theta', en: 'Tserriednich and Theta' }

export const internationalTheories = [
  fromVideo({
    id: 'bw-129',
    topic: beyond,
    actors: ['beyond-netero', 'prince-woble'],
    title: { fr: 'Beyond serait le père de Woble', en: 'Beyond might be Woble’s father' },
    summary: {
      fr: 'La vidéo rapproche Oito et Beyond par le dessin et le montage. La paternité de Woble est une hypothèse éditoriale plus précise que le lien évoqué dans le passage.',
      en: 'The video links Oito and Beyond through visual composition and sequencing. Woble’s paternity is an editorial inference beyond the link suggested in the passage.',
    },
    test: {
      fr: 'Une révélation sur les parents de Woble désigne-t-elle Beyond comme père ?',
      en: 'Does evidence about Woble’s parents identify Beyond as the father?',
    },
  }),
  fromVideo({
    id: 'bw-130',
    topic: { fr: 'Brigade et Hisoka', en: 'The Phantom Troupe and Hisoka' },
    actors: ['chrollo-lucilfer', 'hisoka'],
    title: {
      fr: 'La Brigade aurait aidé Chrollo pendant le duel à la Tour Céleste',
      en: 'The Troupe may have intervened in Chrollo’s duel at Heavens Arena',
    },
    summary: {
      fr: '덕바비 défend l’idée que des membres de la Brigade auraient participé au combat contre Hisoka. La question décisive est celle de leur intervention pendant le duel lui-même.',
      en: '덕바비 argues that other Spiders helped Chrollo against Hisoka. The key distinction is whether they acted during the duel itself.',
    },
    test: {
      fr: 'Une action dans l’arène exige-t-elle la présence d’un autre membre malgré les capacités que Chrollo a empruntées ?',
      en: 'Does a move in the arena require another Spider’s presence even after accounting for borrowed abilities?',
    },
  }),
  fromVideo({
    id: 'bw-131',
    topic: { fr: 'Beyond et le Continent obscur', en: 'Beyond and the Dark Continent' },
    actors: ['beyond-netero'],
    title: {
      fr: 'Milluki Zoldyck aurait infiltré l’équipe d’exploration de Beyond',
      en: 'Milluki Zoldyck could have infiltrated Beyond’s expedition team',
    },
    summary: {
      fr: 'La chaîne envisage que Milluki contrôle Marione à distance afin de suivre Beyond. L’apparence de Marione pourrait aussi être trompeuse.',
      en: 'The channel considers Milluki remotely controlling Marione to track Beyond. Marione’s appearance could also be misleading.',
    },
    test: {
      fr: 'Une recrue de l’expédition est-elle identifiée comme Milluki ?',
      en: 'Is a member of the expedition identified as Milluki?',
    },
  }),
  fromVideo({
    id: 'bw-132',
    topic: prince,
    actors: ['prince-tserriednich', 'prince-benjamin'],
    title: {
      fr: 'Le Zetsu maintiendrait les témoins dans le futur prévu, même les yeux ouverts',
      en: 'Zetsu could keep witnesses in the predicted future even with the prince’s eyes open',
    },
    summary: {
      fr: 'Pour 沐易部落, tant que Tserriednich maintient son Zetsu, les autres continuent de percevoir la première version des événements. Ouvrir les yeux ne suffirait pas à rendre le changement visible à Benjamin.',
      en: '沐易部落 suggests that observers keep seeing the original sequence as long as Tserriednich maintains Zetsu. Opening his eyes alone would not reveal the change to Benjamin.',
    },
    test: {
      fr: 'Quand le prince ouvre les yeux sans rompre son Zetsu, que voient les témoins ?',
      en: 'What do witnesses see when the prince opens his eyes without breaking Zetsu?',
    },
  }),
  fromVideo({
    id: 'bw-133',
    topic: kurta,
    actors: ['kurapika'],
    title: {
      fr: 'Pariston serait impliqué dans le massacre des Kurta',
      en: 'Pariston may have been involved in the Kurta massacre',
    },
    summary: {
      fr: 'HiNoMe relaie une hypothèse publiée sur Reddit qui relie Pariston au massacre du clan de Kurapika. Selon le résumé fourni, la mort de Netero rouvrirait la route du Continent caché et la survie de Kurapika servirait le même projet.',
      en: 'HiNoMe discusses a Reddit theory linking Pariston to the massacre of Kurapika’s clan. In the supplied account, Netero’s death would reopen the Dark Continent route and Kurapika’s survival would serve the same plan.',
    },
    test: {
      fr: 'Un témoin ou une archive relie-t-il Pariston aux responsables du massacre ?',
      en: 'Does a witness or record connect Pariston to the perpetrators?',
    },
  }),
  fromVideo({
    id: 'bw-134',
    topic: beyond,
    actors: ['kurapika', 'beyond-netero', 'prince-tserriednich', 'queen-oito'],
    title: {
      fr: 'Beyond serait le dernier adversaire de Kurapika dans la succession',
      en: 'Beyond could be Kurapika’s final opponent in the contest',
    },
    summary: {
      fr: 'Anime Balls Deep envisage que Tserriednich et Oito soient tous deux enfants de Beyond. Dans ce scénario, Kurapika devrait affronter leur père pour régler la succession avant de poursuivre le voyage.',
      en: 'Anime Balls Deep proposes that Tserriednich and Oito are both Beyond’s children. In this scenario Kurapika must confront their father to settle the succession before continuing the voyage.',
    },
    test: {
      fr: 'L’issue de la succession dépend-elle d’une confrontation directe entre Kurapika et Beyond ?',
      en: 'Does the succession hinge on a direct confrontation between Kurapika and Beyond?',
    },
  }),
  fromVideo({
    id: 'bw-135',
    topic: kurta,
    actors: ['chrollo-lucilfer', 'kurapika', 'prince-tserriednich'],
    title: {
      fr: 'La mort de Sarasa et le massacre des Kurta mèneraient à la même collection',
      en: 'Sarasa’s death and the Kurta massacre may lead to the same collection',
    },
    summary: {
      fr: 'Lizlo cherche un lien entre la mort de Sarasa, le massacre du clan de Kurapika et les yeux écarlates de Tserriednich. Cette piste laisse ouverte la responsabilité personnelle du prince.',
      en: 'Lizlo explores a connection between Sarasa’s death, the Kurta massacre and Tserriednich’s collection of Scarlet Eyes. The prince’s personal responsibility remains open.',
    },
    test: {
      fr: 'Les deux affaires ont-elles un intermédiaire commun lié à la collection du quatrième prince ?',
      en: 'Do both cases share an intermediary linked to the fourth prince’s collection?',
    },
  }),
  fromVideo({
    id: 'bw-136',
    topic: prince,
    actors: ['prince-benjamin', 'prince-tserriednich'],
    title: {
      fr: 'La prévision de Tserriednich lui aurait permis de survivre à la seconde exécution',
      en: 'Tserriednich may have survived the second execution through foresight',
    },
    summary: {
      fr: 'Au chapitre 417, The Hunter [Mendes] examine la possibilité que Benjamin ait vu l’exécution prévue tandis que son frère utilisait sa vision du futur pour survivre.',
      en: 'At chapter 417, The Hunter [Mendes] asks whether Benjamin saw the predicted execution while his brother used foresight to survive.',
    },
    test: {
      fr: 'Que fait le quatrième prince après la scène observée par Benjamin ?',
      en: 'What does the fourth prince do after the scene Benjamin witnesses?',
    },
  }),
  fromVideo({
    id: 'bw-137',
    topic: kurta,
    actors: ['kurapika'],
    title: {
      fr: 'Kurapika mourrait du coût de ses propres pouvoirs',
      en: 'The cost of his own abilities could kill Kurapika',
    },
    summary: {
      fr: 'Bruno Bandeira envisage que les années de vie sacrifiées par Kurapika, notamment avec Emperor Time, finissent par lui être fatales.',
      en: 'Bruno Bandeira considers whether the lifespan Kurapika spends using his powers, especially Emperor Time, will ultimately cost him his life.',
    },
    test: {
      fr: 'L’épuisement de sa durée de vie devient-il la cause de sa mort ?',
      en: 'Does exhausting his remaining lifespan cause his death?',
    },
  }),
]
