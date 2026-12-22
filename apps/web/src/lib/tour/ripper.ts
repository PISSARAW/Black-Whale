// Chapter 226 shows fifteen rotations and Phinks says fewer would have
// sufficed. Breaking scenery at that value is a Tour balance choice.
export const RIPPER_ANT_TURNS = 15

/**
 * How far the blow throws what it lands on, in metres.
 *
 * Three for the arm alone and four more for each turn wound into it. Linear
 * because the walk has to put the solid *somewhere* and a distance is not a
 * claim about damage — the claim about damage is `ripperShatters`, and it has
 * one threshold rather than a slope.
 */
export const ripperReach = (turns: number): number => 3 + turns * 4

/** Whether this winding breaks what it hits, in the walk. */
export const ripperShatters = (turns: number): boolean => turns >= RIPPER_ANT_TURNS

/**
 * Whether there is anything to release.
 *
 * The refusal its bearer states himself: the calibration is the weak point, and
 * an arm that has not been turned has nothing in it to let go of. The walk
 * shows the condition rather than swallowing the key, because "you have to wind
 * it first" is a fact about Ripper Cyclotron and silence is not.
 */
export const ripperIsCharged = (turns: number): boolean => turns > 0
