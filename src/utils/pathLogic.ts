export interface Point2D {
  x: number;
  y: number;
}

export interface ScreenObstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

export interface CompletedPipeLine {
  pairId: string;
  points: Point2D[];
  color: string;
}

function ccw(A: Point2D, B: Point2D, C: Point2D): boolean {
  return (C.y - A.y) * (B.x - A.x) > (B.y - A.y) * (C.x - A.x);
}

export function segmentsIntersect(A: Point2D, B: Point2D, C: Point2D, D: Point2D): boolean {
  if (
    Math.max(A.x, B.x) < Math.min(C.x, D.x) ||
    Math.max(C.x, D.x) < Math.min(A.x, B.x) ||
    Math.max(A.y, B.y) < Math.min(C.y, D.y) ||
    Math.max(C.y, D.y) < Math.min(A.y, B.y)
  ) {
    return false;
  }
  return ccw(A, C, D) !== ccw(B, C, D) && ccw(A, B, C) !== ccw(A, B, D);
}

export function segmentHitsObstacle(
  A: Point2D,
  B: Point2D,
  obstacles: ScreenObstacle[],
  padding = 6
): boolean {
  for (const obs of obstacles) {
    const left = obs.x - obs.w / 2 - padding;
    const right = obs.x + obs.w / 2 + padding;
    const top = obs.y - obs.h / 2 - padding;
    const bottom = obs.y + obs.h / 2 + padding;

    if (B.x >= left && B.x <= right && B.y >= top && B.y <= bottom) return true;
    if (A.x >= left && A.x <= right && A.y >= top && A.y <= bottom) return true;

    const tl = { x: left, y: top };
    const tr = { x: right, y: top };
    const br = { x: right, y: bottom };
    const bl = { x: left, y: bottom };

    if (
      segmentsIntersect(A, B, tl, tr) ||
      segmentsIntersect(A, B, tr, br) ||
      segmentsIntersect(A, B, br, bl) ||
      segmentsIntersect(A, B, bl, tl)
    ) {
      return true;
    }
  }
  return false;
}

