import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { shouldShowCabinetDiagram } from "../../utils/searchLogic";

const NODE_WIDTH = 170;
const NODE_HEIGHT = 64;
const COLUMN_GAP = 56;
const LEVEL_GAP = 112;
const PADDING_X = 28;
const PADDING_Y = 20;

const colors = {
  source: { fill: "#fff7ed", stroke: "#c2410c" },
  cabinet: { fill: "#ecfdf5", stroke: "#0f766e" },
  load: { fill: "#f8fafc", stroke: "#64748b" },
  target: { fill: "#dbeafe", stroke: "#1d4ed8" },
};

function nodeRole(node, root) {
  if (node.kks === root) return "target";
  return node.role === "source" ? "source" : node.role === "cabinet" ? "cabinet" : "load";
}

function layoutDiagram(diagram) {
  const levels = diagram.levels?.length ? diagram.levels : [0];
  const positions = new Map();
  const rowsByLevel = levels.map((level) => diagram.nodes.filter((node) => node.level === level));
  const maxRows = Math.max(1, ...rowsByLevel.map((nodes) => nodes.length));
  const width = PADDING_X * 2 + maxRows * NODE_WIDTH + Math.max(0, maxRows - 1) * COLUMN_GAP;
  levels.forEach((level, row) => {
    const levelNodes = diagram.nodes.filter((node) => node.level === level);
    const levelWidth = levelNodes.length * NODE_WIDTH + Math.max(0, levelNodes.length - 1) * COLUMN_GAP;
    const startX = PADDING_X + (width - PADDING_X * 2 - levelWidth) / 2;
    levelNodes.forEach((node, column) => {
      positions.set(node.kks, {
        x: startX + column * (NODE_WIDTH + COLUMN_GAP),
        y: PADDING_Y + row * (NODE_HEIGHT + LEVEL_GAP),
      });
    });
  });
  return {
    positions,
    width,
    height: PADDING_Y * 2 + levels.length * NODE_HEIGHT + Math.max(0, levels.length - 1) * LEVEL_GAP,
  };
}

function edgePath(source, destination, labelOffset = 0) {
  const startX = source.x + NODE_WIDTH / 2;
  const startY = source.y + NODE_HEIGHT;
  const endX = destination.x + NODE_WIDTH / 2;
  const endY = destination.y;
  if (endY >= startY) {
    // Keep the turn close to the destination so the first vertical segment
    // is long enough to carry a readable label and the arrow stays clear.
    const bendY = startY + (endY - startY) * 0.72;
    const side = endX >= startX ? -1 : 1;
    return {
      d: `M ${startX} ${startY} V ${bendY} H ${endX} V ${endY}`,
      labelX: startX + side * (12 + labelOffset),
      labelY: (startY + bendY) / 2,
      labelRotate: -90,
    };
  }
  const bendY = startY - (startY - endY) * 0.72;
  return {
    d: `M ${startX} ${source.y} V ${bendY} H ${endX} V ${endY + NODE_HEIGHT}`,
    labelX: startX + (endX >= startX ? -1 : 1) * (12 + labelOffset),
    labelY: (source.y + bendY) / 2,
    labelRotate: -90,
  };
}

