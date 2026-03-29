import { SlideConfig } from '../types';

export const page_3: SlideConfig = {
  title: "Project Alpha: Distributed Systems",
  subtitle: "Scaling Beyond the Single Instance",
  content: (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
      <div className="space-y-4">
        <h3 className="text-2xl font-serif italic">The Challenge</h3>
        <p className="opacity-80">Handling 10k+ concurrent WebSocket connections with zero message loss during node failover.</p>
        <h3 className="text-2xl font-serif italic mt-6">The Solution</h3>
        <p className="opacity-80">Implemented a Redis-backed pub/sub layer with idempotent event handlers and sticky session routing.</p>
      </div>
      <div className="p-6 bg-sepia/30 border border-ink/10 rounded-sm font-mono text-xs space-y-2">
        <div className="text-ink/40">// Event Reconciliation Logic</div>
        <div className="pl-4">if (event.id &lt; lastProcessedId) return;</div>
        <div className="pl-4">await processEvent(event);</div>
        <div className="pl-4">updateLastId(event.id);</div>
      </div>
    </div>
  )
};