export function pointToSegmentDistance(P: Point2D, V: Point2D, W: Point2D): number {
  const l2 = (V.x - W.x) ** 2 + (V.y - W.y) ** 2;
  if (l2 === 0) return Math.hypot(P.x - V.x, P.y - V.y);
  let t = ((P.x - V.x) * (W.x - V.x) + (P.y - V.y) * (W.y - V.y)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(P.x - (V.x + t * (W.x - V.x)), P.y - (V.y + t * (W.y - V.y)));
}

export function segmentCrossesExistingLines(
  A: Point2D,
  B: Point2D,
  completedLines: CompletedPipeLine[],
  minClearance = 5
): boolean {
  for (const line of completedLines) {
    const pts = line.points;
    for (let i = 0; i < pts.length - 1; i++) {
      if (segmentsIntersect(A, B, pts[i], pts[i + 1])) {
        return true;
      }
      if (minClearance > 0 && pointToSegmentDistance(B, pts[i], pts[i + 1]) < minClearance) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Smart 2D Grid A* Pathfinder that computes a non-intersecting route around
 * obstacles, other nodes, and existing completed pipes, then simplifies and
 * smooths it into an organic conduit curve.
 */
export function computeSmartNonIntersectingPath(
  start: Point2D,
  end: Point2D,
  obstacles: ScreenObstacle[],
  completedLines: CompletedPipeLine[],
  otherNodes: Point2D[],
  viewportW: number,
  viewportH: number
): Point2D[] | null {
  // First check if a direct 3-point curve is completely clear
  const midDirect = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
  const hitsOtherNode = (A: Point2D, B: Point2D) => {
    for (const n of otherNodes) {
      if (
        Math.hypot(n.x - start.x, n.y - start.y) > 10 &&
        Math.hypot(n.x - end.x, n.y - end.y) > 10
      ) {
        if (pointToSegmentDistance(n, A, B) < 28) return true;
      }
    }
    return false;
  };

  if (
    !segmentHitsObstacle(start, end, obstacles, 10) &&
    !segmentCrossesExistingLines(start, end, completedLines, 10) &&
    !hitsOtherNode(start, end)
  ) {
    return [start, midDirect, end];
  }

  // Otherwise run fast A* on a 36x28 grid across the playfield
  const cols = 36;
  const rows = 28;
  const minX = 20;
  const maxX = Math.max(200, viewportW - 20);
  const minY = 85;
  const maxY = Math.max(200, viewportH - 65);
  const cellW = (maxX - minX) / (cols - 1);
  const cellH = (maxY - minY) / (rows - 1);

  const toGrid = (p: Point2D) => ({
    c: Math.max(0, Math.min(cols - 1, Math.round((p.x - minX) / cellW))),
    r: Math.max(0, Math.min(rows - 1, Math.round((p.y - minY) / cellH))),
  });

  const toScreen = (c: number, r: number): Point2D => ({
    x: minX + c * cellW,
    y: minY + r * cellH,
  });

  const sGrid = toGrid(start);
  const eGrid = toGrid(end);

  // Precompute blocked cells
  const blocked = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((c === sGrid.c && r === sGrid.r) || (c === eGrid.c && r === eGrid.r)) continue;
      const pt = toScreen(c, r);

      // Check obstacle box
      let isBlocked = false;
      for (const obs of obstacles) {
        if (
          pt.x >= obs.x - obs.w / 2 - 12 &&
          pt.x <= obs.x + obs.w / 2 + 12 &&
          pt.y >= obs.y - obs.h / 2 - 12 &&
          pt.y <= obs.y + obs.h / 2 + 12
        ) {
          isBlocked = true;
          break;
        }
      }
      if (!isBlocked) {
        for (const n of otherNodes) {
          if (
            Math.hypot(n.x - start.x, n.y - start.y) > 12 &&
            Math.hypot(n.x - end.x, n.y - end.y) > 12 &&
            Math.hypot(pt.x - n.x, pt.y - n.y) < 30
          ) {
            isBlocked = true;
            break;
          }
        }
      }
      if (!isBlocked) {
        for (const line of completedLines) {
          for (let i = 0; i < line.points.length - 1; i++) {
            if (pointToSegmentDistance(pt, line.points[i], line.points[i + 1]) < 14) {
              isBlocked = true;
              break;
            }
          }
          if (isBlocked) break;
        }
      }
      if (isBlocked) blocked[r * cols + c] = 1;
    }
  }

  const gScore = new Float32Array(cols * rows).fill(Infinity);
  const parent = new Int32Array(cols * rows).fill(-1);
  const closed = new Uint8Array(cols * rows);

  const startIdx = sGrid.r * cols + sGrid.c;
  const endIdx = eGrid.r * cols + eGrid.c;
  gScore[startIdx] = 0;

  const open: number[] = [startIdx];
  const dirs = [
    [-1, 0, 1],
    [1, 0, 1],
    [0, -1, 1],
    [0, 1, 1],
    [-1, -1, 1.414],
    [1, -1, 1.414],
    [-1, 1, 1.414],
    [1, 1, 1.414],
  ];

  let found = false;
  while (open.length > 0) {
    // Pop node with lowest f = g + h
    let bestI = 0;
    let bestF = Infinity;
    for (let i = 0; i < open.length; i++) {
      const idx = open[i];
      const c = idx % cols;
      const r = Math.floor(idx / cols);
      const h = Math.hypot(c - eGrid.c, r - eGrid.r);
      const f = gScore[idx] + h;
      if (f < bestF) {
        bestF = f;
        bestI = i;
      }
    }

    const curr = open.splice(bestI, 1)[0];
    if (curr === endIdx) {
      found = true;
      break;
    }
    closed[curr] = 1;

    const cc = curr % cols;
    const cr = Math.floor(curr / cols);
    const currPt = curr === startIdx ? start : toScreen(cc, cr);

    for (const [dc, dr, cost] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      const nIdx = nr * cols + nc;
      if (closed[nIdx] || blocked[nIdx]) continue;

      const nextPt = nIdx === endIdx ? end : toScreen(nc, nr);
      if (
        segmentHitsObstacle(currPt, nextPt, obstacles, 6) ||
        segmentCrossesExistingLines(currPt, nextPt, completedLines, 5)
      ) {
        continue;
      }

      const tentativeG = gScore[curr] + cost;
      if (tentativeG < gScore[nIdx]) {
        gScore[nIdx] = tentativeG;
        parent[nIdx] = curr;
        if (!open.includes(nIdx)) {
          open.push(nIdx);
        }
      }
    }
  }

  if (!found) return null;

  // Reconstruct raw path
  const rawPts: Point2D[] = [end];
  let trace = parent[endIdx];
  while (trace !== -1 && trace !== startIdx) {
    const tc = trace % cols;
    const tr = Math.floor(trace / cols);
    rawPts.push(toScreen(tc, tr));
    trace = parent[trace];
  }
  rawPts.push(start);
  rawPts.reverse();

  // Line-of-sight string-pulling simplification
  const simplified: Point2D[] = [rawPts[0]];
  let anchorIdx = 0;
  for (let i = 2; i < rawPts.length; i++) {
    const A = rawPts[anchorIdx];
    const B = rawPts[i];
    if (
      segmentHitsObstacle(A, B, obstacles, 9) ||
      segmentCrossesExistingLines(A, B, completedLines, 8) ||
      hitsOtherNode(A, B)
    ) {
      simplified.push(rawPts[i - 1]);
      anchorIdx = i - 1;
    }
  }
  simplified.push(rawPts[rawPts.length - 1]);

  // Subdivide corners slightly for smooth visual curve
  if (simplified.length <= 2) {
    return [
      simplified[0],
      {
        x: (simplified[0].x + simplified[1].x) / 2,
        y: (simplified[0].y + simplified[1].y) / 2,
      },
      simplified[1],
    ];
  }

  const smoothed: Point2D[] = [simplified[0]];
  for (let i = 1; i < simplified.length - 1; i++) {
    const prev = simplified[i - 1];
    const curr = simplified[i];
    const next = simplified[i + 1];
    const p1 = { x: curr.x * 0.75 + prev.x * 0.25, y: curr.y * 0.75 + prev.y * 0.25 };
    const p2 = { x: curr.x * 0.75 + next.x * 0.25, y: curr.y * 0.75 + next.y * 0.25 };
    if (
      !segmentHitsObstacle(smoothed[smoothed.length - 1], p1, obstacles, 5) &&
      !segmentCrossesExistingLines(smoothed[smoothed.length - 1], p1, completedLines, 4) &&
      !segmentHitsObstacle(p1, p2, obstacles, 5) &&
      !segmentCrossesExistingLines(p1, p2, completedLines, 4)
    ) {
      smoothed.push(p1, p2);
    } else {
      smoothed.push(curr);
    }
  }
  smoothed.push(simplified[simplified.length - 1]);

  return smoothed;
}
