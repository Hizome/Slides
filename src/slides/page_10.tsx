import { SlideConfig } from '../types';
import { CodeBlock } from '../components/CodeBlock';

const agentCode = `class LLMAgent(BaseAgent):
    async def get_action(self, game_state: GameState):
        me = next(p for p in game_state.players if p.id == self.player_id)
        highest_bet = max([p.current_bet for p in game_state.players] + [0])
        to_call = max(0, highest_bet - me.current_bet)

        legal_actions = ["FOLD"]
        if to_call == 0:
            legal_actions.append("CHECK")
        else:
            legal_actions.append("CALL")

        prompt = {
            "stage": game_state.stage,
            "my_cards": [str(c) for c in me.cards],
            "legal_actions": legal_actions
        }

        response_text = await self.client.call(
            json.dumps(prompt),
            system_prompt,
            profile=self.profile
        )`;

const feedbackCode = `const nextStep = async () => {
  const data = await engineGateway.nextStep()
  gameState.value = data
}

<div v-if="player.thought"
     class="absolute -top-16 left-1/2 -translate-x-1/2 w-48"
     :class="pinnedThoughtPlayerId === player.id ? 'thought-bubble-hold' : 'thought-bubble-animation'">
  <div class="relative bg-white text-black p-2 rounded-xl">
    {{ player.thought }}
  </div>
</div>

<p v-for="(log, i) in gameState.logs" :key="i">
  {{ log }}
</p>`;

const dashboardCode = `const updateAgent = async (player: Player) => {
  const draft = draftAgentConfig.value[player.id]
  await fetch(apiUrl('/config/agent'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      player_id: player.id,
      agent_type: draft.agent_type,
      profile: draft.agent_type === 'llm' ? draft.profile : null
    })
  })
}

const updatePersona = async (player: Player) => {
  await fetch(apiUrl('/config/persona'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ player_id: player.id, persona: player.persona })
  })
}`;

const DetailSection = ({
  title,
  body,
  code
}: {
  title: string;
  body: string;
  code: string;
}) => (
  <div className="space-y-4">
    <div className="space-y-2">
      <h3 className="text-xl font-serif italic">{title}</h3>
      <p className="text-sm opacity-75 leading-relaxed">{body}</p>
    </div>
    <CodeBlock code={code} language="typescript" />
  </div>
);

export const page_10: SlideConfig = {
  title: "Core Detail",
  subtitle: "Three implementation highlights from BluffNet",
  content: (
    <div className="space-y-8 w-full">
      <DetailSection
        title="1. LLM Agent Runtime"
        body="BluffNet models each poker player as an agent. The LLM path constrains every decision with legal actions, raise bounds, and persona-aware prompts before the engine validates the final move."
        code={agentCode}
      />
      <DetailSection
        title="2. Stateful Feedback Loop"
        body="Each engine step returns not just the next game state, but also player thoughts, action badges, and log entries, allowing the frontend to render bubbles, controls, and progression from one synchronized source of truth."
        code={feedbackCode}
      />
      <DetailSection
        title="3. Live Dashboard Control"
        body="The dashboard edits agent type, LLM profile, and persona directly in the browser by posting configuration changes to the backend runtime, so behavior can be steered without changing source code."
        code={dashboardCode}
      />
    </div>
  )
};
