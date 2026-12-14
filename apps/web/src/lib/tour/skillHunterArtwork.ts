import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { paintOwnerPortrait } from './skillHunterPortraits'

export const SKILL_HUNTER_COVER = 0x271c23
export const SKILL_HUNTER_PAPER = 0xe7d9ad

/** Draw the segmented hand and dark title panel from the book's anime design. */
export function paintSkillHunterCover(brush: CanvasRenderingContext2D) {
  const hide = brush.createLinearGradient(0, 0, 384, 564)
  hide.addColorStop(0, '#7b2636')
  hide.addColorStop(0.55, '#5e1727')
  hide.addColorStop(1, '#3c1420')
  brush.fillStyle = '#231820'
  brush.fillRect(0, 0, 384, 564)
  brush.fillStyle = hide
  brush.fillRect(13, 11, 358, 542)
  brush.fillStyle = '#211e25'
  brush.fillRect(38, 101, 308, 141)
  brush.lineWidth = 3
  brush.strokeStyle = '#bfa886'
  brush.strokeRect(38, 101, 308, 141)
  brush.lineWidth = 5
  brush.strokeStyle = '#95834b'
  brush.stroke(
    new Path2D(
      'M66 207 Q118 173 121 130 M93 139 Q131 146 155 201 M165 132 Q194 158 177 205 ' +
        'M188 186 Q205 160 219 154 Q210 192 245 207 M248 120 Q253 160 286 164 ' +
        'M273 136 Q300 144 322 176 M274 199 Q293 173 321 193',
    ),
  )
  brush.strokeStyle = '#2c1a21'
  brush.stroke(
    new Path2D(
      'M51 78 L62 39 L76 53 L69 76 M86 39 L93 76 L108 46 L115 79 M125 77 L137 36 L151 64 ' +
        'M168 41 L186 74 L200 40 M222 76 L226 42 L243 55 L251 39 L261 78 ' +
        'M280 42 L285 76 L307 50 L317 77 M334 46 L338 73',
    ),
  )
  const palm = [
    'M142 423 Q114 406 102 433 Q92 470 119 503 L160 513 L175 465 Z',
    'M181 436 Q205 445 216 423 L240 442 L222 501 L183 511 L169 490 Z',
    'M164 397 L150 368 L172 349 L199 357 L216 385 L197 416 Z',
    'M226 373 Q258 349 265 377 L253 422 L233 436 L216 408 Z',
    'M101 415 L80 387 L92 360 L113 365 L133 391 L124 417 Z',
    'M100 344 L79 315 L89 287 L103 293 L118 321 L113 345 Z',
    'M136 354 L125 320 L136 294 L153 310 L162 336 Z',
    'M117 281 L103 251 L110 222 L126 210 L137 231 L131 265 Z',
    'M155 284 L145 245 L155 212 L175 209 L181 239 L171 271 Z',
    'M185 335 L179 299 L194 274 L211 293 L206 327 Z',
    'M206 266 L202 231 L216 202 L231 217 L229 246 Z',
    'M232 351 L222 319 L240 290 L255 316 L249 343 Z',
    'M249 284 L248 250 L264 222 L276 242 L269 270 Z',
    'M269 353 L281 318 L302 303 L315 319 L301 344 L285 365 Z',
  ]
  brush.fillStyle = '#e8dfc7'
  for (const shape of palm) brush.fill(new Path2D(shape))
}

export function paintSkillHunterPage(
  brush: CanvasRenderingContext2D,
  label: string,
  page: HatsuInteractionKind | '',
) {
  const paper = brush.createLinearGradient(0, 0, 384, 564)
  paper.addColorStop(0, '#f0e9ce')
  paper.addColorStop(1, '#d7c698')
  brush.fillStyle = paper
  brush.fillRect(0, 0, 384, 564)
  brush.fillStyle = '#3a302a'
  brush.textAlign = 'center'
  brush.font = 'bold 28px Georgia'
  if (label) brush.fillText(label, 192, 65, 305)
  brush.save()
  brush.globalAlpha = 0.43
  brush.font = '17px Georgia'
  brush.textAlign = 'left'
  const script = ['◇ ∧ ▹ · ⊙ ◂ ◇ ∧ ◇ · ∧ ▹ ◂', '▹ ◇ · ∧ ◂ ⊙ ▹ ∧ ◇ ▹ · ◂', '◂ ∧ ◂ ◇ ∧ · ◇ ▹ ∧ ◂ ◇ ·']
  for (let row = 0; row < 3; row++) brush.fillText(script[row], 43, 107 + row * 22)
  for (let row = 0; row < 5; row++) brush.fillText(script[row % 3], 43, 393 + row * 24)
  brush.restore()
  if (page) paintOwnerPortrait(brush, page)
}
