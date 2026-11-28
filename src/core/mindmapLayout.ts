// Pure layout for the Home concept map: given the container size and which
// branches are expanded, returns every branch curve and node position.
import {
  MINDMAP_TREE,
  MINDMAP_LEVEL1_COLORS,
  MINDMAP_LEVEL2_COLOR,
  MINDMAP_LEVEL3_COLOR,
  type MindmapNode,
} from '../content/roadmapContent.ts';

// Branch thickness tapers from a smooth trunk at the parent end to a crisp
// tip at the child end, one pair per tree depth.
const THICKNESS: Array<[number, number]> = [[6.5, 2.2], [3.6, 1.6], [2.4, 1.2]];
const CHILD_SPACING = 40;
const ROW_GAP = 16;

export interface MindmapBranch {
  key: number;
  nodeId: string;
  rootId: string;
  tab?: string;
  depth: number;
  d: string;
  center: string;
  dist: number;
  color: string;
}

export interface MindmapPlacedNode {
  node: MindmapNode;
  rootId: string;
  side: 'left' | 'right';
  x: number;
  y: number;
  depth: number;
  color: string;
}

export interface MindmapLayout {
  height: number;
  cx: number;
  cy: number;
  branches: MindmapBranch[];
  nodes: MindmapPlacedNode[];
}

function colorForDepth(depth: number, node: MindmapNode): string {
  if (depth === 0) return MINDMAP_LEVEL1_COLORS[node.id] || MINDMAP_LEVEL2_COLOR;
  if (depth === 1) return MINDMAP_LEVEL2_COLOR;
  return MINDMAP_LEVEL3_COLOR;
}

/** Filled tapered ribbon path from (x0,y0) to (x1,y1) with graceful S-curve edges. */
export function taperedBranchPath(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number): string {
  const dx = x1 - x0;
  const c1x = x0 + dx * 0.44;
  const c2x = x0 + dx * 0.56;
  const hw0 = w0 / 2;
  const hw1 = w1 / 2;
  return `M ${x0} ${y0 - hw0} `
    + `C ${c1x} ${y0 - hw0}, ${c2x} ${y1 - hw1}, ${x1} ${y1 - hw1} `
    + `L ${x1} ${y1 + hw1} `
    + `C ${c2x} ${y1 + hw1}, ${c1x} ${y0 + hw0}, ${x0} ${y0 + hw0} Z`;
}

/** Centerline the decorative "quantum pulse" dots travel along. */
export function branchCenterline(x0: number, y0: number, x1: number, y1: number): string {
  const dx = x1 - x0;
  const c1x = x0 + dx * 0.44;
  const c2x = x0 + dx * 0.56;
  return `M ${x0} ${y0} C ${c1x} ${y0}, ${c2x} ${y1}, ${x1} ${y1}`;
}

