import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { colors } from "../../common/Colors";
import { Dropdown } from "./Dropdown";
import { useState } from "react";

const fmtRev = (n: number) =>
  n >= 100000 ? `₹${(n / 100000).toFixed(2)}L`
  : n >= 1000  ? `₹${(n / 1000).toFixed(1)}K`
  : `₹${n}`;

const todayStr = () => {
  const d = new Date();
  return `${d.getDate().toString().padStart(2, "0")} Mar ${d.getFullYear()}`;
};

export interface PaymentMethod {
  label: string;
  amount: number;
  color: string;
}

interface PaymentSummaryProps {
  methodsMap: Record<string, PaymentMethod[]>;
  filter: string;
  onFilterChange: (val: string, customDateRange?: { from: Date; to: Date }) => void;
}
export const PaymentSummary = ({
  methodsMap,
  filter,
  onFilterChange,
}: PaymentSummaryProps) => {
const fk =
  filter === "Today" ? "today"
  : filter === "This Week" ? "week"
  : filter === "This Month" ? "month"
  : filter === "This Year" ? "year"
  : "custom";  const methods = methodsMap[fk] ?? [];

  return (
    <div style={{
      background: colors.card, border: `1px solid ${colors.border}`,
      borderRadius: 16, padding: "22px 24px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 4, height: 34, borderRadius: 4, background: colors.warning, flexShrink: 0 }} />
          <div>
            <div style={{ color: colors.textPrimary, fontWeight: 700, fontSize: 15 }}>Payment Summary</div>
            <div style={{ color: colors.textLabel, fontSize: 12, marginTop: 1 }}>{todayStr()}</div>
          </div>
        </div>
        <Dropdown value={filter} onChange={onFilterChange} />
      </div>

      {/* Methods list */}
      <div style={{ marginBottom: 8 }}>
        <div style={{
          color: colors.warning, fontSize: 11, fontWeight: 700,
          textTransform: "uppercase", letterSpacing: 1, marginBottom: 12,
        }}>
          Payment Methods
        </div>
        {methods.map((pm, idx) => (
          <div key={pm.label} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "11px 0",
            borderBottom: idx < methods.length - 1 ? `1px solid ${colors.border}` : "none",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: pm.color, flexShrink: 0 }} />
              <span style={{ color: colors.textSecondary, fontSize: 14 }}>{pm.label}</span>
            </div>
            <span style={{ color: colors.textPrimary, fontWeight: 700, fontSize: 14 }}>{fmtRev(pm.amount)}</span>
          </div>
        ))}
      </div>

      {/* Donut + legend */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 16 }}>
        <ResponsiveContainer width={120} height={120}>
          <PieChart>
            <Pie
              data={methods} cx="50%" cy="50%"
              innerRadius={34} outerRadius={54}
              dataKey="amount" paddingAngle={3}
              startAngle={90} endAngle={-270}
            >
              {methods.map((pm, i) => <Cell key={i} fill={pm.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {methods.map((pm) => (
            <div key={pm.label} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12 }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: pm.color, flexShrink: 0 }} />
              <span style={{ color: colors.textMuted }}>{pm.label}</span>
              <span style={{ color: pm.color, fontWeight: 700, marginLeft: 4 }}>{fmtRev(pm.amount)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};