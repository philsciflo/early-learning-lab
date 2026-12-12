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
  SEQUENCE_DEMO_MOVE_MS,
  SEQUENCE_DEMO_PRESS_MS,
  SEQUENCE_DEMO_HOLD_MS,
  SEQUENCE_DEMO_START_DELAY_MS,
  SequenceButtonId,
  INK_COLOUR,
  INK_TEXT,
} from "../constants.ts";
import { createButton, createCircleButton, CircleButton } from "../ui.ts";

// The finger's resting "touch" height sits a little above the bottom
// edge of a button, so the tip visually overlaps the dome rather than
// floating above it - see drawFinger()'s doc comment for the shape
// this measures against.
const FINGER_WIDTH = 34;
const FINGER_HEIGHT = 108;
const FINGER_TOUCH_Y = SEQUENCE_BUTTON_Y - SEQUENCE_BUTTON_DIAMETER / 2 + 8;
const FINGER_HOVER_Y = FINGER_TOUCH_Y - 60;
const FINGER_START_Y = SEQUENCE_BUTTON_Y - 220;
const FINGER_SKIN_COLOUR = 0xffc98b;
const FINGER_SKIN_SHADE = 0xe8a662;

/** Draws a simple pointing-finger glyph with Phaser Graphics - a
 * tapered column with a rounded fingertip at the bottom (the "action
 * point", at local (0, 0)), a knuckle crease, a fingernail hint near
 * the tip, and a soft highlight down one side - reading clearly as a
 * fingertip even at a glance, which is all Level1's demonstration
 * needs. There's no existing finger/pointer asset anywhere in this
 * repo to reuse. */
function drawFinger(scene: Scene): GameObjects.Container {
  const g = scene.add.graphics();
  const w = FINGER_WIDTH;
  const h = FINGER_HEIGHT;
  const radius = { tl: 10, tr: 10, bl: w / 2, br: w / 2 };

  // Soft contact shadow, drawn first so the finger sits on top of it.
  g.fillStyle(0x000000, 0.18);
  g.fillEllipse(0, 6, w * 1.3, w * 0.55);

  g.fillStyle(FINGER_SKIN_COLOUR, 1);
  g.fillRoundedRect(-w / 2, -h, w, h, radius);
  g.lineStyle(3, INK_COLOUR, 1);
  g.strokeRoundedRect(-w / 2, -h, w, h, radius);

  // Knuckle crease, about a third of the way up the shaft.
  g.lineStyle(2, FINGER_SKIN_SHADE, 0.8);
  g.lineBetween(-w / 2 + 5, -h * 0.35, w / 2 - 5, -h * 0.35);

  // Fingernail hint near the tip.
  g.fillStyle(0xffe6cc, 0.9);
  g.fillEllipse(0, -h * 0.12, w * 0.42, h * 0.16);

  // Glossy highlight down one side.
  g.fillStyle(0xffffff, 0.25);
  g.fillEllipse(-w * 0.2, -h * 0.62, w * 0.3, h * 0.46);

  return scene.add.container(WIDTH / 2, FINGER_START_Y, [g]);
}

/**
 * Level 1: a pure demonstration, no child input. Four round buttons
 * (outer-left, inner-left, inner-right, outer-right - symmetric about
 * the horizontal centre) start solid red. A finger icon moves to each
 * button in SEQUENCE_DEMO_ORDER (outer-left, outer-right, inner-left,
 * inner-right) and "presses" it, turning it green, before moving on to
 * the next. Level2 is where the child performs the same sequence
 * themselves.
 */
export class Level1 extends Scene {
  private buttons: Record<SequenceButtonId, CircleButton>;
  private finger: GameObjects.Container;

  constructor() {
    super("Level1");
  }

  create() {
    this.add
      .rectangle(0, 0, WIDTH, this.scale.height, LEVEL_BACKGROUND_COLOUR)
      .setOrigin(0, 0);

    this.add
      .text(WIDTH / 2, 60, "Watch the sequence!", {
        fontFamily: "Fredoka, Arial Black, sans-serif",
        fontSize: 36,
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

    this.finger = drawFinger(this);

    this.createFacilitatorButtons();

    this.time.delayedCall(SEQUENCE_DEMO_START_DELAY_MS, () =>
      this.runDemoStep(0),
    );
  }

  private createSequenceButton(id: SequenceButtonId): CircleButton {
    return createCircleButton(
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
  }

  /** Steps through SEQUENCE_DEMO_ORDER: move the finger above the next
   * button, descend to press it (turning it green, with the button's
   * own press animation plus a matching squash on the finger), hold
   * briefly, then move on. Recurses until every button has been
   * pressed. */
  private runDemoStep(index: number) {
    if (index >= SEQUENCE_DEMO_ORDER.length) {
      return;
    }

    const id = SEQUENCE_DEMO_ORDER[index];
    const targetX = SEQUENCE_BUTTON_X[id];

    this.tweens.add({
      targets: this.finger,
      x: targetX,
      y: FINGER_HOVER_Y,
      duration: SEQUENCE_DEMO_MOVE_MS,
      ease: "Sine.easeInOut",
      onComplete: () => this.pressDemoButton(id, index),
    });
  }

  private pressDemoButton(id: SequenceButtonId, index: number) {
    const button = this.buttons[id];

    this.tweens.add({
      targets: this.finger,
      y: FINGER_TOUCH_Y,
      scaleY: 0.88,
      duration: SEQUENCE_DEMO_PRESS_MS,
      ease: "Sine.easeOut",
      yoyo: true,
      onYoyo: () => {
        button.setPalette(SEQUENCE_BUTTON_GREEN);
        button.playPressAnimation();
      },
      onComplete: () => {
        this.tweens.add({
          targets: this.finger,
          y: FINGER_HOVER_Y,
          duration: SEQUENCE_DEMO_PRESS_MS,
          ease: "Sine.easeOut",
          onComplete: () => {
            this.time.delayedCall(SEQUENCE_DEMO_HOLD_MS, () =>
              this.runDemoStep(index + 1),
            );
          },
        });
      },
    });
  }

  /** Facilitator controls, same top-left/top-right convention as every
   * other level in this repo. Back returns to MainMenu; Continue moves
   * on to Level2 (where the child performs the sequence). Level1 is a
   * pure demonstration with nothing to score, so neither button
   * records a trial. */
  private createFacilitatorButtons() {
    const back = createButton(this, 24, 24, "← Back", {
      variant: "secondary",
      height: 48,
      fontSize: 20,
      origin: [0, 0],
    });
    back.hitArea.on("pointerdown", () => {
      this.scene.start("MainMenu");
    });

    const continueButton = createButton(this, WIDTH - 24, 24, "Continue →", {
      variant: "secondary",
      height: 48,
      fontSize: 20,
      origin: [1, 0],
    });
    continueButton.hitArea.on("pointerdown", () => {
      this.scene.start("Level2");
    });
  }
}
