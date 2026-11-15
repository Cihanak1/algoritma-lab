import { useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Plus, RotateCcw, Trash2, AlertTriangle } from 'lucide-react';
import type {
  FlowchartData,
  FlowchartEdge,
  FlowchartNode,
  FlowchartNodeKind,
} from '../../shared/types.js';

interface FlowchartEditorProps {
  value: FlowchartData;
  onChange: (next: FlowchartData) => void;
  initialTemplate: FlowchartData;
  expectedLoop?: boolean;
  readOnly?: boolean;
}

const NODE_WIDTH = 152;
const NODE_HEIGHT = 56;

const KIND_LABELS: Record<FlowchartNodeKind, string> = {
  start: 'Başla',
  end: 'Bitir',
  io: 'Giriş / Çıkış',
  process: 'İşlem',
  decision: 'Karar',
};

function computeClientStructuralPreview(data: FlowchartData, expectedLoop: boolean) {
  const { nodes, edges } = data;
  const start = nodes.filter((n) => n.kind === 'start');
  const end = nodes.filter((n) => n.kind === 'end');
  const nodeIds = new Set(nodes.map((n) => n.id));
  const out = new Map<string, FlowchartEdge[]>();
  for (const n of nodes) out.set(n.id, []);
  for (const e of edges) {
    if (nodeIds.has(e.from) && nodeIds.has(e.to)) {
      out.get(e.from)!.push(e);
    }
  }

  const visited = new Set<string>();
  const q = start.map((s) => s.id);
  for (const id of q) visited.add(id);
  while (q.length > 0) {
    const u = q.shift()!;
    for (const e of out.get(u) ?? []) {
      if (!visited.has(e.to)) {
        visited.add(e.to);
        q.push(e.to);
      }
    }
  }

  const disconnected = nodes.filter((n) => !visited.has(n.id));
  const decisionIssues = nodes.filter((n) => {
    if (n.kind !== 'decision') return false;
    const outs = out.get(n.id) ?? [];
    if (outs.length < 2) return true;
    const labels = new Set(outs.map((o) => o.label).filter(Boolean));
    return labels.size > 0 && (!labels.has('E') || !labels.has('H'));
  });
  const reachesEnd = end.some((e) => visited.has(e.id));

  let hasCycle = false;
  const state = new Map<string, number>();
  const dfs = (u: string) => {
    state.set(u, 1);
    for (const e of out.get(u) ?? []) {
      if (state.get(e.to) === 1) hasCycle = true;
      else if (!state.get(e.to)) dfs(e.to);
    }
    state.set(u, 2);
  };
  for (const s of start) if (!state.get(s.id)) dfs(s.id);

  const items = [
    { label: 'Başla ve Bitir düğümü', ok: start.length === 1 && end.length >= 1 },
    { label: 'Kopuk düğüm yok', ok: disconnected.length === 0 && nodes.length >= 2 },
    { label: 'Başla → Bitir akışı tamam', ok: reachesEnd },
    {
      label: 'Karar dalları (E / H)',
      ok: nodes.some((n) => n.kind === 'decision') && decisionIssues.length === 0,
    },
    ...(expectedLoop ? [{ label: 'Döngü geri bağlantısı', ok: hasCycle }] : []),
  ];

  return items;
}

