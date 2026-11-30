import { useMemo, useState } from "react";
import { shouldShowCabinetDiagram } from "../../utils/searchLogic";

const NODE_WIDTH = 190;
const NODE_HEIGHT = 76;
const COLUMN_GAP = 90;
const ROW_GAP = 34;
const PADDING_X = 24;
const PADDING_Y = 42;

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
  let maxRows = 1;
  levels.forEach((level, column) => {
    const levelNodes = diagram.nodes.filter((node) => node.level === level);
    maxRows = Math.max(maxRows, levelNodes.length);
    levelNodes.forEach((node, row) => {
      positions.set(node.kks, {
        x: PADDING_X + column * (NODE_WIDTH + COLUMN_GAP),
        y: PADDING_Y + row * (NODE_HEIGHT + ROW_GAP),
      });
    });
  });
  return {
    positions,
    width: PADDING_X * 2 + levels.length * NODE_WIDTH + Math.max(0, levels.length - 1) * COLUMN_GAP,
    height: PADDING_Y * 2 + maxRows * NODE_HEIGHT + Math.max(0, maxRows - 1) * ROW_GAP,
  };
}

function edgePath(source, destination) {
  const startX = source.x + NODE_WIDTH;
  const startY = source.y + NODE_HEIGHT / 2;
  const endX = destination.x;
  const endY = destination.y + NODE_HEIGHT / 2;
  if (endX > startX) {
    const middleX = startX + (endX - startX) / 2;
    return { d: `M ${startX} ${startY} H ${middleX} V ${endY} H ${endX}`, labelX: middleX, labelY: (startY + endY) / 2 - 6 };
  }
  const bend = Math.max(startX, endX) + 38;
  return { d: `M ${startX} ${startY} C ${bend} ${startY}, ${bend} ${endY}, ${endX} ${endY}`, labelX: bend, labelY: (startY + endY) / 2 - 6 };
}

export function CabinetDiagram({ diagram }) {
  const [scale, setScale] = useState(1);
  const layout = useMemo(() => layoutDiagram(diagram), [diagram]);
  const positionedEdges = diagram.edges.flatMap((edge) => {
    const source = layout.positions.get(edge.source);
    const destination = layout.positions.get(edge.destination);
    return source && destination ? [{ edge, ...edgePath(source, destination) }] : [];
  });

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8, alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontSize: 12, opacity: 0.72 }}>
          {diagram.nodes.length} node · {diagram.edges.length} cáp · trái → phải: nguồn, tủ, phụ tải
        </span>
        <div style={{ display: "flex", gap: 6 }}>
          <button type="button" onClick={() => setScale((value) => Math.min(1.4, value + 0.1))} style={{ border: "1px solid #94a3b8", borderRadius: 7, padding: "4px 8px", background: "#fff" }}>+</button>
          <button type="button" onClick={() => setScale((value) => Math.max(0.65, value - 0.1))} style={{ border: "1px solid #94a3b8", borderRadius: 7, padding: "4px 8px", background: "#fff" }}>−</button>
          <button type="button" onClick={() => setScale(1)} style={{ border: "1px solid #94a3b8", borderRadius: 7, padding: "4px 8px", background: "#fff" }}>Fit view</button>
        </div>
      </div>
      <div style={{ overflowX: "auto", overflowY: "hidden", border: "1px solid #e2e8f0", borderRadius: 10, background: "#fff", padding: 4 }}>
        <svg width={layout.width * scale} height={layout.height * scale} viewBox={`0 0 ${layout.width} ${layout.height}`} role="img" aria-label="Sơ đồ nguồn, tủ và phụ tải" style={{ minWidth: layout.width, display: "block" }}>
          <defs>
            <marker id="catalog-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 z" fill="#475569" />
            </marker>
          </defs>
          {positionedEdges.map(({ edge, d, labelX, labelY }) => {
            const highlighted = edge.cap === diagram.highlightCap;
            return (
            <g key={`edge-${edge.id}`}>
              <path d={d} fill="none" stroke={highlighted ? "#1d4ed8" : "#64748b"} strokeWidth={highlighted ? "4" : "2"} markerEnd="url(#catalog-arrow)" />
              <rect x={labelX - 52} y={labelY - 12} width="104" height="18" rx="4" fill={highlighted ? "#dbeafe" : "#fff"} stroke={highlighted ? "#1d4ed8" : "#e2e8f0"} />
              <text x={labelX} y={labelY + 1} textAnchor="middle" fontSize="10" fontWeight={highlighted ? "700" : "400"} fill="#0f172a">{edge.cap}</text>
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
                <rect width={NODE_WIDTH} height={NODE_HEIGHT} rx="10" fill={color.fill} stroke={color.stroke} strokeWidth={role === "target" ? "3" : "1.5"} />
                {role === "source" && <text x="10" y="16" fontSize="9" fontWeight="700" fill={color.stroke}>ĐẦU NGUỒN</text>}
                {role === "target" && <text x={NODE_WIDTH / 2} y="14" textAnchor="middle" fontSize="9" fontWeight="800" fill={color.stroke}>ĐANG TRA CỨU</text>}
                <text x={NODE_WIDTH / 2} y={role === "source" ? 34 : role === "target" ? 32 : 25} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">{node.kks}</text>
                <foreignObject x="8" y={role === "source" ? 40 : role === "target" ? 40 : 32} width={NODE_WIDTH - 16} height="30">
                  <div xmlns="http://www.w3.org/1999/xhtml" style={{ fontSize: 11, lineHeight: 1.25, textAlign: "center", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                    {node.name_vi || node.name_en || (role === "load" ? "Phụ tải" : "")}
                  </div>
                </foreignObject>
              </g>
            );
          })}
        </svg>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8, fontSize: 11, color: "#475569" }}>
        <span>🟧 Đầu nguồn</span><span>🟩 Tủ trung gian</span><span>⬜ Phụ tải</span><span>🔵 Thiết bị đang tra</span>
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
  if (!shouldShowCabinetDiagram({ searchMode: resolvedSearchMode, result: device })) return null;
  const cables = device._cables || [];
  const title = resolvedSearchMode === "cap"
    ? "Sơ đồ CAP – nguồn – tủ – phụ tải"
    : "Sơ đồ nguồn – tủ – phụ tải";
  const diagram = device._diagram;

  return (
    <div style={{ marginTop: 14, borderTop: "1px solid #e2e8f0", paddingTop: 12 }}>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>{title} ({diagram?.edges?.length || cables.length})</div>
      <CabinetDiagram diagram={{ ...diagram, highlightCap: device._highlightCap }} />
    </div>
  );
}
