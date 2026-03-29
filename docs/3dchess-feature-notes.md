# 3dchess Feature Notes

This document summarizes how the `~/Play/3dchess` project implements the three features shown in our slide images:

- `move_highlight`: move selection, legal-move highlight, and move animation
- `3d`: GLB-based 3D assets plus compressed loading/caching
- `w2`: move history window for recording chess notation

## Project Context

`3dchess` is a Vue 3 + Three.js web project. For the chess board, the main integration point is `src/components/ChessScene.vue`, which wires together:

- 3D scene setup
- GLB model loading
- click/hover move interaction
- piece animation
- move-history UI

Key entry points:

- `/home/harry/Play/3dchess/src/components/ChessScene.vue:3`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:31`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:69`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:124`

## 1. `move_highlight`: Selection Highlight and Move Animation

This feature is implemented in two layers:

- move interaction and legal-move highlight
- actual piece animation after a valid move is committed

### 1.1 Highlight shape factory

The visual highlight meshes are created in `highlightFactory.ts`.

Relevant code:

- `/home/harry/Play/3dchess/src/components/chessscene/highlightFactory.ts:4`
- `/home/harry/Play/3dchess/src/components/chessscene/highlightFactory.ts:25`

What it does:

- `createRingIndicator(...)` creates the selected-square ring with `THREE.RingGeometry`
- `createDotIndicator(...)` creates legal-move dots with `THREE.CircleGeometry`
- both meshes are rotated flat onto the board and positioned by square id

### 1.2 Click selection, legal moves, hover emphasis

The interaction logic lives in `useMoveInteraction.ts`.

Relevant code:

- `/home/harry/Play/3dchess/src/components/chessscene/useMoveInteraction.ts:24`
- `/home/harry/Play/3dchess/src/components/chessscene/useMoveInteraction.ts:57`
- `/home/harry/Play/3dchess/src/components/chessscene/useMoveInteraction.ts:100`
- `/home/harry/Play/3dchess/src/components/chessscene/useMoveInteraction.ts:141`
- `/home/harry/Play/3dchess/src/components/chessscene/useMoveInteraction.ts:164`
- `/home/harry/Play/3dchess/src/components/chessscene/useMoveInteraction.ts:221`

Implementation details:

- `handleNewSelection(...)` checks the clicked square against the current board state and only allows selecting a piece whose color matches `gameLogic.getTurn()`.
- `gameLogic.getLegalMoves(squareId)` is called to get all destination squares.
- `showSelectionHighlights(...)` draws:
  - a green ring on the selected square
  - blue dots on all legal destination squares
- GSAP is used to animate both the ring and the dots with repeating pulse effects.
- `onMouseMove(...)` detects when the cursor hovers over one of the legal squares and temporarily changes the dot to a brighter white, increases opacity, and scales it up.
- `resetSquareHighlights(...)` cleans up the meshes and disposes geometry/materials when selection changes.

### 1.3 Applying the move and animating the piece

The actual move animation is handled by `usePieceAnimation.ts`, then called from `ChessScene.vue`.

Relevant code:

- `/home/harry/Play/3dchess/src/components/chessscene/usePieceAnimation.ts:22`
- `/home/harry/Play/3dchess/src/components/chessscene/usePieceAnimation.ts:45`
- `/home/harry/Play/3dchess/src/components/chessscene/usePieceAnimation.ts:73`
- `/home/harry/Play/3dchess/src/components/chessscene/usePieceAnimation.ts:92`
- `/home/harry/Play/3dchess/src/components/chessscene/usePieceAnimation.ts:102`
- `/home/harry/Play/3dchess/src/components/chessscene/usePieceAnimation.ts:119`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:958`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:966`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:1024`

Implementation details:

- `animateMove(move)` branches by move type:
  - capture: captured piece is thrown into the graveyard area with a lifted arc
  - castling: king slides first, rook follows with a delayed jump
  - knight: uses `animateJump(...)`
  - normal move: uses `animateSlide(...)`
- all movement uses GSAP to animate `mesh.position`
- `updatePieceMap(...)` keeps the board-square-to-mesh mapping in sync with the new square
- `ChessScene.vue` calls `applySuccessfulMove(move)`, which runs:
  - `animateMove(move)`
  - `syncMoveHistory()`
  - turn-change emit

In practice, this means the user sees both:

- a pre-move highlight layer for selection and target squares
- a post-confirmation animation layer for the piece itself

## 2. `3d`: GLB Models and Compressed Loading

This feature is mainly implemented by:

- GLB asset imports inside `ChessScene.vue`
- the reusable `AssetManager`
- deployment cache headers in `vercel.json`

### 2.1 GLB assets are imported as URLs

Relevant code:

