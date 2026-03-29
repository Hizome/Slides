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
    id: 'entry',
    type: 'themeNode',
    position: { x: 340, y: 0 },
    data: { label: <>`main.ts`<br />Vue Entry</> }
  },
  {
    id: 'shell',
    type: 'themeNode',
    position: { x: 320, y: 110 },
    data: { label: <>`App.vue`<br />Shared App Shell</> }
  },
  {
    id: 'hud',
    type: 'themeNode',
    position: { x: 70, y: 230 },
    data: { label: <>Menu, HUD<br />Settings</> }
  },
  {
    id: 'preload',
    type: 'themeNode',
    position: { x: 280, y: 230 },
    data: { label: <>Asset Preload<br />Loading Overlay</> }
  },
  {
    id: 'scenes',
    type: 'themeNode',
    position: { x: 510, y: 230 },
    data: { label: <>Chess Scene Mount<br />3dchess Runtime</> }
  },
  {
    id: 'chess',
    type: 'themeNode',
    position: { x: 160, y: 360 },
    data: { label: <>`ChessScene.vue`<br />3D Chess Scene</> }
  },
  {
    id: 'chess-modules',
    type: 'themeNode',
    position: { x: 40, y: 500 },
    data: { label: <>Interaction, Animation<br />Move History UI</> }
  },
  {
    id: 'logic',
    type: 'themeNode',
    position: { x: 280, y: 500 },
    data: { label: <>Rules Layer<br />`GameLogic.ts` + `chess.js`</> }
  },
  {
    id: 'assets',
    type: 'themeNode',
    position: { x: 500, y: 500 },
    data: { label: <>`AssetManager.ts`<br />GLB + Draco + Cache</> }
  },
  {
    id: 'resources',
    type: 'themeNode',
    position: { x: 500, y: 640 },
    data: { label: <>`src/assets` + `public/draco`<br />Models and Decoders</> }
  }
];

const edgeStyle = { stroke: 'var(--theme-ink)', strokeWidth: 1.25 };

const initialEdges: Edge[] = [
  { id: 'e-entry-shell', source: 'entry', target: 'shell', animated: true, style: edgeStyle },
  { id: 'e-shell-hud', source: 'shell', target: 'hud', style: edgeStyle },
  { id: 'e-shell-preload', source: 'shell', target: 'preload', style: edgeStyle },
  { id: 'e-shell-scenes', source: 'shell', target: 'scenes', style: edgeStyle },
  { id: 'e-scenes-chess', source: 'scenes', target: 'chess', style: edgeStyle },
  { id: 'e-chess-modules', source: 'chess', target: 'chess-modules', style: edgeStyle },
  { id: 'e-chess-logic', source: 'chess', target: 'logic', style: edgeStyle },
  { id: 'e-preload-assets', source: 'preload', target: 'assets', animated: true, style: edgeStyle },
  { id: 'e-chess-assets', source: 'chess', target: 'assets', style: edgeStyle },
  { id: 'e-assets-resources', source: 'assets', target: 'resources', animated: true, style: edgeStyle }
];

export function ArchitectureGraph() {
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
    <div className="w-full h-[560px] border border-ink/20 rounded-sm shadow-inner bg-ink/5 overflow-hidden">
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