export function layoutMindmap({ w, h, expanded }: { w: number; h: number; expanded: Set<string> }): MindmapLayout {
  function maxOpenDepth(node: MindmapNode): number {
    if (!node.children || !expanded.has(node.id)) return 0;
    return 1 + Math.max(0, ...node.children.map(maxOpenDepth));
  }

  const leftNodes = MINDMAP_TREE.filter((n) => n.side === 'left');
  const rightNodes = MINDMAP_TREE.filter((n) => n.side === 'right');
  const leftOpenDepth = Math.max(0, ...leftNodes.map(maxOpenDepth));
  const rightOpenDepth = Math.max(0, ...rightNodes.map(maxOpenDepth));

  // Shift center slightly when one side is expanded so nested sub-branches never clip off-canvas.
  const depthBias = leftOpenDepth - rightOpenDepth;
  const cx = w * (0.5 + Math.max(-0.07, Math.min(0.08, depthBias * 0.04)));

  const baseColOffset = Math.max(228, Math.min(w * 0.27, 310));
  const leftColOffset = leftOpenDepth >= 2 ? Math.min(baseColOffset, w * 0.22) : baseColOffset;
  const rightColOffset = rightOpenDepth >= 2 ? Math.min(baseColOffset, w * 0.22) : baseColOffset;

  const childOffsets = w < 960 ? [116, 102] : [136, 118];
  const rowSpacing = Math.max(48, Math.min(60, (h - 48) / 8));

  const branches: MindmapBranch[] = [];
  const nodes: MindmapPlacedNode[] = [];

  function subtreeHalfExtent(node: MindmapNode): number {
    if (!node.children || !expanded.has(node.id)) return 0;
    const n = node.children.length;
    let maxExtent = 0;
    node.children.forEach((child, i) => {
      const extent = Math.abs((i - (n - 1) / 2) * CHILD_SPACING) + subtreeHalfExtent(child);
      if (extent > maxExtent) maxExtent = extent;
    });
    return maxExtent + 10;
  }

  const minRowHalfExtent = (rowSpacing - ROW_GAP) / 2;

  function measureColumn(colNodes: MindmapNode[]) {
    const halfExtents = colNodes.map((n) => Math.max(minRowHalfExtent, subtreeHalfExtent(n)));
    const centers: number[] = [];
    let cursor = 0;
    halfExtents.forEach((half, i) => {
      cursor = i === 0 ? half : cursor + halfExtents[i - 1] + ROW_GAP + half;
      centers.push(cursor);
    });
    const columnHeight = halfExtents.length
      ? centers[centers.length - 1] + halfExtents[halfExtents.length - 1]
      : 0;
    return { nodes: colNodes, centers, columnHeight };
  }

  const leftCol = measureColumn(leftNodes);
  const rightCol = measureColumn(rightNodes);
  const height = Math.max(h, Math.max(leftCol.columnHeight, rightCol.columnHeight) + 52);
  const cy = height / 2;

  function addBranch(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    depth: number,
    color: string,
    node: MindmapNode,
    rootId: string,
  ) {
    const [w0, w1] = THICKNESS[Math.min(depth, THICKNESS.length - 1)];
    branches.push({
      key: branches.length,
      nodeId: node.id,
      rootId,
      tab: node.tab,
      depth,
      d: taperedBranchPath(x0, y0, x1, y1, w0, w1),
      center: branchCenterline(x0, y0, x1, y1),
      dist: Math.hypot(x1 - x0, y1 - y0),
      color,
    });
  }

  function placeChildren(
    parent: MindmapNode,
    rootId: string,
    parentX: number,
    parentY: number,
    side: 'left' | 'right',
    depth: number,
  ) {
    if (!parent.children || !expanded.has(parent.id)) return;
    const offset = childOffsets[depth - 1] || childOffsets[childOffsets.length - 1];
    const rawX = parentX + (side === 'left' ? -offset : offset);
    const x = Math.max(88, Math.min(w - 88, rawX));
    const n = parent.children.length;
    parent.children.forEach((child, i) => {
      const y = parentY + (i - (n - 1) / 2) * CHILD_SPACING;
      const color = colorForDepth(depth, child);
      addBranch(parentX, parentY, x, y, depth, color, child, rootId);
      nodes.push({ node: child, rootId, side, x, y, depth, color });
      placeChildren(child, rootId, x, y, side, depth + 1);
    });
  }

  const layoutColumn = (col: ReturnType<typeof measureColumn>, side: 'left' | 'right', offset: number) => {
    const yOffset = cy - col.columnHeight / 2;
    const halfH = Math.max(1, col.columnHeight / 2);
    const arcBoost = w >= 920 ? 34 : 18;
    const dir = side === 'left' ? -1 : 1;
    return col.nodes.map((node, i) => {
      const y = col.centers[i] + yOffset;
      const normY = Math.max(-1, Math.min(1, (y - cy) / halfH));
      // Bow middle rows gently outward around the center hub for generous clearance.
      const bow = Math.cos(normY * Math.PI * 0.48) * arcBoost;
      const rightPad = w >= 1000 ? 144 : 134;
      const leftPad = 112;
      const x = Math.max(leftPad, Math.min(w - rightPad, cx + dir * (offset + bow)));
      return { node, side, x, y };
    });
  };

  const hubAnchorOffset = 58;
  [
    ...layoutColumn(leftCol, 'left', leftColOffset),
    ...layoutColumn(rightCol, 'right', rightColOffset),
  ].forEach(({ node, side, x, y }) => {
    const color = colorForDepth(0, node);
    const rootX = cx + (side === 'left' ? -hubAnchorOffset : hubAnchorOffset);
    addBranch(rootX, cy, x, y, 0, color, node, node.id);
    nodes.push({ node, rootId: node.id, side, x, y, depth: 0, color });
    placeChildren(node, node.id, x, y, side, 1);
  });

  return { height, cx, cy, branches, nodes };
}
