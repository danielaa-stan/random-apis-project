import React, { useState, useEffect, useCallback } from 'react';
import { API_BASE, PAGE_SIZE } from '../constants';
import { Pagination } from './Pagination';
import { EmptyState } from './EmptyState';
import { formatDateTime } from '../utils/formatters';

export function DataManager() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filterDate, setFilterDate] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(0);

  // Modal states
  const [isEditing, setIsEditing] = useState(false);
  const [isViewing, setIsViewing] = useState(false);
  const [currentRecord, setCurrentRecord] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let url = API_BASE;
      if (filterDate) {
        const iso = new Date(filterDate).toISOString();
        url += `?lastModified=${encodeURIComponent(iso)}`;
      }
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const json = await res.json();
      const data = Array.isArray(json) ? json : json.data ?? json.items ?? (json.Id ? [json] : []);
      setRecords(data);
      setPage(0);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filterDate]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      const res = await fetch(`${API_BASE}?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Failed to delete: ${res.statusText}`);
      setRecords(prev => prev.filter(r => r.Id !== id));
    } catch (e) {
      setError(e.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError(null);
    const formData = new FormData(e.target);
    const recordData = Object.fromEntries(formData.entries());
    
    // Numeric conversions
    ['MaxTemperature', 'MinTemperature', 'MaxUvIndex', 'MaxWindSpeed', 'DaylightDuration', 'CurrencyValue'].forEach(key => {
        if (recordData[key]) recordData[key] = parseFloat(recordData[key]);
    });

    try {
      const method = isEditing ? 'PUT' : 'POST';
      const url = isEditing ? `${API_BASE}` : API_BASE;
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isEditing ? { ...currentRecord, ...recordData } : recordData),
      });

      if (!res.ok) throw new Error(`Failed to save: ${res.statusText}`);
      
      setIsEditing(false);
      setCurrentRecord(null);
      fetchAllData();
    } catch (e) {
      setError(e.message);
    } finally {
      setFormLoading(false);
    }
  };

  const openEdit = (e, record) => {
    e.stopPropagation();
    setCurrentRecord(record);
    setIsEditing(true);
    setIsViewing(false);
    setError(null);
  };

  const openView = (record) => {
    setCurrentRecord(record);
    setIsViewing(true);
    setIsEditing(false);
    setError(null);
  };

  const openCreate = () => {
    setCurrentRecord(null);
    setIsEditing(true);
    setIsViewing(false);
    setError(null);
  };

  const filteredRecords = records.filter(r => {
    const query = searchQuery.toLowerCase();
    return (
      r.City?.toLowerCase().includes(query) ||
      r.Country?.toLowerCase().includes(query) ||
      r.Fact?.toLowerCase().includes(query) ||
      r.Id?.toString().includes(query)
    );
  });

  const paged = filteredRecords.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(filteredRecords.length / PAGE_SIZE);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
      
      {/* CRUD Header & Filter */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: 20,
        background: "rgba(255,255,255,0.03)",
        padding: "24px",
        borderRadius: 24,
        border: "1px solid rgba(255,255,255,0.08)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, flex: 1, minWidth: 300 }}>
            <div style={{ position: "relative", flex: 1 }}>
              <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.3)", fontSize: 14 }}>🔍</span>
              <input
                type="text"
                placeholder="Search by city, country, or fact..."
                value={searchQuery}
                onChange={e => { setSearchQuery(e.target.value); setPage(0); }}
                style={{
                  width: "100%",
                  background: "rgba(0,0,0,0.2)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 12,
                  padding: "10px 14px 10px 40px",
                  color: "#fff",
                  fontSize: 14,
                  outline: "none"
                }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                Date Filter
              </div>
              <input
                type="datetime-local"
                value={filterDate}
                onChange={e => setFilterDate(e.target.value)}
                style={{
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 12,
                  padding: "8px 12px",
                  fontSize: 13,
                  color: "#ffffff",
                  background: "rgba(0,0,0,0.2)",
                  fontFamily: "'DM Mono', monospace",
                }}
              />
              {(filterDate || searchQuery) && (
                <button 
                  onClick={() => { setFilterDate(""); setSearchQuery(""); }} 
                  style={{ background: "rgba(255,255,255,0.05)", border: "none", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: 11, padding: "8px 12px", borderRadius: 8 }}
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <button
            onClick={openCreate}
            style={{
              background: "linear-gradient(135deg, #10b981, #059669)",
              color: "#fff",
              border: "none",
              borderRadius: 12,
              padding: "10px 24px",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 4px 15px -3px rgba(16, 185, 129, 0.4)",
            }}
          >
            + Create New
          </button>
        </div>
      </div>

      {error && (
        <EmptyState 
          icon="📡" 
          title="Data Unavailable" 
          subtitle="We're having trouble reaching the server. The data cannot be displayed right now." 
        />
      )}

      {/* Details Modal */}
      {isViewing && currentRecord && (
        <div style={modalOverlayStyle} onClick={() => setIsViewing(false)}>
          <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800 }}>Record Details</h2>
              <button onClick={() => setIsViewing(false)} style={{ background: "none", border: "none", color: "#fff", fontSize: 24, cursor: "pointer" }}>&times;</button>
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <DetailItem label="ID" value={`#${currentRecord.Id}`} mono color="#a5b4fc" />
              <DetailItem label="Location" value={`${currentRecord.City}, ${currentRecord.Country}`} />
              <DetailItem label="Date" value={new Date(currentRecord.Date).toLocaleDateString()} />
              <div>
                <label style={{ display: "block", fontSize: 10, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Creator</label>
                <CreatorTag name={currentRecord.Creator} large />
              </div>
              <DetailItem label="Max Temperature" value={`${currentRecord.MaxTemperature}°C`} />
              <DetailItem label="Min Temperature" value={`${currentRecord.MinTemperature}°C`} />
              <DetailItem label="Max UV Index" value={currentRecord.MaxUvIndex} />
              <DetailItem label="Wind Speed" value={`${currentRecord.MaxWindSpeed} km/h`} />
              <DetailItem label="Daylight" value={`${(currentRecord.DaylightDuration / 3600).toFixed(1)} hours`} />
              <DetailItem label="Currency" value={`${currentRecord.CurrencyValue} ${currentRecord.Currency}`} />
              <DetailItem label="Created At" value={formatDateTime(currentRecord.CreationDatetime)} />
              <DetailItem label="Last Updated" value={formatDateTime(currentRecord.LastUpdatedDatetime)} />
              <div style={{ gridColumn: "span 2" }}>
                <DetailItem label="Batch ID" value={currentRecord.BatchId} mono />
              </div>
              <div style={{ gridColumn: "span 2", background: "rgba(255,255,255,0.03)", padding: 16, borderRadius: 12, border: "1px solid rgba(255,255,255,0.05)" }}>
                <label style={{ display: "block", fontSize: 10, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Fact of the Day</label>
                <div style={{ fontSize: 14, lineHeight: 1.6, color: "rgba(255,255,255,0.8)" }}>{currentRecord.Fact}</div>
              </div>
            </div>
            
            <div style={{ marginTop: 32, display: "flex", gap: 12 }}>
              <button onClick={(e) => openEdit(e, currentRecord)} style={{ ...actionBtnStyle, padding: "12px 24px", flex: 1 }}>Edit Record</button>
              <button onClick={() => setIsViewing(false)} style={{ ...actionBtnStyle, background: "rgba(255,255,255,0.05)", padding: "12px 24px", flex: 1, color: "#fff" }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Editor Modal/Overlay */}
      {isEditing && (
        <div style={modalOverlayStyle} onClick={() => setIsEditing(false)}>
          <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
            <h2 style={{ marginBottom: 24, fontSize: 20, fontWeight: 800 }}>{currentRecord ? "Edit Record" : "Create Record"}</h2>
            <form onSubmit={handleSave} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ gridColumn: "span 2" }}>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>City</label>
                <input name="City" defaultValue={currentRecord?.City} required style={inputStyle} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Country</label>
                <input name="Country" defaultValue={currentRecord?.Country} required style={inputStyle} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Date</label>
                <input name="Date" type="date" defaultValue={currentRecord?.Date?.split('T')[0]} required style={inputStyle} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Max Temp (°C)</label>
                <input name="MaxTemperature" type="number" step="0.1" defaultValue={currentRecord?.MaxTemperature} required style={inputStyle} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Min Temp (°C)</label>
                <input name="MinTemperature" type="number" step="0.1" defaultValue={currentRecord?.MinTemperature} required style={inputStyle} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Max UV Index</label>
                <input name="MaxUvIndex" type="number" step="0.1" defaultValue={currentRecord?.MaxUvIndex} style={inputStyle} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Wind Speed (km/h)</label>
                <input name="MaxWindSpeed" type="number" step="0.1" defaultValue={currentRecord?.MaxWindSpeed} style={inputStyle} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Daylight (sec)</label>
                <input name="DaylightDuration" type="number" defaultValue={currentRecord?.DaylightDuration} style={inputStyle} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Currency (e.g. USD)</label>
                <input name="Currency" defaultValue={currentRecord?.Currency} style={inputStyle} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Currency Value</label>
                <input name="CurrencyValue" type="number" step="0.01" defaultValue={currentRecord?.CurrencyValue} style={inputStyle} />
              </div>
              <div style={{ gridColumn: "span 2" }}>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Fact</label>
                <textarea name="Fact" defaultValue={currentRecord?.Fact} rows={3} style={{ ...inputStyle, resize: "none" }} />
              </div>
              
              <div style={{ gridColumn: "span 2", display: "flex", gap: 12, marginTop: 12 }}>
                <button type="submit" disabled={formLoading} style={{
                  flex: 1, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff",
                  border: "none", borderRadius: 12, padding: "12px", fontWeight: 700, cursor: "pointer"
                }}>
                  {formLoading ? "Saving..." : "Save Record"}
                </button>
                <button type="button" onClick={() => setIsEditing(false)} style={{
                  flex: 1, background: "rgba(255,255,255,0.05)", color: "#fff",
                  border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "12px", fontWeight: 700, cursor: "pointer"
                }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Records Table */}
      <div style={{
        background: "rgba(255, 255, 255, 0.03)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: 20,
        overflow: "hidden"
      }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ background: "rgba(255,255,255,0.05)", textAlign: "left" }}>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Location</th>
              <th style={thStyle}>Date</th>
              <th style={thStyle}>Temp (H/L)</th>
              <th style={thStyle}>UV</th>
              <th style={thStyle}>Creator</th>
              <th style={thStyle}>Updated</th>
              <th style={{ ...thStyle, textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="8" style={{ padding: 40, textAlign: "center", color: "rgba(255,255,255,0.4)" }}>Loading data...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan="8" style={{ padding: 40, textAlign: "center", color: "rgba(255,255,255,0.4)" }}>No records found.</td></tr>
            ) : paged.map(r => (
              <tr 
                key={r.Id} 
                onClick={() => openView(r)}
                style={{ borderTop: "1px solid rgba(255,255,255,0.05)", cursor: "pointer", transition: "background 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <td style={tdStyle}><span style={{ fontFamily: "'DM Mono', monospace", color: "#a5b4fc" }}>#{r.Id}</span></td>
                <td style={tdStyle}>
                  <div style={{ fontWeight: 600 }}>{r.City}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>{r.Country}</div>
                </td>
                <td style={tdStyle}>{new Date(r.Date).toLocaleDateString()}</td>
                <td style={tdStyle}>{r.MaxTemperature}° / {r.MinTemperature}°</td>
                <td style={tdStyle}>{r.MaxUvIndex}</td>
                <td style={tdStyle}><CreatorTag name={r.Creator} /></td>
                <td style={tdStyle}>{formatDateTime(r.LastUpdatedDatetime)}</td>
                <td style={{ ...tdStyle, textAlign: "right" }} onClick={e => e.stopPropagation()}>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                    <button onClick={(e) => openEdit(e, r)} style={actionBtnStyle}>Edit</button>
                    <button onClick={() => handleDelete(r.Id)} style={{ ...actionBtnStyle, color: "#ef4444" }}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          onPrev={() => setPage(p => p - 1)}
          onNext={() => setPage(p => p + 1)}
        />
      )}
    </div>
  );
}

const thStyle = { padding: "16px 20px", fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em" };
const tdStyle = { padding: "16px 20px", verticalAlign: "middle" };
const inputStyle = {
  width: "100%", background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 12, padding: "10px 14px", color: "#fff", fontSize: 14, outline: "none"
};
const actionBtnStyle = {
  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 8, padding: "6px 12px", color: "#6366f1", fontSize: 12, fontWeight: 600, cursor: "pointer"
};

const getCreatorColor = (name) => {
  if (!name) return { bg: "rgba(255,255,255,0.1)", text: "#fff" };
  const colors = [
    { bg: "rgba(99, 102, 241, 0.15)", text: "#818cf8" }, // Indigo
    { bg: "rgba(236, 72, 153, 0.15)", text: "#f472b6" }, // Pink
    { bg: "rgba(16, 185, 129, 0.15)", text: "#34d399" }, // Emerald
    { bg: "rgba(245, 158, 11, 0.15)", text: "#fbbf24" }, // Amber
    { bg: "rgba(139, 92, 246, 0.15)", text: "#a78bfa" }, // Purple
    { bg: "rgba(14, 165, 233, 0.15)", text: "#38bdf8" }, // Sky
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

function CreatorTag({ name, large }) {
  const colors = getCreatorColor(name);
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      background: colors.bg,
      color: colors.text,
      padding: large ? "4px 12px" : "2px 8px",
      borderRadius: large ? 10 : 6,
      fontSize: large ? 13 : 11,
      fontWeight: 700,
      letterSpacing: "0.02em",
      border: `1px solid ${colors.text}33`
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: colors.text }} />
      {name || "Unknown"}
    </span>
  );
}

function DetailItem({ label, value, mono, color }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 10, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>{label}</label>
      <div style={{ 
        fontSize: 15, 
        color: color || "rgba(255,255,255,0.9)", 
        fontFamily: mono ? "'DM Mono', monospace" : "inherit",
        fontWeight: mono ? 500 : 600
      }}>{value || "N/A"}</div>
    </div>
  );
}

const modalOverlayStyle = {
  position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
  background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)",
  zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center",
  padding: 24
};

const modalContentStyle = {
  background: "#0a0c14", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 32, padding: 40, width: "100%", maxWidth: 640,
  maxHeight: "90vh", overflowY: "auto", boxShadow: "0 40px 100px -20px rgba(0,0,0,0.8)"
};
