import { test } from 'node:test'
import assert from 'node:assert/strict'
import { publicTextPreprocess } from './i18n-preprocess.mjs'

test('only annotate actionable controls with source-defined names', () => {
  const { code } = publicTextPreprocess().markup({
    filename: '/project/src/lib/Card.svelte',
    content: `<button>{copy.open}</button>
    <a href={url}>{username}</a>
    <input type="text"><input type="password"><input type="checkbox">
    <select><option>{privateValue}</option></select>
    <div role="button" aria-label="Open menu"></div>`,
  })
  assert.deepEqual(
    [...code.matchAll(/data-bw-control="([^"]+)"/g)].map((match) => match[1]),
    [
      'lib/Card:1 copy.open',
      'lib/Card:2 a',
      'lib/Card:3 input',
      'lib/Card:4 select',
      'lib/Card:5 Open menu',
    ],
  )
})
