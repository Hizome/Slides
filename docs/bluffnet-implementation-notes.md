# BluffNet Implementation Notes

This document summarizes how `~/Play/BluffNet` implements the four areas we want to understand for presentation:

1. how `llm_agent` is implemented
2. how the thought bubble is implemented, front and back
3. how `reset`, `next`, and `game log` are implemented
4. how the dashboard works, including prompt/persona configuration directly on the web page

## Project Shape

`BluffNet` is split into:

- a Python FastAPI backend in `backend/`
- a Vue 3 frontend in `frontend/`

The frontend talks to the backend through a gateway wrapper and can fall back to a local in-browser engine if the cloud backend is unavailable.

Key files:

- `/home/harry/Play/BluffNet/backend/main.py`
- `/home/harry/Play/BluffNet/backend/engine.py`
- `/home/harry/Play/BluffNet/backend/agents.py`
- `/home/harry/Play/BluffNet/backend/llm_client.py`
- `/home/harry/Play/BluffNet/frontend/src/views/GameView.vue`
- `/home/harry/Play/BluffNet/frontend/src/views/DashboardView.vue`
- `/home/harry/Play/BluffNet/frontend/src/lib/engineGateway.ts`

## 1. How `llm_agent` Is Implemented

### Backend agent abstraction

All agents implement a shared async interface in [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L7):

- `BaseAgent.get_action(game_state) -> Tuple[PlayerAction, str]`

That return shape is important:

- `PlayerAction` is the actual game move
- the extra `string` is the short natural-language "thought" shown in the UI bubble

Concrete agents:

- `RandomAgent` in [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L15)
- `CallStationAgent` in [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L39)
- `LLMAgent` in [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L43)

### `LLMAgent` request flow

The actual LLM-backed agent lives in [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L43).

Its flow is:

1. read the acting player from `game_state`
2. compute betting context:
   - `highest_bet`
   - `to_call`
   - `min_raise_to`
   - `max_raise_to`
3. derive `legal_actions`
4. build a strict `system_prompt`
5. build a compact JSON `state_brief`
6. ask `LLMClient.call(...)`
7. parse JSON response
8. clamp invalid actions back into legal actions
9. return `(PlayerAction, thought)`

Key code:

- legal action computation: [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L51)
- prompt construction: [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L65)
- state packaging: [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L74)
- outbound LLM call: [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L92)
- response parsing and action normalization: [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L94)

### LLM client and profile system

