import { useState, useCallback } from "react";
import { API_BASE, PAGE_SIZE } from "./constants";
import { StatCard } from "./components/StatCard";
import { RecordCard } from "./components/RecordCard";
import { EmptyState } from "./components/EmptyState";
import { Pagination } from "./components/Pagination";

export default function App() {
  const [lastModified, setLastModified] = useState("");
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState(null);
  const [page, setPage]     = useState(0);

  const fetchData = useCallback(async () => {
    if (!lastModified) return;
    setLoading(true);
    setError(null);
    setData(null);
    setPage(0);
    try {
      const iso = new Date(lastModified).toISOString();
      const res = await fetch(`${API_BASE}?lastModified=${encodeURIComponent(iso)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const json = await res.json();
      const records = Array.isArray(json) ? json : json.data ?? json.items ?? (json.Id ? [json] : []);
      setData(records);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [lastModified]);

  const paged      = data ? data.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE) : [];
  const totalPages = data ? Math.ceil(data.length / PAGE_SIZE) : 0;
  const avgMaxTemp = data?.length ? (data.reduce((s, r) => s + (r.MaxTemperature || 0), 0) / data.length).toFixed(1) : null;
  const avgUV      = data?.length ? (data.reduce((s, r) => s + (r.MaxUvIndex || 0), 0) / data.length).toFixed(1) : null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        body { 
          background: #05060a;
          color: #f3f4f6;
          min-height: 100vh;
          overflow-x: hidden;
        }

        .mesh-bg {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: -1;
          background-color: #05060a;
          background-image: 
            radial-gradient(at 0% 0%, hsla(253,16%,7%,1) 0, transparent 50%), 
            radial-gradient(at 50% 0%, hsla(225,39%,30%,1) 0, transparent 50%), 
            radial-gradient(at 100% 0%, hsla(339,49%,30%,1) 0, transparent 50%), 
            radial-gradient(at 0% 100%, hsla(339,49%,30%,1) 0, transparent 50%), 
            radial-gradient(at 50% 100%, hsla(225,39%,30%,1) 0, transparent 50%), 
            radial-gradient(at 100% 100%, hsla(253,16%,7%,1) 0, transparent 50%);
          filter: blur(80px);
          opacity: 0.8;
        }

        input[type="datetime-local"]::-webkit-calendar-picker-indicator { 
          filter: invert(1); 
          cursor: pointer; 
          opacity: 0.6;
          transition: opacity 0.2s;
        }
        input[type="datetime-local"]::-webkit-calendar-picker-indicator:hover {
          opacity: 1;
        }

        input:focus { outline: none; border-color: rgba(255, 255, 255, 0.4) !important; box-shadow: 0 0 0 2px rgba(255,255,255,0.05); }
        
        button:hover:not(:disabled) { 
          transform: translateY(-1px);
          box-shadow: 0 10px 25px -5px rgba(99, 102, 241, 0.5);
        }
        button:active:not(:disabled) {
          transform: translateY(0px);
        }
      `}</style>

      <div className="mesh-bg" />

      <div style={{
        minHeight: "100vh",
        fontFamily: "'DM Sans', system-ui, sans-serif",
        paddingBottom: "6rem",
      }}>

        {/* Header */}
        <div style={{
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          padding: "24px 40px",
          display: "flex",
          alignItems: "center",
          gap: 18,
          background: "rgba(255,255,255,0.03)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}>
          <div style={{
            width: 44, height: 44, borderRadius: 14,
            background: "linear-gradient(135deg, #6366f1, #d946ef)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22, flexShrink: 0,
            boxShadow: "0 0 20px rgba(99, 102, 241, 0.4)",
          }}>✨</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-0.02em", color: "#ffffff" }}>Insight Explorer</div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginTop: 2 }}>Discover real-time data with precision</div>
          </div>
        </div>

        <div style={{ maxWidth: 1000, margin: "0 auto", padding: "40px 24px" }}>

          {/* Query bar */}
          <div style={{
            background: "rgba(255, 255, 255, 0.05)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            borderRadius: 24,
            padding: "24px 32px",
            marginBottom: 40,
            display: "flex",
            gap: 16,
            flexWrap: "wrap",
            alignItems: "center",
            boxShadow: "0 10px 40px -10px rgba(0,0,0,0.3)",
          }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.15em", whiteSpace: "nowrap" }}>
              Filter by date
            </div>
            <input
              type="datetime-local"
              value={lastModified}
              onChange={e => setLastModified(e.target.value)}
              onKeyDown={e => e.key === "Enter" && fetchData()}
              style={{
                flex: 1, minWidth: 220,
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 14,
                padding: "12px 18px",
                fontSize: 15,
                color: "#ffffff",
                background: "rgba(0,0,0,0.2)",
                fontFamily: "'DM Mono', monospace",
                transition: "all 0.2s",
              }}
            />
            <button
              onClick={fetchData}
              disabled={!lastModified || loading}
              style={{
                background: !lastModified || loading
                  ? "rgba(255, 255, 255, 0.05)"
                  : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                color: !lastModified || loading ? "rgba(255,255,255,0.2)" : "#fff",
                border: "none",
                borderRadius: 14,
                padding: "12px 32px",
                fontSize: 15,
                fontWeight: 700,
                cursor: !lastModified || loading ? "not-allowed" : "pointer",
                whiteSpace: "nowrap",
                letterSpacing: "-0.01em",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                boxShadow: !lastModified || loading ? "none" : "0 8px 25px -5px rgba(99, 102, 241, 0.4)",
              }}
            >
              {loading ? "Discovering…" : "Fetch Records"}
            </button>
          </div>

          {/* Summary stats */}
          {data && data.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 40 }}>
              <StatCard icon="📊" label="Total Records"  value={data.length} />
              <StatCard icon="📍" label="Primary City"  value={data[0]?.City || "N/A"} />
              <StatCard icon="🔥" label="Avg Max Temp"   value={avgMaxTemp} unit="°C" />
              <StatCard icon="☀️" label="Avg UV Index"   value={avgUV} />
            </div>
          )}

          {/* States */}
          {!data && !loading && !error && (
            <EmptyState icon="🔭" title="Ready to explore?" subtitle="Select a date range above to begin your data journey." />
          )}

          {loading && (
            <EmptyState icon="🛸" title="Scanning Database..." subtitle="We're pulling the latest records for you." />
          )}

          {error && (
            <div style={{
              background: "rgba(239, 68, 68, 0.1)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              borderRadius: 20,
              padding: "20px 24px",
              color: "#fca5a5",
              fontSize: 15,
              display: "flex",
              gap: 14,
              alignItems: "flex-start",
              boxShadow: "0 10px 30px -10px rgba(239, 68, 68, 0.2)",
            }}>
              <span style={{ fontSize: 20, flexShrink: 0 }}>☄️</span>
              <div>
                <strong style={{ display: "block", marginBottom: 4, color: "#ef4444" }}>Sync Error</strong>
                {error}
              </div>
            </div>
          )}

          {data && data.length === 0 && (
            <EmptyState icon="🌑" title="No signals found" subtitle="The selected timeframe yielded no modified records." />
          )}

          {/* Records list */}
          {paged.length > 0 && (
            <>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>
                  Viewing <strong style={{ color: "rgba(255,255,255,0.7)" }}>{page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, data.length)}</strong> of <strong style={{ color: "rgba(255,255,255,0.7)" }}>{data.length}</strong> findings
                </span>
                <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em" }}>Interactive Preview</span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {paged.map(r => <RecordCard key={r.Id} record={r} />)}
              </div>

              {totalPages > 1 && (
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPrev={() => setPage(p => p - 1)}
                  onNext={() => setPage(p => p + 1)}
                />
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
