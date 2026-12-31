import type { Locale } from '$lib/i18n/config'
import type { Context, Reply } from '../dialogue'
import { suggestions, followUps } from '../dialogue'
import { foldSearch } from '@black-whale/archive/search/text'

const menu = [
  {
    id: 'mint',
    pattern: /\b(menthe|mint|lagon|lagoon)\b/,
    fr: 'Lagon à la menthe',
    en: 'Mint Lagoon',
  },
  {
    id: 'berry',
    pattern: /\b(fruits rouges|grenadine|baies|berry|berries|aurore)\b/,
    fr: 'Aurore aux fruits rouges',
    en: 'Berry Sunrise',
  },
  {
    id: 'amber',
    pattern: /\b(the|tea|ambre|amber|gingembre|ginger|cafe|coffee)\b/,
    fr: 'Thé ambré au gingembre',
    en: 'Amber ginger tea',
  },
] as const
function service(q: string, locale: Locale) {
  const fr = locale === 'fr'
  const order = menu.find(
    (m) => m.pattern.test(q) && !(/\bthe\b/.test(q) && !fr && m.id === 'amber'),
  )
  if (order)
    return {
      drink: order.id,
      text: fr
        ? 'Et voilà, un ' +
          order.fr.toLowerCase() +
          ' ! Je te le laisse sur le comptoir. De qui veux-tu parler ?'
        : 'One ' + order.en + ' on the house. I’ll leave it on the bar. Who shall we talk about?',
    }
  if (/\b(boire|boisson|soif|verre|cocktail|drink|thirsty|carte du bar|menu)\b/.test(q))
    return {
      text: fr
        ? 'Je te propose trois créations sans alcool. Le lagon est très frais, l’aurore plus douce. Le thé, c’est celui que je prends pour le quart de nuit.'
        : 'Three alcohol-free specials tonight. The Lagoon is refreshing, the Sunrise is sweeter. I keep the tea for the night watch.',
      prompts: menu.map((m) => m[locale]),
    }
}
type Line = Pick<Reply, 'gesture' | 'text' | 'drink'> & { prompts?: string[] }
function atTheCounter(q: string, fr: boolean): Line | undefined {
  if (
    /^(qui es tu|et toi tu es qui|tu es qui|ton nom|comment tu t appelles|comment t appelles tu|parle moi de toi|who are you|what s your name|tell me about yourself)$/.test(
      q,
    )
  )
    return {
      gesture: 'adjust',
      text: fr
        ? 'Élias. Avant d’ouvrir ce bar, je travaillais aux cuisines. J’ai troqué les casseroles contre une vue sur la mer.'
        : 'Elias. I used to work in the galley. Traded the pots and pans for a view of the sea.',
      prompts: fr
        ? [
            'Pourquoi « Le Sillage » ?',
            'Tu as une histoire à raconter ?',
            'Je prendrais bien un verre.',
          ]
        : ['Why The Wake?', 'Tell me a story.', 'I could use a drink.'],
    }
  if (/^(pourquoi le sillage|why the wake)$/.test(q))
    return {
      gesture: 'reply',
      text: fr
        ? 'Regarde derrière moi. La nuit, il ne reste qu’un trait blanc sur la mer. Ça me plaît de savoir par où on est passé.'
        : 'Look behind me. At night, all you see is a white line on the water. I like knowing where we’ve been.',
      prompts: fr
        ? [
            'Tu as une histoire à raconter ?',
            'Fais-moi un signe de la main.',
            'Je prendrais bien un verre.',
          ]
        : ['Tell me a story.', 'Wave at me.', 'I could use a drink.'],
    }
  return story(q, fr)
}
function story(q: string, fr: boolean): Line | undefined {
  if (/^(tu as une histoire a raconter|raconte moi une histoire|tell me a story)$/.test(q))
    return {
      gesture: 'polish',
      text: fr
        ? 'Mon premier soir ici, un marin m’a demandé deux thés. Il était seul. Il a posé la deuxième tasse sur ce tabouret, juste à côté de toi.'
        : 'My first evening here, a sailor came in alone and ordered two teas. He put the second cup on that stool beside you.',
      prompts: fr
        ? ['Pour qui était la tasse ?', 'Sers-moi le même thé.', 'Et toi, tu es qui ?']
        : ['Who was the cup for?', 'I’ll have the same tea.', 'Who are you?'],
    }
  if (/^(pour qui etait la tasse|who was the cup for)$/.test(q))
    return {
      gesture: 'toast',
      text: fr
        ? 'Pour moi. Il avait vu que je n’avais pas fait de pause depuis le départ. On a fini les deux tasses en regardant le soleil se lever.'
        : 'Me. He’d noticed I hadn’t had a break since we left port. We finished our tea watching the sunrise.',
    }
  return requestedGesture(q.replace(/ (?:s il te plait|stp|please)$/, ''), fr)
}
function requestedGesture(q: string, fr: boolean): Line | undefined {
  if (
    /^(?:tu peux |peux tu |can you )?(?:fais moi un signe(?: de la main)?|me faire un signe(?: de la main)?|salue moi|me saluer|wave(?: at me)?)$/.test(
      q,
    )
  )
    return {
      gesture: 'welcome',
      text: fr ? 'Hé, par ici ! Je t’ai gardé une place.' : 'Over here! I saved you a seat.',
    }
  if (
    /^(?:tu peux |peux tu |can you )?(?:nettoie|nettoyer|essuie|essuyer|astique|astiquer|wipe|clean) (?:le comptoir|le bar|the bar|the counter)$/.test(
      q,
    )
  )
    return {
      gesture: 'polish',
      text: fr
        ? 'Une seconde… Voilà, tu peux poser tes affaires.'
        : 'One second… There, you can put your things down.',
    }
  if (
    /^(?:tu peux |peux tu |can you )?(?:remets|remettre|ajuste|ajuster|adjust) (?:tes lunettes|your glasses)$/.test(
      q,
    )
  )
    return {
      gesture: 'adjust',
      text: fr
        ? 'Elles glissent dès que je me penche. Merci !'
        : 'They slip every time I lean over. Thanks!',
    }
}
function smallTalk(q: string, fr: boolean) {
  if (/^(ca va|comment vas tu|comment tu vas|tu vas bien|how are you|how s it going)/.test(q))
    return fr
      ? 'La mer est calme, les verres sont propres et j’ai de la compagnie. Que demander de plus ? Et toi, comment se passe la traversée ?'
      : 'Calm seas, clean glasses and good company. What more could I ask for? How’s the crossing treating you?'
  if (/^(merci|super merci|thanks|thank you|c est gentil|parfait|genial)\b/.test(q))
    return fr
      ? 'Avec plaisir. Je te garde ta place au comptoir. On creuse encore un peu ?'
      : 'My pleasure. I’ll keep your seat at the bar. Shall we dig a little deeper?'
}
function greeting(q: string, fr: boolean) {
  if (/^(salut|bonjour|bonsoir|hello|hi|hey|coucou|yo)( elias| barman| bartender)?$/.test(q))
    return fr
      ? 'Salut ! Tu tombes bien, le service vient de commencer. Une boisson ou une question sur les passagers ?'
      : 'Hi there! You’re just in time for my shift. A drink, or a question about our passengers?'
  if (/^(au revoir|bonne nuit|a bientot|bye|goodbye|good night)/.test(q))
    return fr
      ? 'Bon vent ! Si tu reviens ce soir, tu sais où me trouver.'
      : 'Fair winds! You know where to find me if you come back tonight.'
  if (/^(aide|help|que peux tu faire|comment ca marche|what can you do)/.test(q))
    return fr
      ? 'Demande-moi où se trouve un passager, ce qu’il sait ou ce qui s’est passé dans un chapitre. Je te montrerai mes sources. Sur la table, tu peux aussi examiner les ponts du navire.'
      : 'Ask me where a passenger was, what they know or what happened in a chapter. I’ll show my sources. You can also examine the decks on the chart table.'
}
export function chat(
  message: string,
  context: Context,
  { locale, limit }: { locale: Locale; limit: number },
): Reply | undefined {
  const q = foldSearch(message).replace(/^(?:elias|barman|bartender) /, '')
  const fr = locale === 'fr'
  const hello = greeting(q, fr)
  const reply = hello ?? smallTalk(q, fr)
  const served: Line | undefined = reply
    ? { text: reply, gesture: hello ? 'welcome' : 'toast' }
    : (atTheCounter(q, fr) ?? service(q, locale))
  if (!served) return
  const prompts = context.subject ? followUps(locale, context, limit) : suggestions(locale, limit)
  return { context, evidence: [], prompts, ...served }
}
