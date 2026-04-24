import { useState, useEffect, useRef } from "react";
import { colors } from "../../common/Colors";

const FILTER_OPTS = ["Today", "This Week", "This Month", "This Year", "Custom"];

interface DropdownProps {
  value: string;
  onChange: (val: string, customDateRange?: { from: Date; to: Date }) => void;
  minWidth?: number;
}

export const Dropdown = ({ value, onChange, minWidth = 110 }: DropdownProps) => {
  const [open, setOpen] = useState(false);
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setShowCustomDatePicker(false);
      }
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const handleOptionClick = (opt: string) => {
    if (opt === "Custom") {
      setShowCustomDatePicker(true);
    } else {
      onChange(opt);
      setOpen(false);
    }
  };

  const handleCustomDateSubmit = () => {
    if (fromDate && toDate) {
      const from = new Date(fromDate);
      const to = new Date(toDate);
      if (from <= to) {
        onChange("Custom", { from, to });
        setShowCustomDatePicker(false);
        setOpen(false);
        setFromDate("");
        setToDate("");
      } else {
        alert("From date must be before or equal to To date");
      }
    } else {
      alert("Please select both from and to dates");
    }
  };

  const handleCancel = () => {
    setShowCustomDatePicker(false);
    setFromDate("");
    setToDate("");
  };

  const formatDateRange = () => {
    if (value === "Custom" && onChange.length > 1) {
      // If we had stored the date range, we could show it here
      return "Custom Range";
    }
    return value;
  };

  return (
<div
  ref={ref}
  style={{
    position: "relative",
    userSelect: "none",
    flexShrink: 0,
    zIndex: open || showCustomDatePicker ? 9999 : 1,
  }}
>      <button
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
        {formatDateRange()}
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
          <path
            d={open ? "M2 8l4-4 4 4" : "M2 4l4 4 4-4"}
            stroke={colors.textMuted} strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && !showCustomDatePicker && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", right: 0,
          background: colors.white, border: `1px solid ${colors.border}`,
          borderRadius: 10, boxShadow: "0 6px 20px rgba(0,0,0,0.09)",
          zIndex: 9999,
minWidth: 145,
overflow: "visible",
        }}>
          {FILTER_OPTS.map((opt) => (
            <div
              key={opt}
              onClick={() => handleOptionClick(opt)}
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

      {showCustomDatePicker && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", right: 0, 
          background: colors.white, border: `1px solid ${colors.border}`,
          borderRadius: 10, boxShadow: "0 6px 20px rgba(0,0,0,0.09)",
          zIndex: 9999,
      width: "min(260px, calc(100vw - 32px))",
      maxWidth: "calc(100vw - 32px)",
      padding: "12px",
      boxSizing: "border-box",
        }}>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, marginBottom: 6, color: colors.textSecondary }}>
              From Date:
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              style={{
                width: "100%", padding: "6px 10px", borderRadius: 6,
                border: `1px solid ${colors.border}`, fontSize: 13,
                fontFamily: "inherit",
              }}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, marginBottom: 6, color: colors.textSecondary }}>
              To Date:
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              style={{
                width: "100%", padding: "6px 10px", borderRadius: 6,
                border: `1px solid ${colors.border}`, fontSize: 13,
                fontFamily: "inherit",
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button
              onClick={handleCancel}
              style={{
                padding: "5px 12px", borderRadius: 6, fontSize: 12,
                border: `1px solid ${colors.border}`, background: colors.white,
                cursor: "pointer", fontFamily: "inherit",
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleCustomDateSubmit}
              style={{
                padding: "5px 12px", borderRadius: 6, fontSize: 12,
                border: "none", background: colors.primary, color: "white",
                cursor: "pointer", fontFamily: "inherit",
              }}
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
};