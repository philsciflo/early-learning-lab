import { Scene, GameObjects } from "phaser";

import {
  WIDTH,
  LEVEL_BACKGROUND_COLOUR,
  SEQUENCE_BUTTON_DIAMETER,
  SEQUENCE_BUTTON_Y,
  SEQUENCE_BUTTON_X,
  SEQUENCE_DEMO_ORDER,
  SEQUENCE_BUTTON_RED,
  SEQUENCE_BUTTON_GREEN,
  SequenceButtonId,
  INK_TEXT,
  PLAYER_ID_DATA_KEY,
  LAST_SCORE_DATA_KEY,
} from "../constants.ts";
import { recordTrial, SequenceTrialData } from "../scoring.ts";
import { createButton, createCircleButton, CircleButton } from "../ui.ts";

const BUTTON_IDS: SequenceButtonId[] = [
  "outerLeft",
  "innerLeft",
  "innerRight",
  "outerRight",
];

function arraysEqual(a: SequenceButtonId[], b: SequenceButtonId[]): boolean {
  return a.length === b.length && a.every((value, i) => value === b[i]);
}

/**
 * Level 2: the child performs the sequence themselves. Same four
 * red-button layout as Level1, but with no demonstration this time -
 * the child taps the buttons in whatever order they choose. Each
 * button's first tap turns it green and is appended to
 * pressedOrder; retapping an already-green button does nothing. Once
 * all four are green the attempt is complete and scored (100 if
 * pressedOrder exactly matches SEQUENCE_DEMO_ORDER, else 0) - but,
 * same facilitator-driven pattern as every other level in this repo,
 * the trial itself is only written to storage when the facilitator
 * presses Back or Continue, not the instant the fourth button turns
 * green.
 */
export class Level2 extends Scene {
  private buttons: Record<SequenceButtonId, CircleButton>;
  private feedbackText: GameObjects.Text;

  private trialStartMs: number;
  private pressedOrder: SequenceButtonId[] = [];
  private lastScore: number | null = null;
  private lastMatchesDemo: boolean | null = null;

  constructor() {
    super("Level2");
  }

  create() {
    this.trialStartMs = Date.now();
    this.pressedOrder = [];
    this.lastScore = null;
    this.lastMatchesDemo = null;

    this.add
      .rectangle(0, 0, WIDTH, this.scale.height, LEVEL_BACKGROUND_COLOUR)
      .setOrigin(0, 0);

    this.add
      .text(WIDTH / 2, 60, "Your turn!", {
        fontFamily: "Fredoka, Arial Black, sans-serif",
        fontSize: 36,
        color: INK_TEXT,
        align: "center",
      })
      .setOrigin(0.5);

    this.add
      .text(WIDTH / 2, 110, "Press the buttons!", {
        fontFamily: "Fredoka, Arial Black, sans-serif",
        fontSize: 24,
        color: INK_TEXT,
        align: "center",
      })
      .setOrigin(0.5);

    this.buttons = {
      outerLeft: this.createSequenceButton("outerLeft"),
      innerLeft: this.createSequenceButton("innerLeft"),
      innerRight: this.createSequenceButton("innerRight"),
      outerRight: this.createSequenceButton("outerRight"),
    };

    this.feedbackText = this.add
      .text(WIDTH / 2, SEQUENCE_BUTTON_Y + 160, "", {
        fontFamily: "Fredoka, Arial Black, sans-serif",
        fontSize: 26,
        color: INK_TEXT,
        align: "center",
      })
      .setOrigin(0.5);

    this.createFacilitatorButtons();
  }

  private createSequenceButton(id: SequenceButtonId): CircleButton {
    const button = createCircleButton(
      this,
      SEQUENCE_BUTTON_X[id],
      SEQUENCE_BUTTON_Y,
      "",
      {
        variant: "muted",
        diameter: SEQUENCE_BUTTON_DIAMETER,
        paletteOverride: SEQUENCE_BUTTON_RED,
      },
    );
    button.hitArea.on("pointerdown", () => this.handlePress(id));
    return button;
  }

  /** The child's tap: ignored if this button is already green, or
   * finishes the attempt with a score if it's the fourth distinct
   * button pressed. */
  private handlePress(id: SequenceButtonId) {
    if (this.pressedOrder.includes(id)) {
      return;
    }

    const button = this.buttons[id];
    button.setPalette(SEQUENCE_BUTTON_GREEN);
    button.playPressAnimation();
    this.pressedOrder.push(id);

    if (this.pressedOrder.length === BUTTON_IDS.length) {
      const matches = arraysEqual(this.pressedOrder, SEQUENCE_DEMO_ORDER);
      this.lastMatchesDemo = matches;
      this.lastScore = matches ? 100 : 0;
      this.feedbackText.setText(
        matches
          ? "Great job! That's the right order."
          : "All done! That was a different order.",
      );
    }
  }

  /** Facilitator controls, same top-left/top-right convention as every
   * other level in this repo. Back returns to Level1 (the
   * demonstration); Continue moves on to GameOver. */
  private createFacilitatorButtons() {
    const back = createButton(this, 24, 24, "← Back", {
      variant: "secondary",
      height: 48,
      fontSize: 20,
      origin: [0, 0],
    });
    back.hitArea.on("pointerdown", () => {
      this.finishTrial(true);
      this.scene.start("Level1");
    });

    const continueButton = createButton(this, WIDTH - 24, 24, "Continue →", {
      variant: "secondary",
      height: 48,
      fontSize: 20,
      origin: [1, 0],
    });
    continueButton.hitArea.on("pointerdown", () => {
      this.finishTrial(this.pressedOrder.length < BUTTON_IDS.length);
      this.registry.set(LAST_SCORE_DATA_KEY, this.lastScore);
      this.scene.start("GameOver");
    });
  }

  private finishTrial(endedByFacilitator: boolean) {
    const playerId = this.registry.get(PLAYER_ID_DATA_KEY) as
      | string
      | undefined;
    if (!playerId) {
      // Scene started directly, skipping the login screen (e.g. during
      // development) - nothing to attach this trial to.
      return;
    }

    const trial: SequenceTrialData = {
      level: "Level2",
      startTime: new Date(this.trialStartMs).toISOString(),
      trialDurationMs: Date.now() - this.trialStartMs,
      endedByFacilitator,
      score: this.lastScore,
      sequenceButtonOrder: this.pressedOrder,
      sequenceMatchesDemo: this.lastMatchesDemo,
    };

    recordTrial(playerId, trial);
  }
}
