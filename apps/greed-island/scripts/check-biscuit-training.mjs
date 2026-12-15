import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'vite'

const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: 'custom',
})
const load = (name) => server.ssrLoadModule(`/src/lib/${name}.ts`)

try {
  const { startExpedition, restoreExpedition } = await load('island')
  const { storyObjective } = await load('mainStory')
  const { visitDestination } = await load('worldPassages')
  const { digits, lessonLength, lessonProgress, nextBiscuitLesson, playBiscuitTrial } =
    await load('biscuitTraining')
  const { tourCharacters } = await load('tourCharacters')

  function complete(lesson, character, expedition) {
    for (let step = 0; step < lessonLength(lesson); step++) {
      const book = expedition.book
      assert.equal(lessonProgress(book, lesson), step)
      const beat = lesson.beats?.[step]
      const digit = lesson.digits?.[step]
      let input = {}
      switch (lesson.kind) {
        case 'timing':
          assert.match(
            playBiscuitTrial(book, character, {
              site: lesson.site,
              id: lesson.id,
              input: { elapsed: 0 },
            }),
            /reprendre/,
          )
          input = {
            elapsed: (beat.duration * (beat.window[0] + beat.window[1])) / 200,
            choice: beat.choice,
            share: beat.share,
          }
          if (beat.share !== undefined) {
            assert.match(
              playBiscuitTrial(book, character, {
                site: lesson.site,
                id: lesson.id,
                input: {
                  ...input,
                  share: beat.share === 50 ? 0 : 50,
                },
              }),
              /reprendre/,
            )
          }
          if (beat.choice) {
            assert.match(
              playBiscuitTrial(book, character, {
                site: lesson.site,
                id: lesson.id,
                input: {
                  ...input,
                  choice: undefined,
                },
              }),
              /reprendre/,
            )
          }
          break
        case 'read':
          input = { digit }
          break
        case 'shape':
          input = { segments: digits[digit] }
          break
        case 'capture':
          input = { creature: lesson.creatures[step] }
          break
      }
      assert.equal(playBiscuitTrial(book, character, { site: '99', id: lesson.id, input }), '')
      assert.ok(playBiscuitTrial(book, character, { site: lesson.site, id: lesson.id, input }))
      assert.equal(lessonProgress(book, lesson), step + 1)
      expedition = restoreExpedition(JSON.stringify(expedition), false)
      assert.equal(expedition.character, character)
    }
    return expedition
  }

  const shared = [
    'repere-gyo',
    'binolt',
    'masadora',
    'shu',
    'rope',
    'masadora-retour',
    'creatures',
    'ko',
    'ken',
    'ryu',
    'gyo',
    'renforcement',
  ]
  for (const { id: character } of tourCharacters) {
    let expedition = { ...startExpedition(), character }
    expedition.book.flags.push('histoire:eta', 'histoire:sale', 'histoire:contest')
    const expected = [
      ...shared,
      ...(character === 'gon-freecss' ? ['jajanken'] : []),
      'transformation',
    ]
    for (const id of expected) {
      const lesson = nextBiscuitLesson(expedition.book, character)
      assert.equal(lesson.id, id)
      assert.ok(visitDestination(lesson.site), lesson.title)
      assert.equal(
        storyObjective(expedition.book, false, { worldQuiz: false, character }).title,
        lesson.title,
      )
      if (id === 'jajanken') {
        assert.equal(
          playBiscuitTrial(expedition.book, 'kurapika', { site: lesson.site, id, input: {} }),
          '',
        )
        assert.equal(nextBiscuitLesson(expedition.book, 'kurapika')?.id, 'transformation')
        assert.equal(lessonProgress(expedition.book, lesson), 0)
      }
      expedition = complete(lesson, character, expedition)
    }
    assert.equal(nextBiscuitLesson(expedition.book, character), undefined)
    expedition.book.flags.push('histoire:littoral')
    const emission = nextBiscuitLesson(expedition.book, character)
    if (character === 'gon-freecss') {
      assert.equal(emission.id, 'emission')
      assert.equal(
        storyObjective(expedition.book, false, { worldQuiz: false, character }).site,
        emission.site,
      )
      expedition = complete(emission, character, expedition)
    } else assert.equal(emission, undefined)
    assert.equal(storyObjective(expedition.book, false, { worldQuiz: false, character }).site, '80')
  }

  const model = await readFile(new URL('../static/gon-tour.glb', import.meta.url))
  const rig = JSON.parse(model.subarray(20, 20 + model.readUInt32LE(12)))
  for (const name of ['idle', 'walk', 'guard', 'attack', 'fallen']) {
    assert.ok(
      rig.animations.some((animation) => animation.name === name),
      name,
    )
  }
  for (const side of ['left', 'right']) {
    assert.ok(
      rig.nodes.some((node) => node.name === `ground-contact-${side}`),
      side,
    )
  }
  console.log(
    'Entraînement de Biscuit : ordre, refus, reprises, restriction à Gon et modèle vérifiés.',
  )
} finally {
  await server.close()
}
