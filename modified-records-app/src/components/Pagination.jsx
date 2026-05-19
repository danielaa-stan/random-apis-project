import React from 'react';

export function Pagination({ page, totalPages, onPrev, onNext }) {
  const btnStyle = (disabled) => ({
    border: "1px solid rgba(255, 255, 255, 0.15)",
    background: disabled ? "rgba(255, 255, 255, 0.02)" : "rgba(255, 255, 255, 0.08)",
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
    borderRadius: 12,
    padding: "10px 24px",
    fontSize: 14,
    fontWeight: 600,
    cursor: disabled ? "not-allowed" : "pointer",
    color: disabled ? "rgba(255, 255, 255, 0.2)" : "#ffffff",
    transition: "all 0.2s",
    outline: "none",
  });

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginTop: 32 }}>
      <button 
        onClick={onPrev} 
        disabled={page === 0} 
        style={btnStyle(page === 0)}
        onMouseEnter={e => { if (page !== 0) e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)"; }}
        onMouseLeave={e => { if (page !== 0) e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)"; }}
      >
        ← Previous
      </button>
      
      <span style={{ fontSize: 14, color: "rgba(255, 255, 255, 0.5)", fontFamily: "'DM Mono', monospace", fontWeight: 500 }}>
        <strong style={{ color: "#ffffff" }}>{page + 1}</strong> / {totalPages}
      </span>

      <button 
        onClick={onNext} 
        disabled={page === totalPages - 1} 
        style={btnStyle(page === totalPages - 1)}
        onMouseEnter={e => { if (page !== totalPages - 1) e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)"; }}
        onMouseLeave={e => { if (page !== totalPages - 1) e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)"; }}
      >
        Next →
      </button>
    </div>
  );
}