- `/home/harry/Play/3dchess/src/components/ChessScene.vue:69`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:70`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:81`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:217`

What it shows:

- the board and every chess piece model are `.glb` assets
- they are imported with Vite’s `?url` pattern, then passed to the loader
- scene initialization awaits each model template load before building the rendered board state

Asset examples:

- `/home/harry/Play/3dchess/src/assets/Board.glb`
- `/home/harry/Play/3dchess/src/assets/bp.glb`
- `/home/harry/Play/3dchess/src/assets/wk.glb`

### 2.2 Runtime compressed loading uses `GLTFLoader` + `DRACOLoader`

Relevant code:

- `/home/harry/Play/3dchess/src/utils/AssetManager.ts:11`
- `/home/harry/Play/3dchess/src/utils/AssetManager.ts:14`
- `/home/harry/Play/3dchess/src/utils/AssetManager.ts:18`
- `/home/harry/Play/3dchess/src/utils/AssetManager.ts:34`
- `/home/harry/Play/3dchess/src/utils/AssetManager.ts:60`

Implementation details:

- `AssetManager` creates a `GLTFLoader`
- it also creates a `DRACOLoader` and points it at `/draco/`
- `this.loader.setDRACOLoader(this.dracoLoader)` enables Draco decoding during model load
- loaded scenes are cached in a static `Map`
- in-flight requests are deduplicated with `pendingLoads`
- every returned model is cloned so multiple pieces can reuse the same loaded template safely

This is the core of the “compressed load” story in the current codebase.

### 2.3 Deployment configuration is optimized for model delivery

Relevant code:

- `/home/harry/Play/3dchess/vercel.json:4`
- `/home/harry/Play/3dchess/vercel.json:13`
- `/home/harry/Play/3dchess/vercel.json:31`

What it does:

- sets long-lived immutable cache headers for `.glb` and `.ktx2` files
- also caches the Draco decoder payload under `/draco/`

### 2.4 Tooling evidence for asset compression workflow

Relevant code:

- `/home/harry/Play/3dchess/package.json:20`
- `/home/harry/Play/3dchess/package.json:24`
- `/home/harry/Play/3dchess/package.json:25`

The project includes these dev dependencies:

- `@gltf-transform/cli`
- `draco3dgltf`
- `meshoptimizer`

Inference from the repo:

- the runtime code definitely uses GLB + Draco decoding
- the dev dependencies strongly suggest an offline optimization pipeline for model compression/export
- I did not find a checked-in build script in the scanned files that automates that pipeline end-to-end, so this part is best described as “tooling prepared for model optimization,” not as a confirmed scripted workflow

## 3. `w2`: Move History Window and Chess Notation Record

This feature is split into three parts:

- chess history source from `chess.js`
- transformation into panel rows
- fixed-position UI panel rendering

### 3.1 Game logic exposes verbose move history

Relevant code:

- `/home/harry/Play/3dchess/src/logic/GameLogic.ts:18`
- `/home/harry/Play/3dchess/src/logic/GameLogic.ts:26`
- `/home/harry/Play/3dchess/src/logic/GameLogic.ts:46`

Implementation details:

- the chess engine is `chess.js`
- `makeMove(...)` commits moves into the engine state
- `undoMove()` and `resetGame()` support history controls
- `getHistory()` returns `this.game.history({ verbose: true })`

Because the history is verbose, later layers can read SAN notation and other move metadata.

### 3.2 History rows are derived for UI display

Relevant code:

- `/home/harry/Play/3dchess/src/components/chessscene/useMoveHistory.ts:6`
- `/home/harry/Play/3dchess/src/components/chessscene/useMoveHistory.ts:11`
- `/home/harry/Play/3dchess/src/components/chessscene/useMoveHistory.ts:16`

Implementation details:

- `syncMoveHistory()` pulls the latest move list from `gameLogic.getHistory()`
- it reads `san` from each move
- it groups every two plies into one row:
  - `white`
  - `black`
- it also exposes `canUndo`, which becomes the disabled/enabled state for the undo button

So the history window is not storing its own copy of chess logic. It is a UI-oriented view derived from the authoritative game engine history.

### 3.3 The window UI renders a notation list plus controls

Relevant code:

- `/home/harry/Play/3dchess/src/components/chessscene/MoveHistoryPanel.vue:2`
- `/home/harry/Play/3dchess/src/components/chessscene/MoveHistoryPanel.vue:6`
- `/home/harry/Play/3dchess/src/components/chessscene/MoveHistoryPanel.vue:12`
- `/home/harry/Play/3dchess/src/components/chessscene/MoveHistoryPanel.vue:32`
- `/home/harry/Play/3dchess/src/components/chessscene/MoveHistoryPanel.vue:55`
- `/home/harry/Play/3dchess/src/components/chessscene/MoveHistoryPanel.vue:101`

Implementation details:

- the panel is absolutely positioned on the left side of the scene
- it shows:
  - move number
  - white SAN
  - black SAN
- it has scrollable history content
- it exposes `Undo` and `Restart` actions through Vue emits

### 3.4 `ChessScene.vue` keeps the panel synchronized

Relevant code:

- `/home/harry/Play/3dchess/src/components/ChessScene.vue:3`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:126`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:232`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:238`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:253`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue:966`

Synchronization points:

- initial scene setup calls `syncMoveHistory()`
- `handleUndo()` rebuilds pieces and resyncs history
- `handleRestart()` resets the engine and resyncs history
- `applySuccessfulMove()` resyncs history after every valid move

This is why the history window always reflects the actual on-board state.

## Suggested Slide Mapping

If we want the three images in our slide deck to map cleanly to implementation details, the most accurate phrasing would be:

- `move_highlight.png`: click-to-select interaction, legal-move pulsing highlights, and animated piece movement
- `3d.png`: GLB-based chess assets loaded through `GLTFLoader`, with Draco decoding, caching, and static asset cache headers
- `w2.png`: move-history side window built from `chess.js` verbose history and rendered as SAN notation rows with undo/restart controls

## Files Most Worth Referencing in the Slide Project

- `/home/harry/Play/3dchess/src/components/ChessScene.vue`
- `/home/harry/Play/3dchess/src/components/chessscene/useMoveInteraction.ts`
- `/home/harry/Play/3dchess/src/components/chessscene/highlightFactory.ts`
- `/home/harry/Play/3dchess/src/components/chessscene/usePieceAnimation.ts`
- `/home/harry/Play/3dchess/src/components/chessscene/useMoveHistory.ts`
- `/home/harry/Play/3dchess/src/components/chessscene/MoveHistoryPanel.vue`
- `/home/harry/Play/3dchess/src/utils/AssetManager.ts`
- `/home/harry/Play/3dchess/src/logic/GameLogic.ts`
- `/home/harry/Play/3dchess/vercel.json`
