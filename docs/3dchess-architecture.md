# 3dchess Architecture

This document summarizes the overall architecture of `~/Play/3dchess` based on the current repository structure and runtime code.

It is written for presentation use, so it focuses on:

- the real module boundaries in the project
- how the application shell coordinates multiple board games
- how rendering, interaction, and game rules are separated
- a concise architecture diagram that can be reused in slides

## 1. What the Project Is

`3dchess` is a Vue 3 + TypeScript + Vite single-page application for 3D board games on the web.

The project is not only chess. Its current app shell can switch between three game modes:

- Chess
- Xiangqi
- Go

At runtime, the app behaves like a shared frontend shell that mounts one scene module at a time. Each scene is responsible for its own:

- Three.js scene setup
- camera and controls
- interaction layer
- visual feedback
- connection to a rules engine

## 2. Directory Structure

The key directories in `~/Play/3dchess` are:

```text
3dchess/
├── public/
│   ├── audio/
│   ├── draco/
│   ├── icons/
│   ├── models/
│   └── textures/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── chessscene/
│   │   ├── goscene/
│   │   ├── ChessScene.vue
│   │   ├── XiangqiScene.vue
│   │   ├── GoScene.vue
│   │   └── SettingsModal.vue
│   ├── logic/
│   ├── utils/
│   ├── vendor/
│   ├── App.vue
│   └── main.ts
├── doc/
├── vite.config.ts
└── vercel.json
```

### Directory roles

- `src/main.ts`
  - Vue app entry, mounts `App.vue`
- `src/App.vue`
  - application shell, menu, loading overlay, HUD, settings, scene switching
- `src/components/`
  - game scenes and scene-specific UI panels
- `src/components/chessscene/`
  - chess-only helper modules for board math, highlights, interaction, animation, and move history
- `src/components/goscene/`
  - Go-specific information panel
- `src/logic/`
  - rule engines and wrappers for chess, xiangqi, and go
- `src/utils/`
  - shared infrastructure, mainly model loading and caching
- `src/assets/`
  - bundled GLB models imported through Vite
- `src/vendor/jxiangqi/`
  - bundled xiangqi engine source
- `public/draco/`
  - Draco decoder files used for compressed GLB loading
- `doc/`
  - architecture notes and planning documents

## 3. Runtime Architecture

The runtime starts from a very small entry and fans out into a layered architecture:

1. `main.ts` mounts `App.vue`
2. `App.vue` acts as the shell and decides which game scene to render
3. the selected scene builds a Three.js world and hooks itself to a rule engine
4. shared infrastructure like `AssetManager` handles GLB loading and caching
5. scene events such as turn changes bubble back to the shell

## 4. Main Modules

### 4.1 Application shell

The shell is centered in `src/App.vue`.

Responsibilities:

- display the main menu
- let the user choose chess, xiangqi, or go
- preload scene assets before entering a game
- show a loading overlay and progress
- manage shared settings such as:
  - theme
  - auto-rotate
  - camera lock
  - player-facing side
- mount the active scene component
- listen for `turn-changed` events from scenes

Important files:

- `/home/harry/Play/3dchess/src/main.ts`
- `/home/harry/Play/3dchess/src/App.vue`

### 4.2 Scene layer

The scene layer contains one major component per game:

- `ChessScene.vue`
- `XiangqiScene.vue`
- `GoScene.vue`

Each scene follows the same high-level pattern:

1. create Three.js scene, camera, renderer, and `OrbitControls`
2. build the board and an invisible interaction layer
3. initialize game logic
4. render current pieces or stones
5. bind mouse input
6. animate continuously
7. emit turn changes back to the shell when needed

Even though the scenes differ in implementation detail, this shared pattern gives the project a consistent architecture.

### 4.3 Chess subsystem

The chess scene is the most modularized part of the codebase.

Its structure is roughly:

- `ChessScene.vue`
  - owns the scene, camera, lighting, board model, piece model templates, and main orchestration
- `GameLogic.ts`
  - wraps `chess.js` for legal moves, move execution, history, undo, and reset
- `useMoveInteraction.ts`
  - handles click selection, legal move lookup, hover feedback, and move requests
- `usePieceAnimation.ts`
  - animates slide, jump, capture, and castling movement
- `useMoveHistory.ts`
  - derives move rows from verbose chess history
- `MoveHistoryPanel.vue`
  - renders the notation/history UI
- `highlightFactory.ts`
  - creates reusable highlight meshes

This split is important architecturally: rendering, interaction, animation, and rule validation are separated instead of being collapsed into one file.

### 4.4 Xiangqi subsystem

`XiangqiScene.vue` is more self-contained than the chess scene.

It includes:

- procedural board construction
- interaction markers
- selection highlight rendering
- piece movement animation
- integration with `XiangqiGameLogic.ts`

Its rules engine comes from a local adapter backed by the bundled `jxiangqi` source in `src/vendor/jxiangqi/`.

### 4.5 Go subsystem

`GoScene.vue` also follows the same scene pattern, but with Go-specific concepts:

- a 19x19 playfield
- point-based interaction instead of square-based movement
- hover ring feedback
- stone creation and capture removal
- scoring and capture information via `GoInfoPanel.vue`
- `GoGameLogic.ts` as the rules implementation

Go additionally uses `AssetManager` to load the Go board GLB model, while stones are generated procedurally.

