import type { AnswerCard, QuestionCard } from '@black-whale/ability-modules'

/**
 * Every face the table can show: her seven questions, and your five answers.
 *
 * The panel draws cards and the scene lays them on the wood, and both need to
 * name a face without either owning the list — so it is named here, where the
 * colours already are.
 */
export type CardFace = AnswerCard | QuestionCard

/**
 * Texture Surprise's pink, the one the registry publishes Hisoka's layer in.
 *
 * What the technique makes is a surface and nothing else — the card underneath
 * is whatever it was — so the forged card wears the aura that made it rather
 * than a mark cut into it. It is drawn for the person who forged it, which is
 * the truth of the technique too: the layer is yours, and the only thing that
 * takes it off you is a touch.
 */
export const FORGED_AURA = 0xd98fc4
