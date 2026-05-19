import React, { useState } from 'react';
import { formatDuration, formatDateTime, getUvInfo } from '../utils/formatters';

function MetaRow({ label, value, mono }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: 10, color: "rgba(255, 255, 255, 0.4)", textTransform: "uppercase", letterSpacing: "0.1em" }}>{label}</span>
      <span style={{
        fontSize: 13, color: "rgba(255, 255, 255, 0.8)",
        fontFamily: mono ? "'DM Mono', monospace" : "inherit",
        wordBreak: mono ? "break-all" : "normal",
      }}>{value}</span>
    </div>
  );
}

export function RecordCard({ record }) {
  const [expanded, setExpanded] = useState(false);
  const uv = getUvInfo(record.MaxUvIndex);

  return (
    <div style={{
      background: "rgba(255, 255, 255, 0.05)",
      backdropFilter: "blur(12px)",
      WebkitBackdropFilter: "blur(12px)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: 20,
      overflow: "hidden",
      transition: "all 0.3s ease",
      boxShadow: "0 4px 24px 0 rgba(0, 0, 0, 0.2)",
    }}
      onMouseEnter={e => { 
        e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.25)"; 
        e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={e => { 
        e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)"; 
        e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      {/* Header row */}
      <div
        onClick={() => setExpanded(x => !x)}
        style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 24px", cursor: "pointer", userSelect: "none" }}
      >
        <span style={{
          fontSize: 10, fontWeight: 700, color: "#a5b4fc",
          background: "rgba(165, 180, 252, 0.15)",
          borderRadius: 8, padding: "4px 10px", letterSpacing: "0.08em",
          fontFamily: "'DM Mono', monospace",
        }}>#{record.Id}</span>

        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: "#ffffff" }}>
            {record.City}, {record.Country}
          </span>
          <span style={{ fontSize: 12, color: "rgba(255, 255, 255, 0.5)" }}>
            {new Date(record.Date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" })}
          </span>
        </div>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{
            fontSize: 11, fontWeight: 600, color: uv.color, background: uv.bg,
            borderRadius: 20, padding: "4px 12px", border: `1px solid ${uv.color}33`
          }}>{record.MaxUvIndex} · {uv.label}</span>
          <span style={{ color: "rgba(255, 255, 255, 0.3)", fontSize: 20, lineHeight: 1, transition: "transform 0.3s", transform: expanded ? "rotate(180deg)" : "rotate(0)" }}>
             ▼
          </span>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
        borderTop: "1px solid rgba(255, 255, 255, 0.08)",
        background: "rgba(0, 0, 0, 0.1)",
      }}>
        {[
          { icon: "🌡️", label: "Max temp",   value: `${record.MaxTemperature}°C` },
          { icon: "❄️",  label: "Min temp",   value: `${record.MinTemperature}°C` },
          { icon: "💨",  label: "Wind",        value: `${record.MaxWindSpeed} km/h` },
          { icon: "🌅",  label: "Daylight",    value: formatDuration(record.DaylightDuration) },
          { icon: "💵",  label: record.Currency, value: record.CurrencyValue },
        ].map(({ icon, label, value }) => (
          <div key={label} style={{ padding: "14px 20px", borderRight: "1px solid rgba(255, 255, 255, 0.05)" }}>
            <div style={{ fontSize: 10, color: "rgba(255, 255, 255, 0.4)", marginBottom: 6, display: "flex", gap: 6, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              {icon} {label}
            </div>
            <div style={{ fontSize: 16, fontWeight: 600, color: "#e5e7eb", fontFamily: "'DM Mono', monospace" }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Expanded details */}
      {expanded && (
        <div style={{ 
          padding: "20px 24px", 
          borderTop: "1px solid rgba(255, 255, 255, 0.08)", 
          display: "flex", 
          flexDirection: "column", 
          gap: 18,
          background: "rgba(255, 255, 255, 0.02)"
        }}>
          <div style={{
            background: "rgba(165, 180, 252, 0.08)",
            borderLeft: "4px solid #818cf8",
            borderRadius: "0 12px 12px 0",
            padding: "14px 20px",
            fontSize: 14, color: "#c7d2fe", lineHeight: 1.6,
          }}>
            <div style={{ fontSize: 10, color: "rgba(165, 180, 252, 0.6)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8, fontWeight: 700 }}>
              💡 Fact of the day
            </div>
            {record.Fact}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
            <MetaRow label="Creator"  value={record.Creator} />
            <MetaRow label="Created"  value={formatDateTime(record.CreationDatetime)} />
            <MetaRow label="Updated"  value={formatDateTime(record.LastUpdatedDatetime)} />
            <MetaRow label="Batch ID" value={record.BatchId} mono />
          </div>
        </div>
      )}
    </div>
  );
}
