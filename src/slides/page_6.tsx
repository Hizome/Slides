import { SlideConfig } from '../types';
import { BluffArchitectureGraph } from '../components/BluffArchitectureGraph';

const HighlightPoint = ({ title, body }: { title: string; body: string }) => (
  <div className="space-y-2">
    <h3 className="text-lg font-serif italic">{title}</h3>
    <p className="text-sm opacity-75 leading-relaxed">{body}</p>
  </div>
);

export const page_6: SlideConfig = {
  title: "BluffNet",
  subtitle: "A multi-agent poker simulation with live control surfaces",
  content: (
    <div className="w-full max-w-4xl mx-auto mt-4 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <HighlightPoint
          title="LLM Agent Runtime"
          body="Each player is modeled as an agent, and LLM-backed players receive a constrained poker state, legal actions, and persona-driven prompts before the engine normalizes the final move."
        />
        <HighlightPoint
          title="Stateful Game Feedback"
          body="The backend returns both actions and short thoughts, allowing the frontend to render live thought bubbles, action badges, step-by-step progression, and a synchronized game log from one shared game state."
        />
        <HighlightPoint
          title="Live Dashboard Control"
          body="The dashboard exposes agent type, profile, and persona editing directly in the browser, so prompt behavior and player lineup can be reconfigured without changing source code."
        />
      </div>

      <div>
        <div className="relative aspect-video w-full overflow-hidden border border-ink/20 rounded-sm shadow-2xl group bg-ink/5">
          <img
            src="/Bluff.png"
            alt="BluffNet project showcase"
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 opacity-90 group-hover:opacity-100"
          />
          <div className="absolute inset-0 bg-ink/10 mix-blend-overlay pointer-events-none transition-opacity duration-1000 group-hover:opacity-0"></div>
        </div>

        <div className="mt-6 flex justify-between items-center text-xs font-mono opacity-50 uppercase tracking-widest">
          <span>// Year: MMXXVI</span>
          <span>Tech: Vue • TypeScript • FastAPI • LLM</span>
        </div>
      </div>
      <div className="pt-2">
        <div className="h-px w-full bg-ink/5"></div>
      </div>
      <div className="space-y-6 w-full pt-10">
        <p className="text-base opacity-80">
          BluffNet is organized around a shared game state, an agent-driven decision loop, and a live dashboard layer that lets the frontend inspect, control, and reconfigure player behavior while the backend remains the source of truth.
        </p>
        <BluffArchitectureGraph />
      </div>
    </div>
  )
};
