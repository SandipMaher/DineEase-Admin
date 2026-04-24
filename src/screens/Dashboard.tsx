import { useState, useEffect, useCallback } from "react";
import API, { URL_PATH } from "../common/API";
import { colors } from "../common/Colors";
import { KpiCard } from "../ui/components/KpiCard";
import { SalesBarChart } from "../ui/components/SalesBarChart";
import type { SalesDataPoint } from "../ui/components/SalesBarChart";
import { PaymentSummary } from "../ui/components/PaymentSummary";
import type { PaymentMethod } from "../ui/components/PaymentSummary";
import { OrdersOverview } from "../ui/components/OrdersOverview";
import type {
  OrdersSummary,
  OrdersDataPoint,
} from "../ui/components/OrdersOverview";

// ── Types ─────────────────────────────────────────────────────────────────────
interface OrderItem {
  dishId: string;
  name: string;
  price: number;
  qty: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  ownerId: string;
  tableId: string;
  items: OrderItem[];
  customerName?: string;
  customerPhone?: string;
  status: "pending" | "active" | "paid" | "rejected" | "cancelled";
  source: "counter" | "qr";
  paymentMode?: "cash" | "upi" | "card" | "other";
  rejectReason?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Date range helpers ────────────────────────────────────────────────────────
type Period = "today" | "week" | "month" | "year" | "custom";

// ── Revenue calculator ────────────────────────────────────────────────────────
const getOrderRevenue = (order: Order): number =>
  order.items.reduce((sum, item) => sum + item.price * item.qty, 0);

// ── Build sales chart data ────────────────────────────────────────────────────
const buildSalesData = (orders: Order[], period: Period): SalesDataPoint[] => {
  if (period === "today") {
    const b: Record<string, number> = {};
    for (let h = 0; h < 24; h++) b[`${h.toString().padStart(2, "0")}:00`] = 0;
    orders.forEach((o) => {
      const k = `${new Date(o.createdAt).getHours().toString().padStart(2, "0")}:00`;
      b[k] = (b[k] || 0) + getOrderRevenue(o);
    });
    return Object.entries(b).map(([label, value]) => ({ label, value }));
  }
  if (period === "week") {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const b: Record<string, number> = {};
    days.forEach((d) => (b[d] = 0));
    orders.forEach((o) => {
      const d = days[new Date(o.createdAt).getDay()];
      b[d] += getOrderRevenue(o);
    });
    return Object.entries(b).map(([label, value]) => ({ label, value }));
  }
  if (period === "month" || period === "custom") {
    const b: Record<string, number> = {};
    orders.forEach((o) => {
      const d = `${new Date(o.createdAt).getDate()}`;
      b[d] = (b[d] || 0) + getOrderRevenue(o);
    });
    return Object.entries(b)
      .sort((a, b) => +a[0] - +b[0])
      .map(([label, value]) => ({ label, value }));
  }
  // year
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const b: Record<string, number> = {};
  months.forEach((m) => (b[m] = 0));
  orders.forEach((o) => {
    const m = months[new Date(o.createdAt).getMonth()];
    b[m] += getOrderRevenue(o);
  });
  return Object.entries(b).map(([label, value]) => ({ label, value }));
};

// ── Build orders chart data ───────────────────────────────────────────────────
const buildOrdersData = (
  orders: Order[],
  period: Period,
): OrdersDataPoint[] => {
  if (period === "today") {
    const b: Record<string, number> = {};
    for (let h = 0; h < 24; h++) b[`${h.toString().padStart(2, "0")}:00`] = 0;
    orders.forEach((o) => {
      const k = `${new Date(o.createdAt).getHours().toString().padStart(2, "0")}:00`;
      b[k]++;
    });
    return Object.entries(b).map(([label, orders]) => ({ label, orders }));
  }
  if (period === "week") {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const b: Record<string, number> = {};
    days.forEach((d) => (b[d] = 0));
    orders.forEach((o) => {
      b[days[new Date(o.createdAt).getDay()]]++;
    });
    return Object.entries(b).map(([label, orders]) => ({ label, orders }));
  }
  if (period === "month" || period === "custom") {
    const b: Record<string, number> = {};
    orders.forEach((o) => {
      const d = `${new Date(o.createdAt).getDate()}`;
      b[d] = (b[d] || 0) + 1;
    });
    return Object.entries(b)
      .sort((a, b) => +a[0] - +b[0])
      .map(([label, orders]) => ({ label, orders }));
  }
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const b: Record<string, number> = {};
  months.forEach((m) => (b[m] = 0));
  orders.forEach((o) => {
    b[months[new Date(o.createdAt).getMonth()]]++;
  });
  return Object.entries(b).map(([label, orders]) => ({ label, orders }));
};

// ── Build payment methods ─────────────────────────────────────────────────────
const buildPaymentMethods = (orders: Order[]): PaymentMethod[] => {
  const totals = { upi: 0, cash: 0, card: 0, other: 0 };
  orders
    .filter((o) => o.status === "paid")
    .forEach((o) => {
      const mode = (o.paymentMode ?? "cash") as keyof typeof totals;
      totals[mode in totals ? mode : "other"] += getOrderRevenue(o);
    });
  return [
    { label: "UPI", amount: totals.upi, color: colors.primary },
    { label: "Cash", amount: totals.cash, color: colors.statActive },
    { label: "Card", amount: totals.card, color: colors.iconBlue },
    { label: "Other", amount: totals.other, color: colors.textLabel },
  ].filter((m) => m.amount > 0);
};

const todayStr = () => {
  const d = new Date();
  return `${d.getDate().toString().padStart(2, "0")} Mar ${d.getFullYear()}`;
};

// ── Skeleton ──────────────────────────────────────────────────────────────────
const Skeleton = ({ h = 180 }: { h?: number }) => (
  <div
    style={{
      height: h,
      borderRadius: 16,
      background: `linear-gradient(90deg, ${colors.border} 25%, ${colors.cardSoft} 50%, ${colors.border} 75%)`,
      backgroundSize: "200% 100%",
      animation: "shimmer 1.4s infinite",
    }}
  />
);

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(
    async (
      period: Period = selectedPeriod,
      range?: { from: Date; to: Date } | null,
    ) => {
      try {
        setLoading(true);
        setError(null);

        const params: Record<string, string> = {};

        if (range?.from && range?.to) {
          const toDateOnly = (date: Date) => {
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, "0");
            const d = String(date.getDate()).padStart(2, "0");
            return `${y}-${m}-${d}`;
          };

          params.from = toDateOnly(range.from);
          params.to = toDateOnly(range.to);
        } else {
          params.period = period;
        }

        const res = await API<{ success: boolean; data: Order[] }>(
          "GET",
          URL_PATH.GetOrders,
          undefined,
          { params },
        );

        setAllOrders(res.data ?? []);
      } catch (err: any) {
        setError(
          err?.response?.data?.message ?? "Failed to load dashboard data",
        );
      } finally {
        setLoading(false);
      }
    },
    [selectedPeriod],
  );

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 60_000); // auto-refresh every 60s
    return () => clearInterval(interval);
  }, [fetchOrders]);

  // ── Derived: today's KPI values ───────────────────────────────────────────
  const todayOrders = filterByPeriod(allOrders, "today");
  const todayRevenue = todayOrders
    .filter((o) => o.status === "paid")
    .reduce((s, o) => s + getOrderRevenue(o), 0);
  const todayDineIn = todayOrders.filter((o) => o.source === "counter");
  const todayDineInRev = todayDineIn
    .filter((o) => o.status === "paid")
    .reduce((s, o) => s + getOrderRevenue(o), 0);

  // ── Derived: chart data maps for all periods ──────────────────────────────
  const periods: Period[] = ["today", "week", "month", "year"];

  const dineInDataMap: Record<string, SalesDataPoint[]> = {};
  const qrDataMap: Record<string, SalesDataPoint[]> = {};
  const ordersChartMap: Record<string, OrdersDataPoint[]> = {};

  periods.forEach((p) => {
    const periodOrders = filterByPeriod(allOrders, p);
    dineInDataMap[p] = buildSalesData(
      periodOrders.filter((o) => o.source === "counter" && o.status === "paid"),
      p,
    );
    qrDataMap[p] = buildSalesData(
      periodOrders.filter((o) => o.source === "qr" && o.status === "paid"),
      p,
    );
    ordersChartMap[p] = buildOrdersData(periodOrders, p);
  });

  // ── Derived: payment summary & orders overview (today) ───────────────────
  const paymentMethods = buildPaymentMethods(todayOrders);

  const ordersSummary: OrdersSummary = {
    completed: todayOrders.filter((o) => o.status === "paid").length,
    cancelled: todayOrders.filter((o) => o.status === "cancelled").length,
    rejected: todayOrders.filter((o) => o.status === "rejected").length,
    due: todayOrders.filter(
      (o) => o.status === "active" || o.status === "pending",
    ).length,
  };

  // ── Spark data (last 7 hourly points for KPI cards) ──────────────────────
  const earningsSparkData = buildSalesData(todayOrders, "today")
    .slice(-7)
    .map((d) => ({ value: d.value }));
  const dineInSparkData = buildSalesData(todayDineIn, "today")
    .slice(-7)
    .map((d) => ({ value: d.value }));

  return (
    <>
      <style>{`
        @keyframes fadeUp  { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        @keyframes shimmer { 0% { background-position:200% 0; } 100% { background-position:-200% 0; } }
        .fa0{animation:fadeUp .3s ease both}
        .fa1{animation:fadeUp .3s .07s ease both}
        .fa2{animation:fadeUp .3s .14s ease both}
        .fa3{animation:fadeUp .3s .21s ease both}
        .fa4{animation:fadeUp .3s .28s ease both}
        .fa5{animation:fadeUp .3s .35s ease both}
      `}</style>

      <div
        style={{
          minHeight: "100vh",
          background: colors.background,
          paddingBottom: 52,
        }}
      >
        {/* ── Header ── */}
        <div
          style={{
            background: colors.white,
            borderBottom: `1px solid ${colors.border}`,
            padding: "0 16px",
            height: 62,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "sticky",
            top: 0,
            zIndex: 20,
            boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: colors.primary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
              }}
            >
              📊
            </div>
            <div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 16,
                  color: colors.textPrimary,
                }}
              >
                Dashboard
              </div>
              <div style={{ fontSize: 11, color: colors.textMuted }}>
                Hotel Aditya · Nashik
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              onClick={fetchOrders}
              disabled={loading}
              style={{
                background: colors.cardSoft,
                border: `1px solid ${colors.border}`,
                borderRadius: 8,
                padding: "5px 12px",
                cursor: loading ? "not-allowed" : "pointer",
                fontSize: 12,
                color: colors.textMuted,
                fontFamily: "inherit",
                opacity: loading ? 0.6 : 1,
              }}
            >
              {loading ? "⟳ Loading..." : "⟳ Refresh"}
            </button>
            <span
              style={{
                fontSize: 12,
                color: colors.textMuted,
                background: colors.cardSoft,
                border: `1px solid ${colors.border}`,
                padding: "4px 12px",
                borderRadius: 20,
              }}
            >
               {todayStr()}
            </span>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: colors.statusPaidBg,
                color: colors.statusPaidText,
                fontSize: 12,
                fontWeight: 600,
                padding: "4px 12px",
                borderRadius: 20,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: colors.success,
                  display: "inline-block",
                }}
              />
              Live
            </span>
          </div>
        </div>

        <div style={{ padding: "20px 16px", maxWidth: 1400, margin: "0 auto" }}>
          {/* ── Error banner ── */}
          {error && (
            <div
              style={{
                background: colors.statusRejectedBg,
                border: `1px solid ${colors.danger}`,
                borderRadius: 12,
                padding: "14px 20px",
                marginBottom: 20,
                color: colors.statusRejectedText,
                fontSize: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span>⚠️ {error}</span>
              <button
                onClick={fetchOrders}
                style={{
                  background: colors.danger,
                  color: colors.white,
                  border: "none",
                  borderRadius: 8,
                  padding: "6px 14px",
                  fontSize: 12,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                Retry
              </button>
            </div>
          )}

          {/* ── Skeleton while loading ── */}
          {loading ? (
            <div  className="flex flex-col gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div style={{ flex: 1 }}>
                  <Skeleton h={180} />
                </div>
                <div style={{ flex: 1 }}>
                  <Skeleton h={180} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div style={{ flex: 1 }}>
                  <Skeleton h={320} />
                </div>
                <div style={{ flex: 1 }}>
                  <Skeleton h={320} />
                </div>
              </div>
              <div
className="grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-5"
              >
                <Skeleton h={280} />
                <Skeleton h={280} />
              </div>
            </div>
          ) : (
            <>
              {/* Row 1 — KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                <div className="fa0">
                  <KpiCard
                    icon="📈"
                    iconBg={`${colors.primary}18`}
                    accentColor={colors.primary}
                    title="Overall Earnings"
                    revenue={todayRevenue}
                    orderCount={todayOrders.length}
                    orderLabel="Total Orders"
                    todayDelta={todayRevenue}
                    sparkData={earningsSparkData}
                  />
                </div>
                <div className="fa1">
                  <KpiCard
                    icon="🍽️"
                    iconBg={`${colors.danger}15`}
                    accentColor={colors.danger}
                    title="Dine-In Orders"
                    revenue={todayDineInRev}
                    orderCount={todayDineIn.length}
                    orderLabel="Dine-In Orders"
                    todayDelta={todayDineInRev}
                    sparkData={dineInSparkData}
                  />
                </div>
              </div>

              {/* Row 2 — Sales Bar Charts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                <div className="fa2" >
                  <SalesBarChart
                    title="Dine-In Sales"
                    barColor="#F9A8A8"
                    legendLabel="Dine-In"
                    dataMap={dineInDataMap}
                    filter={uiFilter}
                    onFilterChange={handleFilterChange}
                  />
                </div>
                <div className="fa3" >
                  <SalesBarChart
                    title="QR Sales"
                    barColor="#FCD34D"
                    legendLabel="QR Scan"
                    dataMap={qrDataMap}
                    filter={uiFilter}
                    onFilterChange={handleFilterChange}
                  />
                </div>
              </div>

              {/* Row 3 — Payment Summary + Orders Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-5">
                <div className="fa4">
                  <PaymentSummary
                    methods={
                      paymentMethods.length > 0
                        ? paymentMethods
                        : [
                            {
                              label: "No payments today",
                              amount: 0,
                              color: colors.textLabel,
                            },
                          ]
                    }
                  />
                </div>
                <div className="fa5">
                  <OrdersOverview
                    summary={ordersSummary}
                    chartDataMap={ordersChartMap}
                    filter={uiFilter}
                    onFilterChange={handleFilterChange}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
