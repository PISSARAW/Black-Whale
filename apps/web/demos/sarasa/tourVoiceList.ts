import { children } from '../../src/routes/tour/meteor-city/players'
import { exchanges } from '../../src/routes/tour/meteor-city/exchanges'
import { lines } from '../../src/routes/tour/meteor-city/conversationLines'
import { voiceKey } from '../../src/routes/tour/meteor-city/voiceKey'
const language = process.argv[2] === 'en' ? 'en' : 'fr'
const start = language === 'en' ? 3 : 0
const jobs = []
// Render likely first encounters first, so that a partial local bake can be previewed.
for (const [topic, a, b] of [
  ['decharge', 3, 4],
  ['foret', 6, 4],
  ['quartier', 0, 2],
  ['jump', 3, 4],
  ['run', 3, 4],
  ['heap', 3, 4],
  ['abords', 1, 0],
  ['eglise', 5, 1],
  ['usine', 7, 1],
  ['vallee-brumeuse', 8, 6],
] as const) {
  for (const [speaker, index] of [
    [a, 0],
    [b, 1],
    [a, 3],
    [b, 0],
    [a, 1],
    [b, 3],
    [6, 2],
  ]) {
    const text = exchanges[topic][0][language][index]
    jobs.push({ id: children[speaker][0], text, key: voiceKey(text) })
  }
}
for (const [id] of children)
  for (const text of lines[id].slice(start, start + 3)) jobs.push({ id, text, key: voiceKey(text) })
for (const i of [0, 1, 3, 2]) {
  for (const scene of Object.values(exchanges).flat()) {
    const text = scene[language][i]
    for (const [id] of children) jobs.push({ id, text, key: voiceKey(text) })
  }
}
process.stdout.write(JSON.stringify(jobs))