### 4.6 Shared asset and model infrastructure

The shared loader is `src/utils/AssetManager.ts`.

Responsibilities:

- create a `GLTFLoader`
- attach `DRACOLoader`
- decode compressed assets from `/draco/`
- cache loaded models in memory
- deduplicate concurrent model requests
- expose preload progress for the application shell

This is one of the most important shared infrastructure modules in the entire project, because both startup UX and 3D asset performance depend on it.

## 5. Layered Architecture

```text
┌──────────────────────────────────────────────┐
│ App Shell                                    │
│ main.ts                                      │
│ App.vue                                      │
│ SettingsModal.vue                            │
└──────────────────────────────────────────────┘
                      │
                      ▼
┌──────────────────────────────────────────────┐
│ Scene Layer                                  │
│ ChessScene.vue                               │
│ XiangqiScene.vue                             │
│ GoScene.vue                                  │
│ MoveHistoryPanel.vue                         │
│ GoInfoPanel.vue                              │
└──────────────────────────────────────────────┘
                      │
                      ▼
┌──────────────────────────────────────────────┐
│ Interaction / Animation Layer                │
│ useMoveInteraction.ts                        │
│ usePieceAnimation.ts                         │
│ highlightFactory.ts                          │
│ boardUtils.ts                                │
└──────────────────────────────────────────────┘
                      │
                      ▼
┌──────────────────────────────────────────────┐
│ Rule Engine Layer                            │
│ GameLogic.ts        -> chess.js              │
│ XiangqiGameLogic.ts -> jxiangqi              │
│ GoGameLogic.ts      -> custom rules          │
└──────────────────────────────────────────────┘
                      │
                      ▼
┌──────────────────────────────────────────────┐
│ Assets / Infrastructure                      │
│ AssetManager.ts                              │
│ src/assets/*.glb                             │
│ public/draco/*                               │
│ vercel.json                                  │
└──────────────────────────────────────────────┘
```

## 6. Architecture Diagram

This mermaid diagram is a good candidate for slide use:

```mermaid
flowchart TD
    A[main.ts<br/>Vue entry] --> B[App.vue<br/>application shell]

    B --> B1[Main menu]
    B --> B2[HUD and settings]
    B --> B3[Asset preloading]
    B --> C[ChessScene.vue]
    B --> D[XiangqiScene.vue]
    B --> E[GoScene.vue]

    B3 --> F[AssetManager.ts<br/>GLTF + Draco + cache]

    C --> C1[Three.js scene]
    C --> C2[Move interaction]
    C --> C3[Piece animation]
    C --> C4[Move history UI]
    C --> G[GameLogic.ts<br/>chess.js]

    D --> D1[Three.js scene]
    D --> D2[Selection and highlight]
    D --> H[XiangqiGameLogic.ts<br/>jxiangqi adapter]

    E --> E1[Three.js scene]
    E --> E2[Hover and placement]
    E --> E3[Go info panel]
    E --> I[GoGameLogic.ts<br/>custom rules]

    F --> J[src/assets/*.glb]
    F --> K[public/draco/*]
    H --> L[src/vendor/jxiangqi/*]

    C --> M[turn-changed event]
    D --> M
    E --> M
    M --> B
```

## 7. Data Flow

A simplified runtime flow for one game session is:

1. user chooses a game in `App.vue`
2. shell decides which assets to preload
3. `AssetManager` loads and caches GLB models
4. selected scene component mounts
5. scene creates:
   - renderer
   - camera
   - controls
   - board
   - interaction layer
6. scene asks its rule engine for current state
7. scene renders pieces or stones from that state
8. user input is translated into move or placement requests
9. rule engine validates and mutates the game state
10. scene updates visual state, highlights, animation, and UI panels
11. scene emits turn changes back to the shell

## 8. Why This Architecture Works

The architecture is effective because it separates concerns cleanly:

- the shell handles app-level UX and scene switching
- scenes handle rendering and player interaction
- rule engines own game correctness
- helper modules isolate animation and interaction complexity
- asset infrastructure centralizes expensive 3D loading concerns

For presentation purposes, the project can be described as:

> A modular Vue + Three.js board-game platform where a shared application shell loads independent scene modules, each connected to its own rule engine and unified by a common 3D asset pipeline.

## 9. Best Files to Cite in the Slide Project

- `/home/harry/Play/3dchess/src/main.ts`
- `/home/harry/Play/3dchess/src/App.vue`
- `/home/harry/Play/3dchess/src/components/ChessScene.vue`
- `/home/harry/Play/3dchess/src/components/XiangqiScene.vue`
- `/home/harry/Play/3dchess/src/components/GoScene.vue`
- `/home/harry/Play/3dchess/src/components/chessscene/useMoveInteraction.ts`
- `/home/harry/Play/3dchess/src/components/chessscene/usePieceAnimation.ts`
- `/home/harry/Play/3dchess/src/components/chessscene/MoveHistoryPanel.vue`
- `/home/harry/Play/3dchess/src/logic/GameLogic.ts`
- `/home/harry/Play/3dchess/src/logic/XiangqiGameLogic.ts`
- `/home/harry/Play/3dchess/src/logic/GoGameLogic.ts`
- `/home/harry/Play/3dchess/src/utils/AssetManager.ts`
- `/home/harry/Play/3dchess/vercel.json`
