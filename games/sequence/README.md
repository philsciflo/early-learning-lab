# Sequence

A Phaser 3 + TypeScript + Vite game for sequence-memory research tasks, built
from the [`count-to-ten`](../count-to-ten) scaffold and following the
conventions established by [`tiro`](../tiro), [`magic-cups`](../magic-cups),
[`whaka-ahua`](../whaka-ahua), [`letters-salad`](../letters-salad), and
[`count-to-ten`](../count-to-ten) (its primary structural reference).

Unlike the other games in this repo, Sequence uses a clean neutral grey theme
instead of a warm cream/peach one (see `MENU_BACKGROUND_COLOUR` /
`LEVEL_BACKGROUND_COLOUR` in `src/constants.ts`).

**Level1**: a pure demonstration (no child input) - four round buttons, two on
each side of the horizontal centre (outer-left, inner-left, inner-right,
outer-right), all start red. A hand-drawn finger icon (`drawFinger()` in
`Level1.ts` - there's no finger/pointer asset elsewhere in this repo) presses
each one in turn (outer-left, outer-right, inner-left, inner-right), turning
it green.

**Level2**: the child performs the same layout themselves in whatever order
they choose. Each button's first tap turns it green and is recorded; once all
four are green the attempt is scored 100/0 depending on whether the order
exactly matches Level1's demonstrated order. GameOver is reused unchanged.

## Available Commands

| Command        | Description                                    |
| -------------- | ----------------------------------------------- |
| `yarn install` | Install project dependencies                   |
| `yarn dev`     | Launch a development web server                |
| `yarn build`   | Create a production build in the `docs` folder |

The local development server runs on [localhost](http://localhost:8080) by default.

## Project Structure

- `index.html` - A basic HTML page to contain the game.
- `src/main.ts` - The main entry point: game configuration and scene list.
- `src/constants.ts` - Shared dimensions, colours, button layout, and data keys.
- `src/ui.ts` - The shared `createButton()`/`createCircleButton()` helpers, plus
  `downloadCanvasSnapshot()` for capturing the actual rendered game canvas.
  `createCircleButton()` here additionally returns `setPalette()` (recolour a
  button after creation) and `playPressAnimation()` (trigger the press "pop"
  without a real pointer event) - both needed by Level1's scripted demo.
- `src/scoring.ts` - LocalStorage-backed trial data recording and export.
  `TrialData` is currently just `SequenceTrialData`, covering Level2.
- `src/scenes/` - The Phaser Scenes (`MainMenu`, `Level1`, `Level2`, `GameOver`).
- `public/style.css` - Page layout and the small-screen notice.
- `public/assets` - Static assets used by the game.
