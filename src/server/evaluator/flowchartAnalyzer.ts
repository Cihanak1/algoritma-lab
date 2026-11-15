import type { FlowchartData, FlowchartStructuralCheck } from '../../shared/types.js';

export function analyzeFlowchartStructure(
  data: FlowchartData | undefined,
  options?: { expectedLoop?: boolean },
): FlowchartStructuralCheck {
  if (!data || data.nodes.length === 0) {
    return {
      hasStart: false,
      hasEnd: false,
      disconnectedNodeIds: [],
      decisionsMissingBranches: [],
      hasReachablePathToEnd: false,
      hasLoopBackEdge: false,
      passedChecks: 0,
      totalChecks: 5,
      notes: ['Akış diyagramı boş bırakılmış.'],
    };
  }

  const { nodes, edges } = data;
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const startNodes = nodes.filter((n) => n.kind === 'start');
  const endNodes = nodes.filter((n) => n.kind === 'end');

  const hasStart = startNodes.length === 1;
  const hasEnd = endNodes.length >= 1;

  // Build adjacency lists
  const outgoing = new Map<string, typeof edges>();
  const incomingCount = new Map<string, number>();
  for (const n of nodes) {
    outgoing.set(n.id, []);
    incomingCount.set(n.id, 0);
  }
  for (const e of edges) {
    if (nodeMap.has(e.from) && nodeMap.has(e.to)) {
      outgoing.get(e.from)!.push(e);
      incomingCount.set(e.to, (incomingCount.get(e.to) ?? 0) + 1);
    }
  }

  // Reachability from Start via BFS
  const visited = new Set<string>();
  const queue: string[] = startNodes.map((s) => s.id);
  for (const id of queue) visited.add(id);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const edge of outgoing.get(curr) ?? []) {
      if (!visited.has(edge.to)) {
        visited.add(edge.to);
        queue.push(edge.to);
      }
    }
  }

  const disconnectedNodeIds = nodes
    .filter((n) => {
      if (n.kind === 'start') return (outgoing.get(n.id)?.length ?? 0) === 0;
      return !visited.has(n.id);
    })
    .map((n) => n.id);

  const hasReachablePathToEnd = endNodes.some((e) => visited.has(e.id));

  // Check decision branches (E and H or at least 2 outgoing edges)
  const decisionNodes = nodes.filter((n) => n.kind === 'decision');
  const decisionsMissingBranches = decisionNodes
    .filter((d) => {
      const outs = outgoing.get(d.id) ?? [];
      if (outs.length < 2) return true;
      const labels = new Set(outs.map((o) => o.label).filter(Boolean));
      if (labels.size > 0 && (!labels.has('E') || !labels.has('H'))) {
        return true;
      }
      return false;
    })
    .map((d) => d.id);

  // Cycle detection via DFS from start nodes
  let hasLoopBackEdge = false;
  const color = new Map<string, 0 | 1 | 2>();
  for (const n of nodes) color.set(n.id, 0);

  const dfs = (u: string) => {
    color.set(u, 1);
    for (const edge of outgoing.get(u) ?? []) {
      const c = color.get(edge.to) ?? 0;
      if (c === 1) {
        hasLoopBackEdge = true;
      } else if (c === 0) {
        dfs(edge.to);
      }
    }
    color.set(u, 2);
  };

  for (const s of startNodes) {
    if (color.get(s.id) === 0) dfs(s.id);
  }

  const notes: string[] = [];
  let passedChecks = 0;
  const totalChecks = 5;

  if (hasStart && hasEnd) {
    passedChecks++;
  } else {
    if (!hasStart) notes.push('Diyagramda tam olarak 1 adet "Başla" düğümü bulunmalıdır.');
    if (!hasEnd) notes.push('Diyagramda en az 1 adet "Bitir" düğümü bulunmalıdır.');
  }

  if (disconnectedNodeIds.length === 0) {
    passedChecks++;
  } else {
    notes.push(`${disconnectedNodeIds.length} adet düğüm Başla akışından erişilemiyor (kopuk düğüm).`);
  }

  if (hasReachablePathToEnd) {
    passedChecks++;
  } else {
    notes.push('"Başla" düğümünden "Bitir" düğümüne ulaşan eksiksiz bir yol kurulmamış.');
  }

  if (decisionNodes.length > 0 && decisionsMissingBranches.length === 0) {
    passedChecks++;
  } else if (decisionNodes.length === 0) {
    notes.push('Akışta hiç Karar (baklava) düğümü kullanılmamış.');
  } else {
    notes.push('Karar düğümlerinden birinin Evet (E) veya Hayır (H) çıkış oku eksik.');
  }

  if (options?.expectedLoop) {
    if (hasLoopBackEdge) {
      passedChecks++;
    } else {
      notes.push('Problem tekrar/döngü gerektiriyor ancak diyagramda döngü geri bağlantısı bulunamadı.');
    }
  } else {
    passedChecks++;
  }

  if (notes.length === 0) {
    notes.push('Akış diyagramı yapısal bütünlük, karar dalları ve döngü bağlantıları açısından eksiksiz.');
  }

  return {
    hasStart,
    hasEnd,
    disconnectedNodeIds,
    decisionsMissingBranches,
    hasReachablePathToEnd,
    hasLoopBackEdge,
    passedChecks,
    totalChecks,
    notes,
  };
}
