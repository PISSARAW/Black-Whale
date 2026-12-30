import cards from './art/cards.webp'
import chain from './art/chain.webp'
import clock from './art/clock.webp'
import crown from './art/crown.webp'
import door from './art/door.webp'
import eye from './art/eye.webp'
import hall from './art/hall.webp'
import moon from './art/moon.webp'
import ship from './art/ship.webp'
import suite from './art/suite.webp'
import troupe from './art/troupe.webp'

const illustrations: Record<number, string> = {
  359: ship,
  360: door,
  361: eye,
  362: crown,
  363: hall,
  364: door,
  365: chain,
  366: hall,
  367: clock,
  368: eye,
  369: chain,
  370: door,
  371: eye,
  372: hall,
  373: crown,
  374: clock,
  375: hall,
  376: crown,
  377: moon,
  378: cards,
  379: troupe,
  380: hall,
  381: clock,
  382: crown,
  383: moon,
  384: troupe,
  385: eye,
  386: hall,
  387: clock,
  388: chain,
  389: crown,
  390: cards,
  391: hall,
  392: eye,
  393: troupe,
  394: suite,
  395: troupe,
  396: moon,
  397: troupe,
  398: hall,
  399: suite,
  400: troupe,
  401: moon,
  402: crown,
  403: clock,
  404: ship,
  405: cards,
  406: troupe,
  407: cards,
  408: eye,
  409: cards,
  410: chain,
  411: clock,
  412: hall,
  413: door,
  414: moon,
  415: cards,
  416: crown,
  417: hall,
  418: crown,
  419: eye,
  420: cards,
}

export function chapterArt(number: number) {
  return illustrations[number] ?? ship
}
