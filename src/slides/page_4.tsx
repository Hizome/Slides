import { SlideConfig } from '../types';
import { CodeBlock } from '../components/CodeBlock';

const assetCode = `export class AssetManager {
  constructor() {
    this.loader = new GLTFLoader();
    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath('/draco/');
    this.loader.setDRACOLoader(this.dracoLoader);
  }

  async loadModel(path: string) {
    if (AssetManager.cache.has(path)) {
      return AssetManager.cache.get(path)!.clone();
    }

    const gltf = await this.loader.loadAsync(path);
    AssetManager.cache.set(path, gltf.scene);
    return gltf.scene.clone();
  }
}`;

const highlightCode = `const showSelectionHighlights = (squareId: string, moves: string[]) => {
  resetSquareHighlights();

  selectedIndicator = createRingIndicator(squareId, 0x2dff8e, 0.26, 0.4, 0.95);
  highlightGroup.add(selectedIndicator);

  moves.forEach((moveSquare) => {
    const dot = createDotIndicator(moveSquare, 0x1dc7ff, 0.15, 0.5);
    highlightGroup.add(dot);
    legalIndicators.set(moveSquare, dot);
  });
};

const onMouseMove = (event: MouseEvent) => {
  if (!selectedSquare) return;
  const squareId = firstHit.object.name;
  if (squareId && legalMoves.includes(squareId)) {
    showHoverBorder(squareId);
  }
};`;

const historyCode = `const syncMoveHistory = () => {
  const history = gameLogic.getHistory() as Array<{ san: string }>;
  const rows: MoveHistoryRow[] = [];

  for (let i = 0; i < history.length; i += 2) {
    rows.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: history[i]?.san ?? '',
      black: history[i + 1]?.san ?? ''
    });
  }

  moveHistoryRows.value = rows;
};

const handleUndo = () => {
  const undone = gameLogic.undoMove();
  if (!undone) return;
  createPlaceholderPieces();
  syncMoveHistory();
};`;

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

export const page_4: SlideConfig = {
  title: "Core Detail",
  subtitle: "Three implementation highlights from 3dchess",
  content: (
    <div className="space-y-8 w-full">
      <DetailSection
        title="1. 3D Asset Pipeline"
        body="The chess scene uses a shared AssetManager to load GLB board and piece models, then combines Draco decoding with in-memory caching so repeated assets stay lightweight enough for browser rendering."
        code={assetCode}
      />
      <DetailSection
        title="2. Move Highlight Feedback"
        body="Move interaction is separated into a highlight layer that marks the selected square, shows legal destinations, and updates hover feedback before the final move animation is committed to the board."
        code={highlightCode}
      />
      <DetailSection
        title="3. Move History Window"
        body="The history panel is derived from chess.js move records, grouped into white and black rows, and kept in sync with undo and reset actions so the notation view always matches the rendered board state."
        code={historyCode}
      />
    </div>
  )
};
