export const topHeaderWrap = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "16px",
  marginBottom: "24px",
  padding: "14px 16px",
  border: "1px solid #d6dfdc",
  borderRadius: "18px",
  background: "rgba(250,249,243,.94)",
  boxShadow: "0 16px 40px rgba(15,23,42,.08)",
};

export const brandWrap = {
  display: "flex",
  alignItems: "center",
  gap: "14px",
};

export const brandLogo = {
  width: "76px",
  objectFit: "contain",
  filter: "drop-shadow(0 8px 14px rgba(59,130,246,.16))",
};

export const brandSubtitle = {
  marginTop: "4px",
  color: "#1d4ed8",
  fontSize: "13px",
  fontWeight: 700,
};

export const brandMini = {
  marginTop: "5px",
  color: "#64748b",
  fontSize: "12px",
};

export const statusDot = {
  width: "10px",
  height: "10px",
  borderRadius: "50%",
  background: "#10b981",
  boxShadow: "0 0 10px #10b981",
};

export const sectionTitle = {
  fontSize: "24px",
  fontWeight: 800,
  marginBottom: "8px",
  color: "#0f172a",
};

export const sectionSub = {
  color: "#64748b",
  marginBottom: "22px",
  fontSize: "14px",
  lineHeight: 1.6,
};

export const lookupTitle = {
  fontSize: "22px",
  fontWeight: 800,
  lineHeight: 1.2,
  color: "#0f172a",
  marginBottom: "10px",
  letterSpacing: "-0.02em",
};

export const lookupSub = {
  color: "#64748b",
  fontSize: "14px",
  lineHeight: 1.5,
  marginBottom: "18px",
};

export const addBtn = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "6px",
  width: "auto",
  background: "linear-gradient(135deg,#2563eb,#1d4ed8)",
  border: "1px solid rgba(96,165,250,.25)",
  color: "#fff",
  borderRadius: "10px",
  padding: "8px 12px",
  fontSize: "13px",
  fontWeight: 800,
  cursor: "pointer",
  marginTop: 0,
  boxShadow: "0 5px 14px rgba(37,99,235,.2)",
  transition: "all .2s ease",
};

export const modalOverlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(15,23,42,0.42)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 9999,
  padding: "18px",
  backdropFilter: "blur(10px)",
};

export const modalBox = {
  width: "min(92vw, 460px)",
  maxWidth: "460px",
  background: "#fbfaf6",
  borderRadius: "18px",
  padding: "22px",
  boxSizing: "border-box",
  color: "#0f172a",
  border: "1px solid #d6dfdc",
  boxShadow: "0 28px 90px rgba(15,23,42,.24)",
};

export const modalInput = {
  width: "100%",
  padding: "12px",
  marginBottom: "12px",
  borderRadius: "12px",
  border: "1px solid #cbd5e1",
  background: "#f6f8f3",
  color: "#0f172a",
  outline: "none",
  boxSizing: "border-box",
  fontSize: "16px",
};

export const saveBtn = {
  width: "100%",
  padding: "14px",
  border: "none",
  borderRadius: "12px",
  background: "#0f766e",
  color: "#fff",
  fontWeight: 700,
  cursor: "pointer",
  marginTop: "6px",
};

export const cancelBtn = {
  width: "100%",
  padding: "12px",
  border: "none",
  borderRadius: "12px",
  background: "#e2e8f0",
  color: "#334155",
  cursor: "pointer",
  marginTop: "10px",
};

export const accountMenu = {
  position: "absolute",
  top: "calc(100% + 8px)",
  right: 0,
  minWidth: "180px",
  padding: "8px",
  background: "#fbfaf6",
  border: "1px solid #d6dfdc",
  borderRadius: "14px",
  boxShadow: "0 20px 48px rgba(15,23,42,.16)",
  zIndex: 50,
};

export const accountMenuItem = {
  width: "100%",
  padding: "10px 12px",
  border: "none",
  borderRadius: "10px",
  background: "transparent",
  color: "#334155",
  cursor: "pointer",
  textAlign: "left",
  fontWeight: 800,
};

export const accountMenuItemDanger = {
  ...accountMenuItem,
  color: "#b91c1c",
};

export const errorBox = {
  background: "#fef2f2",
  border: "1px solid rgba(239,68,68,0.35)",
  color: "#b91c1c",
  padding: "12px",
  borderRadius: "12px",
  marginBottom: "14px",
  fontSize: "14px",
  fontWeight: 600,
};

export const layerVariants = {
  hidden: { x: 300, opacity: 0 },
  visible: { x: 0, opacity: 1 },
  exit: { x: -300, opacity: 0 },
};

export const appShellStyle = {
  display: "flex",
  flexDirection: "column",
  minHeight: "calc(var(--vh, 1vh) * 100)",
  width: "100%",
  maxWidth: "1120px",
  margin: "0 auto",
  background: "linear-gradient(180deg,#eef4f1 0%,#e7efe9 48%,#e2ebe8 100%)",
  color: "#0f172a",
  fontFamily:
    "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
  boxSizing: "border-box",
  paddingTop: "calc(18px + env(safe-area-inset-top))",
  paddingBottom: "calc(18px + env(safe-area-inset-bottom))",
  paddingLeft: "calc(18px + env(safe-area-inset-left))",
  paddingRight: "calc(18px + env(safe-area-inset-right))",
};

export const mainContentStyle = {
  flex: 1,
  minHeight: 0,
  display: "flex",
  flexDirection: "column",
  overflowY: "auto",
  WebkitOverflowScrolling: "touch",
  paddingBottom: "20px",
};

export const footerStyle = {
  marginTop: "48px",
  textAlign: "center",
  color: "#64748b",
  fontSize: "13px",
  lineHeight: 1.8,
  paddingBottom: "calc(16px + env(safe-area-inset-bottom))",
};
