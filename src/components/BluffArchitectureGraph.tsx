import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  BackgroundVariant,
  Handle,
  Position,
  ColorMode,
  type Connection,
  type Edge,
  type Node
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

type ThemeNodeData = {
  label: ReactNode;
};

const ThemeNode = ({ data }: { data: ThemeNodeData }) => {
  return (
    <div className="px-4 py-3 shadow-md rounded-sm bg-paper border border-ink/20 text-ink font-mono text-[11px] leading-relaxed text-center min-w-[150px]">
      <Handle type="target" position={Position.Top} className="w-2 h-2 bg-ink border-none" />
      {data.label}
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 bg-ink border-none" />
    </div>
  );
};

const nodeTypes = { themeNode: ThemeNode };

const initialNodes: Node<ThemeNodeData>[] = [
  {
    id: 'app',
    type: 'themeNode',
    position: { x: 310, y: 0 },
    data: { label: <>`App.vue`<br />Vue Shell + Header</> }
  },
  {
    id: 'router',
    type: 'themeNode',
    position: { x: 300, y: 105 },
    data: { label: <>`Vue Router`<br />`/` and `/dashboard`</> }
  },
  {
    id: 'game-view',
    type: 'themeNode',
    position: { x: 70, y: 235 },
    data: { label: <>`GameView.vue`<br />Table, Bubbles, Log</> }
  },
  {
    id: 'dashboard-view',
    type: 'themeNode',
    position: { x: 500, y: 235 },
    data: { label: <>`DashboardView.vue`<br />Stats + Config UI</> }
  },
  {
    id: 'gateway',
    type: 'themeNode',
    position: { x: 290, y: 245 },
    data: { label: <>`engineGateway.ts`<br />Remote / Local Fallback</> }
  },
  {
    id: 'api',
    type: 'themeNode',
    position: { x: 290, y: 390 },
    data: { label: <>`FastAPI main.py`<br />State + Config Endpoints</> }
  },
  {
    id: 'engine',
    type: 'themeNode',
    position: { x: 70, y: 535 },
    data: { label: <>`engine.py`<br />GameState, Step, Reset, Logs</> }
  },
  {
    id: 'agents',
    type: 'themeNode',
    position: { x: 300, y: 535 },
    data: { label: <>`agents.py`<br />Random / CallStation / LLM</> }
  },
  {
    id: 'llm',
    type: 'themeNode',
    position: { x: 530, y: 535 },
    data: { label: <>`llm_client.py`<br />Profiles, OpenAI, Anthropic</> }
  }
];

const edgeStyle = { stroke: 'var(--theme-ink)', strokeWidth: 1.25 };

const initialEdges: Edge[] = [
  { id: 'e-app-router', source: 'app', target: 'router', animated: true, style: edgeStyle },
  { id: 'e-router-game', source: 'router', target: 'game-view', style: edgeStyle },
  { id: 'e-router-dashboard', source: 'router', target: 'dashboard-view', style: edgeStyle },
  { id: 'e-game-gateway', source: 'game-view', target: 'gateway', style: edgeStyle },
  { id: 'e-dashboard-gateway', source: 'dashboard-view', target: 'gateway', style: edgeStyle },
  { id: 'e-gateway-api', source: 'gateway', target: 'api', animated: true, style: edgeStyle },
  { id: 'e-api-engine', source: 'api', target: 'engine', style: edgeStyle },
  { id: 'e-api-agents', source: 'api', target: 'agents', style: edgeStyle },
  { id: 'e-agents-llm', source: 'agents', target: 'llm', animated: true, style: edgeStyle },
  { id: 'e-engine-agents', source: 'engine', target: 'agents', style: edgeStyle }
];

export function BluffArchitectureGraph() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [colorMode, setColorMode] = useState<ColorMode>('light');

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setColorMode(isDark ? 'dark' : 'light');

    const observer = new MutationObserver(() => {
      setColorMode(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    });

    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge({ ...params, style: edgeStyle }, eds));
  }, [setEdges]);

  return (
    <div className="w-full h-[620px] border border-ink/20 rounded-sm shadow-inner bg-ink/5 overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        colorMode={colorMode}
        fitView
        attributionPosition="bottom-right"
      >
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="var(--theme-ink)" style={{ opacity: 0.2 }} />
        <Controls className="fill-ink stroke-ink bg-paper border-ink/20" />
      </ReactFlow>
    </div>
  );
}
