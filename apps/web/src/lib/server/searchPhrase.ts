import type { Section } from '$lib/search/sections'

// Work on folded text. Strip only anchored question frames: words like
// "who", "where" and "chapter" can themselves be part of a catalogue title.
const position =
  /^(?:ou (?:est|se trouve|se situe|etait)|where (?:is|was)|where s|localise|locate) /
const frames: [RegExp, Section?][] = [
  [position],
  [
    /^(?:qui fait partie|quels sont les membres|qui sont les membres) (?:de |du |des )|^(?:who belongs to|who is in|who are the members of) /,
    'faction',
  ],
  [/^(?:qui est|qui etait|who is|who was|who s) /, 'character'],
  [
    /^(?:comment (?:fonctionne|marche|utiliser)|a quoi sert|how (?:does|do i use|can i use|to use)) /,
  ],
  [
    /^(?:que se passe(?: t il)?|que s est il passe|what (?:happens|happened)) (?:pendant|lors de|dans|during|in|at) /,
    'event',
  ],
  [/^(?:resumer?|recap|summari[sz]e|give me a summary of|faire un resume de) /],
  [
    /^(?:ou (?:puis je |peut on |je peux )?(?:voir|regarder)|where (?:can i |to |do i )?(?:watch|stream)) /,
    'film',
  ],
  [/^(?:comment (?:puis je )?jouer (?:a|au)|how (?:do i|can i|to) play) /, 'game'],
  [
    /^(?:que (?:peux tu|pouvez vous) (?:me )?dire (?:sur|de)|que sait on sur|parle moi de|what (?:can you tell me|do we know) about|tell me about|more about) /,
  ],
  [
    /^(?:ou (?:puis je |peut on )?trouver|where (?:can i|do i|to) find|trouver?|chercher?|montre moi|montrer|ouvre|ouvrir|find|show me|open|look up|explain|explique moi|qu est ce que|c est quoi|what is|what s) /,
  ],
]

const kinds: [Section, RegExp][] = [
  ['character', /^(?:personnage|character) /],
  ['place', /^(?:lieu|place|location) /],
  ['ability', /^(?:capacite(?: de nen)?|pouvoir(?: de nen)?|nen ability|ability|technique|hatsu) /],
  ['faction', /^(?:faction|groupe|group) /],
  ['event', /^(?:evenement|event) /],
  ['chapter', /^(?:chapitre|chapter|chap|ch) /],
  ['film', /^(?:film|movie) /],
  ['game', /^(?:jeu|game) /],
  ['page', /^(?:outil|tool) /],
]

export function subjectScope(raw: string, tab?: Section) {
  const noun = raw.replace(/^(?:le|la|l|the) /, '')
  const kind = kinds.find(([, pattern]) => pattern.test(noun))
  const name = kind ? noun.replace(kind[1], '') : noun
  return {
    name: kind?.[0] === 'chapter' ? name.replace(/^\d+ /, '') : name,
    scope: tab ?? kind?.[0],
  }
}

export function seeksPosition(text: string) {
  return position.test(text)
}

function trimComplement(request: string, body: string) {
  if (position.test(request))
    return body.replace(
      / (?:sur le bateau|sur le navire|on the ship|aboard the ship|on board)$/,
      '',
    )
  if (request.startsWith('how does ')) return body.replace(/ (?:work|function)$/, '')
  return body
}

export function phraseCandidates(text: string, tab?: Section) {
  const request = text.replace(
    /^(?:peux tu|pouvez vous|pourrais tu|can you|could you|would you) (?:me |please )?/,
    '',
  )
  const frame = frames.find(([pattern]) => pattern.test(request))
  if (!frame) return []
  const body = request
    .replace(frame[0], '')
    .replace(/ (?:s il te plait|s il vous plait|please)$/, '')
  const subject = trimComplement(request, body)
  const noun = subject.replace(/^(?:le|la|l|the) /, '')
  const kind = kinds.find(([, pattern]) => pattern.test(noun))
  const section = tab ?? frame[1]
  const choices = [{ query: subject, section }]
  if (noun !== subject) choices.push({ query: noun, section })
  if (kind) choices.unshift({ query: noun.replace(kind[1], ''), section: tab ?? kind[0] })
  return choices.filter((choice) => choice.query)
}