export function FlowchartEditor({
  value,
  onChange,
  initialTemplate,
  expectedLoop = true,
  readOnly = false,
}: FlowchartEditorProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [pendingBranchLabel, setPendingBranchLabel] = useState<'E' | 'H' | ''>('');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragOffset = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const dragStartPos = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const selectedNode = useMemo(
    () => value.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [value.nodes, selectedNodeId],
  );

  const checks = useMemo(
    () => computeClientStructuralPreview(value, expectedLoop),
    [value, expectedLoop],
  );

  const resolveEdgeLabel = (sourceNode: FlowchartNode | null | undefined): FlowchartEdge['label'] =>
    sourceNode?.kind === 'decision' ? pendingBranchLabel || 'E' : '';

  const addNode = (kind: FlowchartNodeKind) => {
    if (readOnly) return;
    const id = `node_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const maxY = value.nodes.reduce((m, n) => Math.max(m, n.y), 40);
    const defaultLabel =
      kind === 'start'
        ? 'Başla'
        : kind === 'end'
          ? 'Bitir'
          : kind === 'io'
            ? 'Değer oku / yazdır'
            : kind === 'decision'
              ? 'Koşul ?'
              : 'İşlem adımı';
    const sourceNode = connectFromId
      ? (value.nodes.find((n) => n.id === connectFromId) ?? null)
      : null;
    const nextNode: FlowchartNode = {
      id,
      kind,
      label: defaultLabel,
      x: sourceNode ? Math.min(460, Math.max(8, sourceNode.x)) : 240,
      y: sourceNode ? Math.min(540, sourceNode.y + 92) : Math.min(540, maxY + 84),
    };
    let nextEdges: FlowchartEdge[] = value.edges;
    if (sourceNode) {
      nextEdges = [
        ...value.edges,
        {
          id: `edge_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          from: sourceNode.id,
          to: id,
          label: resolveEdgeLabel(sourceNode),
        },
      ];
      setConnectFromId(null);
      setPendingBranchLabel('');
    }
    onChange({
      ...value,
      nodes: [...value.nodes, nextNode],
      edges: nextEdges,
    });
    setSelectedNodeId(id);
  };

  const updateNodeLabel = (id: string, label: string) => {
    if (readOnly) return;
    onChange({
      ...value,
      nodes: value.nodes.map((n) => (n.id === id ? { ...n, label } : n)),
    });
  };

  const deleteNode = (id: string) => {
    if (readOnly) return;
    onChange({
      nodes: value.nodes.filter((n) => n.id !== id),
      edges: value.edges.filter((e) => e.from !== id && e.to !== id),
    });
    if (selectedNodeId === id) setSelectedNodeId(null);
    if (connectFromId === id) {
      setConnectFromId(null);
      setPendingBranchLabel('');
    }
  };

  const deleteEdge = (edgeId: string) => {
    if (readOnly) return;
    onChange({
      ...value,
      edges: value.edges.filter((e) => e.id !== edgeId),
    });
  };

  const handleNodeClick = (node: FlowchartNode) => {
    if (connectFromId) {
      if (connectFromId !== node.id) {
        const sourceNode = value.nodes.find((n) => n.id === connectFromId);
        const edgeLabel = resolveEdgeLabel(sourceNode);
        const existingIndex = value.edges.findIndex(
          (e) => e.from === connectFromId && e.to === node.id,
        );
        const nextEdges: FlowchartEdge[] =
          existingIndex >= 0
            ? value.edges.map((e, idx) =>
                idx === existingIndex ? { ...e, label: edgeLabel } : e,
              )
            : [
                ...value.edges,
                {
                  id: `edge_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  from: connectFromId,
                  to: node.id,
                  label: edgeLabel,
                },
              ];
        onChange({
          ...value,
          edges: nextEdges,
        });
      }
      setConnectFromId(null);
      setPendingBranchLabel('');
      return;
    }
    setSelectedNodeId(node.id);
  };

  const handlePointerDown = (e: React.PointerEvent, node: FlowchartNode) => {
    if (readOnly || connectFromId) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragOffset.current = {
      dx: e.clientX - rect.left - node.x,
      dy: e.clientY - rect.top - node.y,
    };
    dragStartPos.current = { x: e.clientX, y: e.clientY, active: false };
    setDraggingId(node.id);
    setSelectedNodeId(node.id);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingId || readOnly) return;
    if (dragStartPos.current && !dragStartPos.current.active) {
      const moved = Math.hypot(
        e.clientX - dragStartPos.current.x,
        e.clientY - dragStartPos.current.y,
      );
      if (moved < 4) return;
      dragStartPos.current.active = true;
    }
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const draggingNode = value.nodes.find((n) => n.id === draggingId);
    const width = draggingNode?.kind === 'decision' ? 168 : NODE_WIDTH;
    const height = draggingNode?.kind === 'decision' ? 68 : NODE_HEIGHT;
    const nextX = Math.max(8, Math.min(640 - width - 8, e.clientX - rect.left - dragOffset.current.dx));
    const nextY = Math.max(8, Math.min(620 - height - 8, e.clientY - rect.top - dragOffset.current.dy));
    onChange({
      ...value,
      nodes: value.nodes.map((n) =>
        n.id === draggingId ? { ...n, x: Math.round(nextX), y: Math.round(nextY) } : n,
      ),
    });
  };

  const handlePointerUp = () => {
    setDraggingId(null);
    dragStartPos.current = null;
  };

  const startConnection = (branchLabel: 'E' | 'H' | '' = '') => {
    if (!selectedNodeId || readOnly) return;
    setConnectFromId(selectedNodeId);
    setPendingBranchLabel(branchLabel);
  };

  const renderShapeClasses = (kind: FlowchartNodeKind, isSelected: boolean, isConnectSource: boolean) => {
    if (kind === 'decision') {
      return 'absolute select-none flex items-center justify-center text-center px-6 py-2 text-xs font-medium cursor-pointer';
    }
    const base =
      'absolute select-none flex items-center justify-center text-center px-2.5 py-1.5 text-xs font-medium transition-colors border cursor-pointer ';
    const ring =
      isConnectSource || isSelected
        ? 'border-[var(--accent-petrol)] bg-[#EBF5EF] text-[var(--ink-primary)] ring-2 ring-[var(--accent-petrol)]'
        : 'border-[var(--border-strong)] bg-white text-[var(--ink-primary)] hover:border-[var(--accent-petrol)]';

    if (kind === 'start' || kind === 'end') {
      return `${base}${ring} rounded-full font-semibold`;
    }
    if (kind === 'io') {
      return `${base}${ring} -skew-x-12 rounded-sm`;
    }
    return `${base}${ring} rounded-sm`;
  };

  return (
    <div className="border border-[var(--border-hairline)] rounded-md bg-white overflow-hidden">
      {/* Toolbar */}
      {!readOnly && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-[var(--ink-secondary)] mr-1">Şekil Ekle:</span>
            {(['start', 'io', 'process', 'decision', 'end'] as FlowchartNodeKind[]).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => addNode(kind)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--border-hairline)] bg-white text-[var(--ink-primary)] hover:border-[var(--accent-petrol)]"
              >
                <Plus className="w-3 h-3 text-[var(--accent-petrol)]" />
                <span>{KIND_LABELS[kind]}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onChange(initialTemplate)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded border border-[var(--border-hairline)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--bg-paper)]"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Başlangıca Dön</span>
          </button>
        </div>
      )}

      {/* Selected node inspector */}
      {!readOnly && (
        <div
          className={`px-3 py-2 border-b border-[var(--border-hairline)] flex flex-wrap items-center gap-2 text-xs ${
            connectFromId ? 'bg-[#EBF5EF]' : 'bg-[#FAF8F5]'
          }`}
        >
          {connectFromId ? (
            <div className="flex flex-wrap items-center gap-2 text-[var(--accent-petrol)] font-medium w-full">
              <span>
                {pendingBranchLabel ? `[${pendingBranchLabel} Kolu]` : '[Ok Bağlantısı]'} Bağlanacak hedef kutuya tuvalde tıklayın, yeni şekil ekleyin veya seçin:
              </span>
              {value.nodes
                .filter((n) => n.id !== connectFromId)
                .map((target) => (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => handleNodeClick(target)}
                    className="px-2 py-0.5 rounded border border-[var(--accent-petrol)] bg-white text-[var(--ink-primary)] hover:bg-[var(--accent-petrol)] hover:text-white transition-colors cursor-pointer"
                  >
                    → {target.label}
                  </button>
                ))}
              <button
                type="button"
                onClick={() => {
                  setConnectFromId(null);
                  setPendingBranchLabel('');
                }}
                className="ml-auto px-2.5 py-0.5 rounded border border-[var(--border-strong)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--bg-paper)] cursor-pointer"
              >
                İptal
              </button>
            </div>
          ) : selectedNode ? (
            <>
              <span className="font-semibold text-[var(--ink-secondary)]">
                Seçili ({KIND_LABELS[selectedNode.kind]}):
              </span>
              <input
                type="text"
                value={selectedNode.label}
                onChange={(e) => updateNodeLabel(selectedNode.id, e.target.value)}
                className="flex-1 min-w-[180px] px-2.5 py-1 rounded border border-[var(--border-strong)] bg-white text-xs text-[var(--ink-primary)]"
                placeholder="Düğüm metnini yazın..."
              />
              {selectedNode.kind === 'decision' ? (
                <>
                  <button
                    type="button"
                    onClick={() => startConnection('E')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--accent-petrol)] text-white"
                  >
                    <ArrowRight className="w-3 h-3" />
                    <span>E Kolu Bağla</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startConnection('H')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--accent-burgundy)] text-white"
                  >
                    <ArrowRight className="w-3 h-3" />
                    <span>H Kolu Bağla</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => startConnection('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--accent-petrol)] text-white"
                >
                  <ArrowRight className="w-3 h-3" />
                  <span>Sonraki Düğüme Bağla</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => deleteNode(selectedNode.id)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--status-fail)] text-[var(--status-fail)] bg-white"
                aria-label="Düğümü sil"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <span className="text-[var(--ink-muted)]">
              Düzenlemek, taşımak veya bağlamak için diyagramdaki bir düğüme tıklayın.
            </span>
          )}
        </div>
      )}

      {/* Scrollable interactive canvas */}
      <div className="overflow-x-auto bg-[#FCFBF9]">
        <div
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative w-[640px] h-[620px] mx-auto border-x border-[var(--border-hairline)] bg-[radial-gradient(#D8D3C8_1px,transparent_1px)] [background-size:18px_18px]"
        >
          {/* Directed edges SVG layer */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <defs>
              <marker
                id="algolab-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1B4D3E" />
              </marker>
            </defs>
            {value.edges.map((edge) => {
              const from = value.nodes.find((n) => n.id === edge.from);
              const to = value.nodes.find((n) => n.id === edge.to);
              if (!from || !to) return null;

              const fromW = from.kind === 'decision' ? 168 : NODE_WIDTH;
              const fromH = from.kind === 'decision' ? 68 : NODE_HEIGHT;
              const toW = to.kind === 'decision' ? 168 : NODE_WIDTH;
              const toH = to.kind === 'decision' ? 68 : NODE_HEIGHT;

              const x1 = from.x + fromW / 2;
              const y1 = from.y + fromH / 2;
              const x2 = to.x + toW / 2;
              const y2 = to.y + toH / 2;

              // Curve back-edges (loop going upward) slightly to the right so they remain distinct
              const isBackEdge = y2 < y1;
              const midX = isBackEdge ? Math.max(x1, x2) + 95 : (x1 + x2) / 2;
              const midY = (y1 + y2) / 2;

              // Compute target entry point clamped near node box edge
              const dx = x2 - midX;
              const dy = y2 - midY;
              const dist = Math.hypot(dx, dy) || 1;
              const endX = x2 - (dx / dist) * (toW * 0.42);
              const endY = y2 - (dy / dist) * (toH * 0.56);

              const pathD = isBackEdge
                ? `M ${x1} ${y1} Q ${midX} ${midY} ${endX} ${endY}`
                : `M ${x1} ${y1} L ${endX} ${endY}`;

              return (
                <g key={edge.id}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#1B4D3E"
                    strokeWidth="1.75"
                    markerEnd="url(#algolab-arrow)"
                  />
                  {edge.label && (
                    <g transform={`translate(${(x1 + endX) / 2 + (isBackEdge ? 38 : 0)}, ${(y1 + endY) / 2})`}>
                      <rect x="-11" y="-10" width="22" height="18" rx="3" fill="#FAF8F5" stroke="#1B4D3E" strokeWidth="1" />
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill={edge.label === 'H' ? '#8B2635' : '#1B4D3E'}
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Nodes */}
          {value.nodes.map((node) => {
            const isSelected = node.id === selectedNodeId;
            const isSource = node.id === connectFromId;
            const isDecision = node.kind === 'decision';
            const width = isDecision ? 168 : NODE_WIDTH;
            const height = isDecision ? 68 : NODE_HEIGHT;
            return (
              <div
                key={node.id}
                role="button"
                tabIndex={0}
                onPointerDown={(e) => handlePointerDown(e, node)}
                onClick={() => handleNodeClick(node)}
                style={{
                  left: `${node.x}px`,
                  top: `${node.y}px`,
                  width: `${width}px`,
                  minHeight: `${height}px`,
                }}
                className={renderShapeClasses(node.kind, isSelected, isSource)}
              >
                {isDecision && (
                  <svg
                    viewBox="0 0 168 68"
                    className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                    aria-hidden="true"
                  >
                    <polygon
                      points="84,2 166,34 84,66 2,34"
                      fill={isSource || isSelected ? '#EBF5EF' : '#FFFFFF'}
                      stroke={isSource || isSelected ? '#1B4D3E' : '#8C8577'}
                      strokeWidth={isSource || isSelected ? '2.25' : '1.5'}
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                <span
                  className={
                    isDecision
                      ? 'relative z-10 block leading-tight text-[var(--ink-primary)] break-words max-w-[116px]'
                      : node.kind === 'io'
                        ? 'skew-x-12 block leading-tight'
                        : 'block leading-tight'
                  }
                >
                  {node.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edge list & Structural verification strip */}
      <div className="p-3 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] space-y-2.5 text-xs">
        <div className="flex flex-wrap gap-2">
          {checks.map((c) => (
            <span
              key={c.label}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                c.ok
                  ? 'border-[var(--status-pass)] bg-[var(--status-pass-bg)] text-[var(--status-pass)]'
                  : 'border-[var(--status-warn)] bg-[var(--status-warn-bg)] text-[var(--status-warn)]'
              }`}
            >
              {c.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
              <span>{c.label}</span>
            </span>
          ))}
        </div>

        {!readOnly && value.edges.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[var(--border-hairline)]">
            <span className="text-[var(--ink-secondary)] font-medium mr-1">Bağlantılar:</span>
            {value.edges.map((edge) => {
              const fromLabel = value.nodes.find((n) => n.id === edge.from)?.label.slice(0, 14) ?? '?';
              const toLabel = value.nodes.find((n) => n.id === edge.to)?.label.slice(0, 14) ?? '?';
              return (
                <span
                  key={edge.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[var(--border-hairline)]"
                >
                  <span>
                    {fromLabel} →{edge.label ? `[${edge.label}] ` : ' '}
                    {toLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteEdge(edge.id)}
                    className="text-[var(--status-fail)] hover:underline ml-0.5"
                    aria-label="Bağlantıyı kaldır"
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
