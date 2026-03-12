import { colors } from "../../common/Colors";

const fmtRev = (n: number) =>
  n >= 100000 ? `₹${(n / 100000).toFixed(2)}L`
  : n >= 1000  ? `₹${(n / 1000).toFixed(1)}K`
  : `₹${n}`;

interface ChartTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

export const ChartTooltip = ({ active, payload, label }: ChartTooltipProps) => {
  if (!active || !payload?.length) return null;

  return (
    <div style={{
      background: colors.white,
      border: `1px solid ${colors.border}`,
      borderRadius: 10,
      padding: "10px 14px",
      fontSize: 12,
      boxShadow: "0 6px 20px rgba(0,0,0,0.09)",
    }}>
      <div style={{ color: colors.textMuted, marginBottom: 6 }}>{label}</div>
      {payload.map((p: any) => (
        <div
          key={p.dataKey}
          style={{
            display: "flex", gap: 8, alignItems: "center",
            color: colors.textPrimary, fontWeight: 700, marginBottom: 2,
          }}
        >
          <span style={{
            width: 8, height: 8, borderRadius: "50%",
            background: p.fill || p.stroke, flexShrink: 0,
          }} />
          {fmtRev(p.value)}
          <span style={{ color: colors.textMuted, fontWeight: 400 }}>{p.name}</span>
        </div>
      ))}
    </div>
  );
};