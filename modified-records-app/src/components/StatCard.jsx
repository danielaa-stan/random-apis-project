import React from 'react';

export function StatCard({ icon, label, value, unit }) {
  return (
    <div style={{
      background: "rgba(255, 255, 255, 0.07)",
      backdropFilter: "blur(16px)",
      WebkitBackdropFilter: "blur(16px)",
      border: "1px solid rgba(255, 255, 255, 0.15)",
      borderRadius: 20,
      padding: "20px 24px",
      display: "flex",
      flexDirection: "column",
      gap: 10,
      boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.3)",
    }}>
      <div style={{ 
        fontSize: 11, 
        color: "rgba(255, 255, 255, 0.6)", 
        textTransform: "uppercase", 
        letterSpacing: "0.12em", 
        display: "flex", 
        alignItems: "center", 
        gap: 8 
      }}>
        <span style={{ fontSize: 16 }}>{icon}</span>
        {label}
      </div>
      <div style={{ 
        fontSize: 28, 
        fontWeight: 700, 
        color: "#ffffff", 
        lineHeight: 1, 
        fontFamily: "'DM Mono', monospace",
        textShadow: "0 2px 4px rgba(0,0,0,0.2)"
      }}>
        {value}
        {unit && <span style={{ fontSize: 14, fontWeight: 400, marginLeft: 4, color: "rgba(255, 255, 255, 0.5)" }}>{unit}</span>}
      </div>
    </div>
  );
}
