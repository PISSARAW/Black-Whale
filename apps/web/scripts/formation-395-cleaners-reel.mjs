import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

function run(program, args) {
  return spawn(program, args, { stdio: ['ignore', 'inherit', 'inherit'] })
}

function reelCuts(
  { projection, breakdown, reprise, finale, beginnings, useOrangeTake },
  { source, finalEpisode, episode, tokyo, trap },
) {
  return beginnings
    ? [
        [finalEpisode, 54.83, 57.58],
        [finalEpisode, 91.25, 93.25],
        [finalEpisode, 174.1, 177.35],
      ]
    : finale
      ? [
          [finalEpisode, 146.5, 149.125],
          [finalEpisode, 152.75, 154.875],
          [finalEpisode, 173.792, 175.458667],
          [finalEpisode, 216.5, 218.833333],
          [finalEpisode, 232.5, 234.125],
          [finalEpisode, 240.5, 242.0],
        ]
      : reprise
        ? [
            [episode, 54.5, 58.833333],
            [episode, 67.25, 71.25],
            [episode, 72.5, 75.5],
            [episode, 90.958333, 93.583333],
          ]
        : projection
          ? [[source, 40.75, 42.375]]
          : breakdown
            ? [
                [source, 40.75, 42.375],
                [tokyo, 0, 0.5],
                [tokyo, 3.125, 4.75],
                [tokyo, 6.5, 11.375],
                [tokyo, 11.458333, 16.833333],
                [trap, 13.458333, 17.166667],
              ]
            : useOrangeTake
              ? [[source, 23.1, 33.1]]
              : [
                  [40.72, 42.47],
                  [8.53, 11.53],
                  [6.7, 8.45],
                  [40.83, 42.08],
                  [8.96, 11.21],
                ].map(([start, end]) => [source, start, end])
}
function atlasLayout({ projection, breakdown, reprise, finale, beginnings }) {
  const columns = 12
  const rows = projection ? 4 : breakdown ? 36 : beginnings ? 16 : reprise || finale ? 28 : 20
  const layout = projection
    ? 'scale=640:360'
    : [breakdown, reprise, finale, beginnings].some(Boolean)
      ? 'scale=320:180'
      : 'scale=240:136,pad=240:180:0:22'
  return { columns, rows, layout }
}
export async function prepareCleanersReel(options) {
  const { sources, scratch, projection, breakdown, reprise, finale, beginnings, useOrangeTake } =
    options
  const intro = path.join(sources, 'Mighty-Sweepin-Power-Cleaners-V14-EN.mp4')
  const tokyo = path.join(sources, 'Power-Cleaners-Tokyoland-00-20s-Kokoro-EN.mp4')
  const trap = path.join(sources, 'Power-Cleaners-Tokyoland-20-40s-Kokoro-EN.mp4')
  const episode = path.join(
    sources,
    'Mighty-Sweepin-Power-Cleaners-Graffino-Animatique-V5-Kokoro-EN.mp4',
  )
  const finalEpisode = path.join(
    sources,
    'Mighty-Sweepin-Power-Cleaners-Graffino-V5-Final-Kokoro-EN.mp4',
  )
  const screeningReel = projection || breakdown || reprise || finale || beginnings
  const source =
    process.env.METEOR_POWER_CLEANERS_SOURCE ??
    (screeningReel
      ? intro
      : path.join(
          sources,
          `Mighty-Sweepin-Power-Cleaners-00-52.875-${useOrangeTake ? 'V10' : 'V5'}.mp4`,
        ))
  const cuts = reelCuts(options, { source, finalEpisode, episode, tokyo, trap })
  const inputs = cuts.flatMap(([file, start, end]) => {
    assert.ok(existsSync(file), `Power Cleaners reference export is missing: ${file}`)
    return ['-ss', String(start), '-t', String(end - start), '-i', file]
  })
  const reel = path.join(scratch, 'power-cleaners-reel.mp4')
  const atlas = path.join(scratch, 'power-cleaners-atlas.jpg')
  const edit = cuts.flatMap((_, index) => [
    `[${index}:v]scale=1280:720,setsar=1,fps=24,setpts=PTS-STARTPTS[v${index}]`,
    `[${index}:a]aformat=sample_rates=48000:channel_layouts=stereo,asetpts=PTS-STARTPTS[a${index}]`,
  ])
  edit.push(
    cuts.map((_, index) => `[v${index}][a${index}]`).join('') +
      `concat=n=${cuts.length}:v=1:a=1[v][a]`,
  )
  const encode = run('ffmpeg', [
    '-v',
    'error',
    ...inputs,
    '-filter_complex',
    edit.join(';'),
    '-map',
    '[v]',
    '-map',
    '[a]',
    '-r',
    '24',
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-c:a',
    'aac',
    reel,
  ])
  assert.equal((await once(encode, 'close'))[0], 0, 'Power Cleaners excerpts could not be prepared')
  const { columns, rows, layout } = atlasLayout(options)
  const frames = run('ffmpeg', [
    '-v',
    'error',
    '-i',
    reel,
    '-vf',
    `${layout},tile=${columns}x${rows}`,
    '-frames:v',
    '1',
    '-q:v',
    '3',
    atlas,
  ])
  assert.equal((await once(frames, 'close'))[0], 0, 'Power Cleaners frames could not be prepared')
  if (!screeningReel) process.env.METEOR_POWER_CLEANERS_REEL = reel
  return `data:image/jpeg;base64,${(await readFile(atlas)).toString('base64')}`
}
