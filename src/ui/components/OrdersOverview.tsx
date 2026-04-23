import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { colors } from "../../common/Colors";
import { Dropdown } from "./Dropdown";
import { ChartTooltip } from "./ChartTooltip";

const fmtNum = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : `${n}`);

const todayStr = () => {
  const d = new Date();
  return `${d.getDate().toString().padStart(2, "0")} Mar ${d.getFullYear()}`;
};

interface StatBubbleProps {
  count: string | number;
  label: string;
  color: string;
  bg: string;
}

const StatBubble = ({ count, label, color, bg }: StatBubbleProps) => (
  <div style={{
    background: bg, border: `1px solid ${colors.border}`,
    borderRadius: 12, padding: "14px 10px", textAlign: "center",
  }}>
    <div style={{ fontSize: 26, fontWeight: 800, color }}>{count}</div>
    <div style={{
      fontSize: 11, color: colors.textLabel,
      textTransform: "uppercase", letterSpacing: 0.7, marginTop: 3,
    }}>{label}</div>
  </div>
);

export interface OrdersDataPoint {
  label: string;
  orders: number;
}

export interface OrdersSummary {
  completed: number;
  cancelled: number;
  rejected: number;
  due: number;
}

interface OrdersOverviewProps {
  summaryMap: Record<string, OrdersSummary>;
  chartDataMap: Record<string, OrdersDataPoint[]>;
  filter: string;
  onFilterChange: (val: string, customDateRange?: { from: Date; to: Date }) => void;
}

const filterKey = (l: string) =>
  l === "Today" ? "today"
  : l === "This Week" ? "week"
  : l === "This Month" ? "month"
  : l === "This Year" ? "year"
  : "custom";

export const OrdersOverview = ({
  summaryMap,
  chartDataMap,
  filter,
  onFilterChange,
}: OrdersOverviewProps) => {
   const fk      = filterKey(filter);
  const data    = (chartDataMap[fk] ?? []).slice(0, 12);
  const summary = summaryMap[fk] ?? { completed: 0, cancelled: 0, rejected: 0, due: 0 };

  return (
    <div style={{
      background: colors.card, border: `1px solid ${colors.border}`,
      borderRadius: 16, padding: "22px 24px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 4, height: 34, borderRadius: 4, background: colors.iconBlue, flexShrink: 0 }} />
          <div>
            <div style={{ color: colors.textPrimary, fontWeight: 700, fontSize: 15 }}>Orders Overview</div>
            <div style={{ color: colors.textLabel, fontSize: 12, marginTop: 1 }}>{todayStr()}</div>
          </div>
        </div>
        <Dropdown value={filter} onChange={onFilterChange} />
      </div>

      {/* Stat bubbles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <StatBubble count={fmtNum(summary.completed)} label="Completed"
          color={colors.statCompleted} bg={colors.statusCompletBg} />
        <StatBubble count={fmtNum(summary.cancelled)} label="Cancelled"
          color={colors.statPending}   bg={colors.statusPendingBg} />
        <StatBubble count={fmtNum(summary.rejected)}  label="Rejected"
          color={colors.danger}        bg={colors.statusRejectedBg} />
        <StatBubble count={fmtNum(summary.due)}       label="Due"
          color={colors.statActive}    bg={colors.statusActiveBg} />
      </div>

      {/* Bar chart */}
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} margin={{ top: 0, right: 0, left: -22, bottom: 0 }}>
          <CartesianGrid stroke={colors.border} vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="label" tick={{ fill: colors.textLabel, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: colors.textLabel, fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTooltip />} />
          <Bar dataKey="orders" radius={[5, 5, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={i === data.length - 1 ? colors.iconBlue : `${colors.iconBlue}50`} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};