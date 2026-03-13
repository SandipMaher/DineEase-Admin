import { useState, useEffect, useRef } from "react";
import { colors } from "../../common/Colors";

const FILTER_OPTS = ["Today", "This Week", "This Month", "This Year"];

interface DropdownProps {
  value: string;
  onChange: (val: string) => void;
  minWidth?: number;
}

export const Dropdown = ({ value, onChange, minWidth = 110 }: DropdownProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative", userSelect: "none", flexShrink: 0 }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "7px 13px", borderRadius: 8,
          border: `1.5px solid ${colors.border}`,
          background: colors.white, color: colors.textSecondary,
          fontSize: 13, fontWeight: 500, cursor: "pointer",
          fontFamily: "inherit", minWidth: "min-content", justifyContent: "space-between",
        }}
      >
        {value}
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
          <path
            d={open ? "M2 8l4-4 4 4" : "M2 4l4 4 4-4"}
            stroke={colors.textMuted} strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", right: 0,
          background: colors.white, border: `1px solid ${colors.border}`,
          borderRadius: 10, boxShadow: "0 6px 20px rgba(0,0,0,0.09)",
          zIndex: 50, minWidth: 145, overflow: "hidden",
        }}>
          {FILTER_OPTS.map((opt) => (
            <div
              key={opt}
              onClick={() => { onChange(opt); setOpen(false); }}
              style={{
                padding: "9px 14px", fontSize: 13, cursor: "pointer",
                color: value === opt ? colors.primary : colors.textPrimary,
                fontWeight: value === opt ? 600 : 400,
                background: value === opt ? `${colors.primary}0D` : "transparent",
                transition: "background 0.12s",
              }}
              onMouseEnter={(e) => {
                if (value !== opt) (e.currentTarget as HTMLDivElement).style.background = colors.rowHover;
              }}
              onMouseLeave={(e) => {
                if (value !== opt) (e.currentTarget as HTMLDivElement).style.background = "transparent";
              }}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};