The transport layer is in [llm_client.py](/home/harry/Play/BluffNet/backend/llm_client.py#L11).

It supports:

- OpenAI-compatible chat completions
- Anthropic messages API
- profile-based config selection through environment variables
- retry and fallback behavior

Important pieces:

- resolve per-profile runtime config: [llm_client.py](/home/harry/Play/BluffNet/backend/llm_client.py#L46)
- return profile diagnostics for UI: [llm_client.py](/home/harry/Play/BluffNet/backend/llm_client.py#L107)
- discover available profiles from env vars: [llm_client.py](/home/harry/Play/BluffNet/backend/llm_client.py#L118)
- OpenAI request: [llm_client.py](/home/harry/Play/BluffNet/backend/llm_client.py#L158)
- Anthropic request: [llm_client.py](/home/harry/Play/BluffNet/backend/llm_client.py#L184)
- retries and fallback JSON: [llm_client.py](/home/harry/Play/BluffNet/backend/llm_client.py#L229)

### How the engine uses the agent

The game engine stores one agent instance per player in [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L36).

At startup:

- player 0 defaults to `llm` profile `AI1`
- player 1 defaults to `llm` profile `AI2`
- other players default to `random`

See:

- default lineup: [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L41)
- agent construction: [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L66)
- runtime config update: [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L76)

During a step:

- engine picks current player
- finds the agent for that player
- calls `await agent.get_action(state)`
- stores the returned `thought`
- applies and logs the action

See:

- agent fetch and call: [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L237)
- saving thought: [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L273)

## 2. How the Thought Bubble Is Implemented

This is a front-and-back coordinated feature.

### Backend side

The thought bubble content is generated on the backend as part of every agent action.

For `LLMAgent`:

- the prompt explicitly asks for JSON with a `thought` field
- the parsed `thought` string is returned together with the action

Relevant code:

- schema demands `thought`: [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L68)
- parsed `thought`: [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L112)

For non-LLM agents:

- `RandomAgent` and `CallStationAgent` also return human-readable thought strings

Relevant code:

- [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L30)
- [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L40)

Then the engine copies that text into the player state:

- if the action had to be normalized, the engine prepends the final action type
- otherwise it stores the raw thought

Relevant code:

- [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L273)

That means the bubble text becomes part of the authoritative `GameState` returned by the backend.

### Frontend side

The frontend renders the bubble directly from `player.thought`.

Relevant UI code:

- bubble container: [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L326)
- bubble text: [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L333)
- triangle pointer: [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L336)

Interaction behavior:

- bubble only exists if `player.thought` is present
- it animates in and fades out by default
- if the user hovers it, the bubble is pinned in a visible state

Relevant state and handlers:

- pinned player id: [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L43)
- hover pin/unpin: [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L330)
- animation CSS: [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L387)

### End-to-end bubble flow

1. agent returns `(action, thought)`
2. engine stores `player.thought`
3. `/state` or `/next_step` returns updated `GameState`
4. frontend updates `gameState`
5. `GameView.vue` renders `player.thought` as a floating speech bubble

## 3. How `reset`, `next`, and `game log` Are Implemented

### `next`

Frontend:

- the `Next Step` button is in [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L221)
- click calls `nextStep()`
- `nextStep()` uses `engineGateway.nextStep()` and replaces `gameState`

Relevant code:

- handler: [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L78)

Gateway:

- remote mode calls `POST /next_step`
- local fallback mode runs the in-browser local engine

Relevant code:

- remote API wrapper: [engineGateway.ts](/home/harry/Play/BluffNet/frontend/src/lib/engineGateway.ts#L326)
- fallback dispatch: [engineGateway.ts](/home/harry/Play/BluffNet/frontend/src/lib/engineGateway.ts#L362)
- exported method: [engineGateway.ts](/home/harry/Play/BluffNet/frontend/src/lib/engineGateway.ts#L407)

Backend:

- endpoint `POST /next_step` calls `await runtime.engine.step()`

Relevant code:

- [main.py](/home/harry/Play/BluffNet/backend/main.py#L118)

Engine:

- `step()` advances one actor turn
- asks current agent for a move
- normalizes invalid actions
- writes `thought`, `last_action`, logs, pot updates, and turn order
- may also trigger `next_stage()` if the round completes

Relevant code:

- step loop: [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L237)
- action application: [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L328)
- stage progression: [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L367)

### `reset`

There are actually two reset-like controls:

- `Full Restart`
- `Restart Hand`

#### `Full Restart`

Frontend button:

- [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L213)

Frontend handler:

- `resetCycle()` in [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L104)

Gateway:

- remote endpoint: `POST /reset_cycle`
- local fallback equivalent: `LocalEngine.resetCycle()`

Relevant code:

- remote wrapper: [engineGateway.ts](/home/harry/Play/BluffNet/frontend/src/lib/engineGateway.ts#L330)
- local fallback: [engineGateway.ts](/home/harry/Play/BluffNet/frontend/src/lib/engineGateway.ts#L202)

Backend API:

- [main.py](/home/harry/Play/BluffNet/backend/main.py#L112)

Engine behavior:

- clears logs
- resets hand count
- resets chips, player stats, deck/stage pointers, winners, pending action state
- then immediately starts a new hand

Relevant code:

- [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L198)

#### `Restart Hand`

Frontend button:

- [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L220)

Frontend handler:

- `startGame()` in [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L91)

Gateway:

- remote endpoint: `POST /start_game`
- local fallback equivalent: `LocalEngine.startGame()`

Relevant code:

- remote wrapper: [engineGateway.ts](/home/harry/Play/BluffNet/frontend/src/lib/engineGateway.ts#L322)
- local fallback: [engineGateway.ts](/home/harry/Play/BluffNet/frontend/src/lib/engineGateway.ts#L161)
- backend endpoint: [main.py](/home/harry/Play/BluffNet/backend/main.py#L105)

This restart is lighter than full cycle reset because it starts a new hand without wiping lifetime chips/stats first.

### `game log`

The log is stored on the engine itself as a rolling string list.

Backend:

- `self.logs` is initialized in [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L31)
- `_log()` appends entries and trims to max length

Relevant code:

- [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L112)

Typical log writes happen when:

- a hand starts
- blinds are posted
- a player folds/checks/calls/raises

Relevant code:

- hand start: [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L161)
- blind logs: [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L226)
- action logs: [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L278)

Frontend:

- `gameState.logs` is rendered in the right-hand sidebar

Relevant UI:

- sidebar title: [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L361)
- log list render: [GameView.vue](/home/harry/Play/BluffNet/frontend/src/views/GameView.vue#L369)

So the Game Log is not separately computed on the frontend. The frontend simply renders the backend’s authoritative log stream from `GameState`.

## 4. How the Dashboard Works

### Route-level structure

The dashboard is a separate route.

Relevant code:

- `/` -> `GameView`: [router/index.ts](/home/harry/Play/BluffNet/frontend/src/router/index.ts#L7)
- `/dashboard` -> `DashboardView`: [router/index.ts](/home/harry/Play/BluffNet/frontend/src/router/index.ts#L13)

### Dashboard responsibilities

`DashboardView.vue` combines two responsibilities:

- scoreboard display
- agent/persona configuration

Relevant state:

- `players`: [DashboardView.vue](/home/harry/Play/BluffNet/frontend/src/views/DashboardView.vue#L6)
- `agents`: [DashboardView.vue](/home/harry/Play/BluffNet/frontend/src/views/DashboardView.vue#L7)
- `llmProfiles`: [DashboardView.vue](/home/harry/Play/BluffNet/frontend/src/views/DashboardView.vue#L8)
- `draftAgentConfig`: [DashboardView.vue](/home/harry/Play/BluffNet/frontend/src/views/DashboardView.vue#L9)

On mount it:

- initializes the engine gateway
- fetches game state
- starts connectivity probing
- keeps polling state

Relevant code:

- [DashboardView.vue](/home/harry/Play/BluffNet/frontend/src/views/DashboardView.vue#L160)

### Scoreboard implementation

The scoreboard is straightforward:

- it reads `players` from live `GameState`
- renders chips, wins, hands played, and computed win rate

Relevant UI:

- [DashboardView.vue](/home/harry/Play/BluffNet/frontend/src/views/DashboardView.vue#L190)

### Agent configuration implementation

The dashboard can directly configure:

- `agent_type`
- `profile`

Frontend flow:

1. `fetchAgentConfigs()` requests `/config/agents`
2. response is stored in `agents`
3. editable drafts are copied into `draftAgentConfig`
4. each player row renders:
   - a select for `agent_type`
   - an input for `profile`
   - a Save button
5. clicking Save calls `updateAgent(player)`
6. `updateAgent()` sends `POST /config/agent`

Relevant code:

- fetch runtime config: [DashboardView.vue](/home/harry/Play/BluffNet/frontend/src/views/DashboardView.vue#L83)
- save config: [DashboardView.vue](/home/harry/Play/BluffNet/frontend/src/views/DashboardView.vue#L113)
- config UI controls: [DashboardView.vue](/home/harry/Play/BluffNet/frontend/src/views/DashboardView.vue#L218)

Backend flow:

- `/config/agents` returns active agent lineup plus LLM diagnostics
- `/config/agent` updates one player’s agent type/profile
- engine uses `set_agent_config(...)` to rebuild the agent instance

Relevant code:

- `/config/agents`: [main.py](/home/harry/Play/BluffNet/backend/main.py#L141)
- `/config/agent`: [main.py](/home/harry/Play/BluffNet/backend/main.py#L153)
- rebuild agent object: [engine.py](/home/harry/Play/BluffNet/backend/engine.py#L76)

### How prompt/persona editing on the web page works

This is implemented as editable player persona text, not as a raw full-system-prompt editor.

Frontend:

- each player row has an input bound directly to `p.persona`
- clicking Save calls `updatePersona(player)`
- that sends `POST /config/persona`

Relevant code:

- frontend save handler: [DashboardView.vue](/home/harry/Play/BluffNet/frontend/src/views/DashboardView.vue#L142)
- persona input field: [DashboardView.vue](/home/harry/Play/BluffNet/frontend/src/views/DashboardView.vue#L257)

Backend:

- `/config/persona` updates `engine.players[player_id].persona`

Relevant code:

- [main.py](/home/harry/Play/BluffNet/backend/main.py#L125)

How that affects the LLM:

- `LLMAgent` injects `me.persona` directly into the `system_prompt`

Relevant code:

- [agents.py](/home/harry/Play/BluffNet/backend/agents.py#L65)

So the web-page configuration works like this:

1. user edits persona/prompt text in the dashboard
2. frontend posts it to `/config/persona`
3. backend updates the live player persona
4. the next time that player’s `LLMAgent` acts, the new persona is inserted into the system prompt

That means the project supports live prompt steering through the dashboard, but specifically through the persona portion of the prompt rather than by exposing the entire prompt template.

## Important Design Note

One especially useful architectural choice in BluffNet is that the frontend does not try to recreate these systems itself.

Instead:

- action decisions come from backend agents
- thoughts come from backend state
- logs come from backend engine history
- dashboard configuration posts changes to backend runtime state

The frontend mostly acts as:

- a renderer of current `GameState`
- a controller that triggers backend transitions
- a config panel for agent and persona updates

## Best Files to Reference Later

- `/home/harry/Play/BluffNet/backend/agents.py`
- `/home/harry/Play/BluffNet/backend/engine.py`
- `/home/harry/Play/BluffNet/backend/main.py`
- `/home/harry/Play/BluffNet/backend/llm_client.py`
- `/home/harry/Play/BluffNet/frontend/src/views/GameView.vue`
- `/home/harry/Play/BluffNet/frontend/src/views/DashboardView.vue`
- `/home/harry/Play/BluffNet/frontend/src/lib/engineGateway.ts`
- `/home/harry/Play/BluffNet/frontend/src/router/index.ts`