export function CabinetDiagram({ diagram }) {
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [viewportWidth, setViewportWidth] = useState(0);
  const layout = useMemo(() => layoutDiagram(diagram), [diagram]);
  const positionedEdges = diagram.edges.flatMap((edge, index) => {
    const source = layout.positions.get(edge.source);
    const destination = layout.positions.get(edge.destination);
    const labelOffset = (index % 3) * 8;
    return source && destination ? [{ edge, ...edgePath(source, destination, labelOffset) }] : [];
  });

  useEffect(() => {
    if (!canvasRef.current) return undefined;
    const observer = new ResizeObserver(([entry]) => setViewportWidth(entry.contentRect.width));
    observer.observe(canvasRef.current);
    return () => observer.disconnect();
  }, []);

  const fitView = useCallback(() => {
    const viewportHeight = canvasRef.current?.clientHeight || layout.height;
    const widthScale = viewportWidth > 0 ? (viewportWidth - 16) / layout.width : 1;
    const heightScale = (viewportHeight - 16) / layout.height;
    const nextScale = Math.min(1, Math.max(0.7, Math.min(widthScale, heightScale)));
    setScale(nextScale);
    setPan({ x: Math.max(0, (viewportWidth - layout.width * nextScale) / 2), y: 0 });
  }, [layout.height, layout.width, viewportWidth]);

  useEffect(() => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  }, [layout.width, layout.height]);

  const handlePointerDown = (event) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, pan };
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;
    setPan({
      x: dragRef.current.pan.x + event.clientX - dragRef.current.x,
      y: dragRef.current.pan.y + event.clientY - dragRef.current.y,
    });
  };

  const stopDragging = (event) => {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  };

  return (
    <div>
      <div className="catalog-graph-toolbar">
        <span className="catalog-graph-toolbar__title">Sơ đồ nguồn cấp</span>
        <div className="catalog-graph-controls" aria-label="Graph controls">
          <button type="button" onClick={() => setScale((value) => Math.min(1.5, value + 0.1))} aria-label="Phóng to">+</button>
          <button type="button" onClick={() => setScale((value) => Math.max(0.55, value - 0.1))} aria-label="Thu nhỏ">−</button>
          <button type="button" onClick={fitView}>Fit</button>
        </div>
      </div>
      <div
        ref={canvasRef}
        className="catalog-graph-canvas"
        style={{ height: Math.min(Math.max(layout.height + 16, 220), 480) }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
      >
        <svg width={layout.width} height={layout.height} viewBox={`0 0 ${layout.width} ${layout.height}`} role="img" aria-label="Sơ đồ nguồn cấp" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})` }}>
          <defs>
            <marker id="catalog-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 z" fill="#475569" />
            </marker>
          </defs>
          {positionedEdges.map(({ edge, d, labelX, labelY, labelRotate }) => {
            const highlighted = edge.cap === diagram.highlightCap;
            return (
            <g key={`edge-${edge.id}`}>
              <path d={d} fill="none" stroke={highlighted ? "#1d4ed8" : "#64748b"} strokeWidth={highlighted ? "2.5" : "1.5"} markerEnd="url(#catalog-arrow)" />
              <g transform={`translate(${labelX},${labelY}) rotate(${labelRotate})`}>
                <text y="2.5" textAnchor="middle" fontSize="8.5" fontWeight={highlighted ? "700" : "500"} fill={highlighted ? "#1d4ed8" : "#334155"} stroke="#fff" strokeWidth="3" paintOrder="stroke">{edge.cap}</text>
              </g>
            </g>
            );
          })}
          {diagram.nodes.map((node) => {
            const position = layout.positions.get(node.kks);
            if (!position) return null;
            const role = nodeRole(node, diagram.root);
            const color = colors[role];
            return (
              <g key={`node-${node.kks}`} transform={`translate(${position.x},${position.y})`}>
                <rect width={NODE_WIDTH} height={NODE_HEIGHT} rx="8" fill={color.fill} stroke={color.stroke} strokeWidth={role === "target" ? "2.5" : "1.2"} />
                <text x={NODE_WIDTH / 2} y="25" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">{node.kks}</text>
                <foreignObject x="8" y="32" width={NODE_WIDTH - 16} height="25">
                  <div xmlns="http://www.w3.org/1999/xhtml" style={{ fontSize: 10, lineHeight: 1.2, textAlign: "center", color: "#64748b", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                    {node.name_vi || node.name_en || (role === "load" ? "Phụ tải" : "")}
                  </div>
                </foreignObject>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="catalog-graph-legend" aria-label="Chú giải màu sơ đồ">
        <span><i className="legend-swatch legend-swatch--source" />Nguồn</span>
        <span><i className="legend-swatch legend-swatch--cabinet" />Tủ</span>
        <span><i className="legend-swatch legend-swatch--load" />Phụ tải</span>
        <span><i className="legend-swatch legend-swatch--target" />Đang tra</span>
      </div>
      {diagram.truncated && <div style={{ marginTop: 8, color: "#92400e", fontSize: 12 }}>Sơ đồ đã chạm giới hạn an toàn khi truy xuất; hãy thu hẹp truy vấn để xem đầy đủ nhánh.</div>}
    </div>
  );
}

export function CableList({ cables }) {
  return cables.length === 0 ? <div style={{ opacity: 0.65 }}>Không có cáp liên quan.</div> : (
    <div style={{ display: "grid", gap: 6 }}>
      {cables.map((cable) => (
        <div key={`${cable.id}_${cable.cap}`} style={{ background: "#f5f7f2", borderRadius: 8, padding: "8px 10px", fontSize: 13 }}>
          <b>{cable.cap}</b>: {cable.source_mc} → {cable.destination_kks}
          {(cable.name_vi || cable.name_en) && <div style={{ opacity: 0.75 }}>{cable.name_vi || cable.name_en}</div>}
        </div>
      ))}
    </div>
  );
}

export default function CatalogGraphSection({ device, searchMode }) {
  const resolvedSearchMode = searchMode || device?._searchMode;
  if (!shouldShowCabinetDiagram({ searchMode: resolvedSearchMode, result: device })) {
    return device?._graphMessage
      ? <div className="empty-state" style={{ marginTop: 12 }}>{device._graphMessage}</div>
      : null;
  }
  const diagram = device._diagram;

  return (
    <div style={{ marginTop: 14, borderTop: "1px solid #e2e8f0", paddingTop: 12 }}>
      <CabinetDiagram diagram={{ ...diagram, highlightCap: device._highlightCap }} />
    </div>
  );
}
