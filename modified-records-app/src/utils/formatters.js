export const formatDuration = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
};
 
export const formatDateTime = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
};
 
export const getUvInfo = (uv) => {
  if (uv <= 2) return { label: "Low",       color: "#60a5fa", bg: "rgba(96,165,250,0.12)" };
  if (uv <= 5) return { label: "Moderate",  color: "#fbbf24", bg: "rgba(251,191,36,0.12)"  };
  if (uv <= 7) return { label: "High",      color: "#fb923c", bg: "rgba(249,115,22,0.12)"  };
  if (uv <= 10) return { label: "Very High", color: "#f87171", bg: "rgba(248,113,113,0.12)" };
  return                { label: "Extreme",  color: "#c084fc", bg: "rgba(192,132,252,0.12)" };
};