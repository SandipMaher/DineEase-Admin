import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, Legend,
} from "recharts";
import { colors } from "../../common/Colors";
import { Dropdown } from "./Dropdown";
import { ChartTooltip } from "./ChartTooltip";

const fmtRev = (n: number) =>
  n >= 100000 ? `₹${(n / 100000).toFixed(2)}L`
  : n >= 1000  ? `₹${(n / 1000).toFixed(1)}K`
  : `₹${n}`;

const todayStr = () => {
  const d = new Date();
  return `${d.getDate().toString().padStart(2, "0")} Mar ${d.getFullYear()}`;
};

export interface SalesDataPoint {
  label: string;
  value: number;
}

interface SalesBarChartProps {
  title: string;
  barColor: string;
  legendLabel: string;
  dataMap: Record<string, SalesDataPoint[]>;
  filter: string;
  onFilterChange: (val: string, customDateRange?: { from: Date; to: Date }) => void;
}

const filterKey = (l: string) =>
  l === "Today" ? "today"
  : l === "This Week" ? "week"
  : l === "This Month" ? "month"
  : l === "This Year" ? "year"
  : "custom";

export const SalesBarChart = ({
  title,
  barColor,
  legendLabel,
  dataMap,
  filter,
  onFilterChange,
}: SalesBarChartProps) => {
  const fk   = filterKey(filter);
  const data = dataMap[fk] ?? [];
  const slice = data.slice(0, 14);
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div style={{
      background: colors.card, border: `1px solid ${colors.border}`,
      borderRadius: 16, padding: "22px 24px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
      flex: 1, minWidth: 0,
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 6 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, color: colors.textPrimary }}>{title}</div>
          <div style={{ fontSize: 12, color: colors.textLabel, marginTop: 2 }}>{todayStr()}</div>
        </div>
        <Dropdown value={filter} onChange={onFilterChange} />
      </div>

      {/* Total */}
      <div style={{
        fontSize: 24, fontWeight: 800, color: colors.textPrimary,
        marginBottom: 18, letterSpacing: -0.5,
      }}>
        {fmtRev(total)}
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={slice} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid stroke={colors.border} vertical={false} strokeDasharray="4 4" />
          <XAxis
            dataKey="label"
            tick={{ fill: colors.textLabel, fontSize: 11 }}
            axisLine={false} tickLine={false}
          />
          <YAxis
            tick={{ fill: colors.textLabel, fontSize: 10 }}
            axisLine={false} tickLine={false}
            tickFormatter={fmtRev} width={58}
          />
          <Tooltip content={<ChartTooltip />} />
          <Bar dataKey="value" name={legendLabel} fill={barColor} radius={[5, 5, 0, 0]} maxBarSize={48}>
            {slice.map((_, i) => (
              <Cell
                key={i}
                fill={i === slice.length - 1 ? barColor : `${barColor}99`}
              />
            ))}
          </Bar>
          <Legend
            iconType="square" iconSize={10}
            formatter={() => (
              <span style={{ color: colors.textSecondary, fontSize: 12, fontWeight: 500 }}>
                {legendLabel}
              </span>
            )}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};