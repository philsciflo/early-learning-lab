export const WIDTH = 1152;
export const HEIGHT = 768;
export const HALF_WIDTH = WIDTH / 2;
export const HALF_HEIGHT = HEIGHT / 2;

// Data tracking (see scoring.ts)
export const GAME_SCORE_DATA_KEY = "sequence-data";
export const PLAYER_ID_DATA_KEY = "playerId";
// Set by Level2 just before navigating to GameOver, so GameOver can show
// the result without re-deriving it or threading it through scene.start's
// (untyped) data argument.
export const LAST_SCORE_DATA_KEY = "lastScore";

// Shared "ink" colour used everywhere the UI needs text/strokes with
// enough contrast against the clean grey backgrounds below.
export const INK_COLOUR = 0x3a3a3f;
export const INK_TEXT = "#3a3a3f";

// Explicit user request: a clean neutral grey theme for this game,
// deviating from the warm cream/peach backgrounds the other games in
// this repo use. Kept neutral (not blue- or warm-tinted) on both
// screens - MainMenu gets a very slightly lighter shade than the level
// screens purely so the two are visually distinguishable, same
// light-backdrop/darker-level-background relationship as the other
// games (eg count-to-ten's MENU/LEVEL_BACKGROUND_COLOUR pair).
export const MENU_BACKGROUND_COLOUR = 0xeeeeee;
export const LEVEL_BACKGROUND_COLOUR = 0xe8e8ea;

// Level1 (demonstration) / Level2 (child performs): four round buttons
// on one horizontal axis, centred in the game area. Two sit left of
// centre (outer-left further out, inner-left closer in), two sit right
// of centre (inner-right closer in, outer-right further out) -
// symmetric about HALF_WIDTH. INNER_GAP/OUTER_GAP are each button
// centre's horizontal distance from HALF_WIDTH.
export type SequenceButtonId =
  | "outerLeft"
  | "innerLeft"
  | "innerRight"
  | "outerRight";

export const SEQUENCE_BUTTON_DIAMETER = 150;
export const SEQUENCE_BUTTON_Y = HALF_HEIGHT + 60;
export const SEQUENCE_INNER_GAP = 140;
export const SEQUENCE_OUTER_GAP = 340;

export const SEQUENCE_BUTTON_X: Record<SequenceButtonId, number> = {
  outerLeft: HALF_WIDTH - SEQUENCE_OUTER_GAP,
  innerLeft: HALF_WIDTH - SEQUENCE_INNER_GAP,
  innerRight: HALF_WIDTH + SEQUENCE_INNER_GAP,
  outerRight: HALF_WIDTH + SEQUENCE_OUTER_GAP,
};

// The order Level1 demonstrates (and Level2 checks the child's taps
// against) - outer-left, outer-right, inner-left, inner-right.
export const SEQUENCE_DEMO_ORDER: SequenceButtonId[] = [
  "outerLeft",
  "outerRight",
  "innerLeft",
  "innerRight",
];

// Solid, flat colours (no variant palette) for the four sequence
// buttons - red at rest, green once pressed in both Level1's
// demonstration and Level2's child-performed trial.
export const SEQUENCE_BUTTON_RED = {
  fill: 0xe64545,
  hoverFill: 0xee6b6b,
  stroke: 0xa83333,
};
export const SEQUENCE_BUTTON_GREEN = {
  fill: 0x3fae53,
  hoverFill: 0x5fcf72,
  stroke: 0x2c7d3c,
};

// Level1's demonstration finger/pointer: pause between each "press" so
// the sequence reads clearly one step at a time, plus the press-tween
// timings themselves.
export const SEQUENCE_DEMO_MOVE_MS = 650;
export const SEQUENCE_DEMO_PRESS_MS = 180;
export const SEQUENCE_DEMO_HOLD_MS = 450;
export const SEQUENCE_DEMO_START_DELAY_MS = 500;
