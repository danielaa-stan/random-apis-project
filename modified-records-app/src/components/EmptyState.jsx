import React from 'react';

export function EmptyState({ icon, title, subtitle }) {
  return (
    <div style={{ textAlign: "center", padding: "6rem 2rem", color: "rgba(255, 255, 255, 0.4)" }}>
      <div style={{ fontSize: 56, marginBottom: 16, filter: "drop-shadow(0 0 10px rgba(255,255,255,0.1))" }}>{icon}</div>
      <div style={{ fontSize: 18, fontWeight: 600, color: "rgba(255, 255, 255, 0.8)", marginBottom: 6 }}>{title}</div>
      {subtitle && <div style={{ fontSize: 14, color: "rgba(255, 255, 255, 0.45)" }}>{subtitle}</div>}
    </div>
  );
}
