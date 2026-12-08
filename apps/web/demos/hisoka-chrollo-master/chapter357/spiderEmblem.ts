import { paintedPlane, paintedTexture } from './setDecor'

function stroke(
  ctx: CanvasRenderingContext2D,
  path: string,
  { colour, width }: { colour: string; width: number },
) {
  ctx.strokeStyle = colour
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(path))
}

function fill(ctx: CanvasRenderingContext2D, path: string, colour: string) {
  ctx.fillStyle = colour
  ctx.fill(new Path2D(path))
}

function smokedGround(ctx: CanvasRenderingContext2D) {
  const tone = ctx.createRadialGradient(600, 326, 14, 600, 326, 620)
  tone.addColorStop(0, '#a18b89')
  tone.addColorStop(0.52, '#60464d')
  tone.addColorStop(1, '#211b25')
  ctx.fillStyle = tone
  ctx.fillRect(0, 0, 1200, 675)
  ctx.save()
  ctx.globalAlpha = 0.19
  for (let i = 0; i < 320; i++) {
    const x = ((i * 173) % 1240) - 20,
      y = ((i * 97) % 700) - 12
    stroke(ctx, `M${x} ${y} l${11 + (i % 35)} ${-12 - (i % 29)}`, {
      colour: i % 5 ? '#291e24' : '#dac4ad',
      width: 0.55 + (i % 4) * 0.25,
    })
  }
  ctx.restore()
}

function legs(ctx: CanvasRenderingContext2D) {
  const paths = [
    'M560 372 L491 361 433 323 362 289 320 283 264 265 217 238',
    'M553 386 L487 389 433 370 385 407 337 421 311 454 282 469',
    'M554 405 L491 423 464 452 416 478 385 520 356 538',
    'M565 422 L515 448 487 484 461 540 441 554 433 582',
    'M576 436 L545 467 522 514 497 538 490 579',
    'M638 369 L700 354 755 310 804 286 865 272 918 259 982 235',
    'M650 388 L722 378 753 397 809 416 844 458 879 483',
    'M649 407 L717 429 748 451 807 481 832 516 864 534',
    'M639 422 L686 455 717 481 755 536 768 561',
    'M627 432 L654 469 679 503 698 553 724 573',
  ]
  paths.forEach((path, i) =>
    stroke(ctx, path, { colour: '#171219', width: i % 5 === 0 ? 14 : 9 - (i % 5) }),
  )
  fill(
    ctx,
    'M488 352 C433 308 372 298 323 284 C292 268 257 266 217 238 C244 288 287 302 336 309 C388 315 452 333 488 352Z',
    '#e7d8cb',
  )
  fill(
    ctx,
    'M707 351 C742 322 795 295 848 284 C897 275 942 263 977 240 C948 282 913 296 860 309 C799 315 747 329 707 351Z',
    '#e7d8cb',
  )
}

function skull(ctx: CanvasRenderingContext2D) {
  const ink = '#100e14',
    bone = '#f4e9dc'
  fill(
    ctx,
    'M558 358 C537 368 532 395 547 421 C557 443 586 455 611 450 C645 448 667 433 669 405 C674 378 650 356 630 354Z',
    ink,
  )
  fill(
    ctx,
    'M594 187 C550 190 515 223 514 273 C513 325 539 348 562 366 C582 380 617 382 638 364 C662 346 687 310 688 274 C689 226 654 185 608 186Z',
    ink,
  )
  fill(
    ctx,
    'M581 227 C562 221 542 243 537 261 C531 281 543 292 557 292 C576 292 589 269 592 250 C594 238 591 230 581 227Z',
    bone,
  )
  fill(
    ctx,
    'M619 229 C637 217 659 240 667 259 C675 279 663 291 649 293 C633 294 618 274 612 258 C607 246 611 234 619 229Z',
    bone,
  )
  fill(
    ctx,
    'M602 276 C598 294 583 309 578 323 C590 320 596 311 601 302 C605 311 615 320 625 321 C624 307 610 296 605 276Z',
    bone,
  )
}

export function makeSkullSpider() {
  const texture = paintedTexture([1200, 675], (ctx) => {
    smokedGround(ctx)
    legs(ctx)
    skull(ctx)
  })
  return paintedPlane([5.7, 3.21], [0, 1.42, 0.015], texture)
}
