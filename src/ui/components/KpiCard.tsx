import { useState } from "react";
import { colors } from "../../common/Colors";
import { Dropdown } from "./Dropdown";

const fmtRev = (n: number) =>
  n >= 100000
    ? `₹${(n / 100000).toFixed(2)}L`
    : n >= 1000
      ? `₹${(n / 1000).toFixed(1)}K`
      : `₹${n}`;

const fmtNum = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(1)}K` : `${n}`;

const todayStr = () => {
  const d = new Date();
  return `${d.getDate().toString().padStart(2, "0")} Mar ${d.getFullYear()}`;
};

const filterKey = (l: string) =>
  l === "Today"
    ? "today"
    : l === "This Week"
      ? "week"
      : l === "This Month"
        ? "month"
        : l === "This Year"
          ? "year"
          : "custom";

interface KpiCardProps {
  icon: string;
  iconBg: string;
  accentColor: string;
  title: string;
  revenueMap: Record<string, number>;
  orderCountMap: Record<string, number>;
  orderLabel: string;
  todayDelta: number;
  filter: string;
  onFilterChange: (
    val: string,
    customDateRange?: { from: Date; to: Date },
  ) => void;
}

export const KpiCard = ({
  icon,
  iconBg,
  accentColor,
  title,
  revenueMap,
  orderCountMap,
  orderLabel,
  todayDelta,
  filter,
  onFilterChange,
}: KpiCardProps) => {
  const fk = filterKey(filter);
  const revenue = revenueMap[fk] ?? 0;
  const count = orderCountMap[fk] ?? 0;

  return (
    <div
      style={{
        background: colors.card,
        border: `1px solid ${colors.border}`,
        borderRadius: 16,
        padding: "22px 24px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
        flex: 1,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
          position: "relative",
  overflow: "visible",
  zIndex: 20,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 18,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 13,
              background: iconBg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              flexShrink: 0,
            }}
          >
            {icon}
          </div>
          <div>
            <div
              style={{
                color: colors.textPrimary,
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              {title}
            </div>
            <div
              style={{ color: colors.textLabel, fontSize: 12, marginTop: 2 }}
            >
              {todayStr()}
            </div>
          </div>
        </div>
        <Dropdown value={filter} onChange={onFilterChange} />
      </div>

      {/* Big value */}
      <div
        style={{
          color: colors.textPrimary,
          fontSize: 34,
          fontWeight: 800,
          letterSpacing: -1,
          marginBottom: 4,
        }}
      >
        {fmtRev(revenue)}
      </div>

      {/* Footer */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 12,
          borderTop: `1px solid ${colors.border}`,
          marginTop: "auto",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: `${accentColor}18`,
              border: `1px solid ${accentColor}30`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12,
              fontWeight: 700,
              color: accentColor,
            }}
          >
            {fmtNum(count)}
          </div>
          <span style={{ color: colors.textMuted, fontSize: 13 }}>
            {orderLabel}
          </span>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ color: colors.textLabel, fontSize: 11 }}>Today</div>
          <div style={{ color: colors.success, fontSize: 13, fontWeight: 700 }}>
            +{fmtRev(todayDelta)}
          </div>
        </div>
      </div>
    </div>
  );
};
