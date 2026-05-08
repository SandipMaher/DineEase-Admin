import { useState, useEffect, useCallback } from "react";
import API, { API_FILE, URL_PATH } from "../common/API";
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
import { Button } from "../ui/components/Button";
import { toast } from "react-toastify";

// const downloadExcel = async () => {
//   try {
//     const res = await API_FILE(URL_PATH.ExportReport, {
//       responseType: "blob",
//     });

//     const blob = new Blob([res.data], {
//       type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
//     });

//     const url = window.URL.createObjectURL(blob);

//     const link = document.createElement("a");
//     link.href = url;

//     // Extract filename from backend header
//     const contentDisposition = res.headers["content-disposition"];
//     let fileName = "report.xlsx";
//     if (contentDisposition) {
//       const match = contentDisposition.match(/filename="(.+)"/);
//       if (match?.[1]) {
//         fileName = match[1];
//       }
//     }

//     link.download = fileName;

//     document.body.appendChild(link);
//     link.click();
//     link.remove();
//   } catch (error) {
//     console.error("Download failed", error);
//   }
// };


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
  status: "pending" | "active" | "completed" | "rejected" | "cancelled";
  source: "POS" | "online";
  paymentMode?: "cash" | "upi" | "card" | "other";
  rejectReason?: string;
  createdAt: string;
  updatedAt: string;
  gstRate?: number;
  gstAmount?: number;
  totalAmount?: number;
}

// ── Date range helpers ────────────────────────────────────────────────────────
const startOf = {
  today: () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  },
  week: () => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    d.setHours(0, 0, 0, 0);
    return d;
  },
  month: () => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  },
  year: () => {
    const d = new Date();
    d.setMonth(0, 1);
    d.setHours(0, 0, 0, 0);
    return d;
  },
};

type Period = keyof typeof startOf;

const filterByPeriod = (orders: Order[], period: Period): Order[] => {
  const from = startOf[period]();
  return orders.filter((o) => new Date(o.createdAt) >= from);
};

// ── Revenue calculator ────────────────────────────────────────────────────────
const getOrderRevenue = (order: Order): number => {
  if (order.totalAmount) return order.totalAmount;
  const subtotal = order.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  return subtotal + Math.round(subtotal * 0.05);
};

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
  if (period === "month") {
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
  if (period === "month") {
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
    .filter((o) => o.status === "completed")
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
  const [selectedPeriod, setSelectedPeriod] = useState<Period>("today");
  const [filter, setFilter] = useState("Today");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showDateModal, setShowDateModal] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const downloadExcel = async (startDate?: string, endDate?: string) => {
  try {
    setDownloading(true);
    let url = URL_PATH.ExportReport;

    // ✅ Add query params BEFORE API call
    if (startDate || endDate) {
      url += `?startDate=${startDate || ""}&endDate=${endDate || ""}`;
    }

    const res = await API_FILE(url, {
      responseType: "blob",
    });

    const blob = new Blob([res.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const downloadUrl = window.URL.createObjectURL(blob); // ✅ renamed

    const link = document.createElement("a");
    link.href = downloadUrl;

    const contentDisposition = res.headers["content-disposition"];
    let fileName = "report.xlsx";

    if (contentDisposition) {
      const match = contentDisposition.match(/filename="(.+)"/);
      if (match?.[1]) fileName = match[1];
    }

    link.download = fileName;

    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (error) {
    console.error("Download failed", error);
  } finally {
    setDownloading(false);
  }
};

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await API<{ success: boolean; data: Order[] }>(
        "GET",
        URL_PATH.GetOrders,
      );
      setAllOrders(res.data ?? []);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // ── All periods ───────────────────────────────────────────────────────────
  const periods: Period[] = ["today", "week", "month", "year"];

  // ── Today's orders (for payment summary + orders overview) ───────────────
  const todayOrders = filterByPeriod(allOrders, "today");

  // ── KPI card data maps (INSIDE component so allOrders is available) ───────
  const earningsRevenueMap: Record<string, number> = {};
  const earningsCountMap: Record<string, number> = {};
  const dineInRevenueMap: Record<string, number> = {};
  const dineInCountMap: Record<string, number> = {};

  periods.forEach((p) => {
    const po = filterByPeriod(allOrders, p);
    const paid = po.filter((o) => o.status === "completed");

    earningsRevenueMap[p] = paid.reduce((s, o) => s + getOrderRevenue(o), 0);
    earningsCountMap[p] = po.length;

    const dineInPaid = paid.filter((o) => o.source === "POS");
    dineInRevenueMap[p] = dineInPaid.reduce(
      (s, o) => s + getOrderRevenue(o),
      0,
    );
    dineInCountMap[p] = po.filter((o) => o.source === "POS").length;
  });

  // ── Chart data maps for all periods ──────────────────────────────────────
  const dineInDataMap: Record<string, SalesDataPoint[]> = {};
  const qrDataMap: Record<string, SalesDataPoint[]> = {};
  const ordersChartMap: Record<string, OrdersDataPoint[]> = {};

  periods.forEach((p) => {
    const periodOrders = filterByPeriod(allOrders, p);
    dineInDataMap[p] = buildSalesData(
      periodOrders.filter(
        (o) => o.source === "POS" && o.status === "completed",
      ),
      p,
    );
    qrDataMap[p] = buildSalesData(
      periodOrders.filter(
        (o) => o.source === "online" && o.status === "completed",
      ),
      p,
    );
    ordersChartMap[p] = buildOrdersData(periodOrders, p);
  });

  // ── Payment summary map (all periods) ────────────────────────────────────
  const paymentMethodsMap: Record<string, PaymentMethod[]> = {};
  periods.forEach((p) => {
    const po = filterByPeriod(allOrders, p);
    const methods = buildPaymentMethods(po);
    paymentMethodsMap[p] =
      methods.length > 0
        ? methods
        : [{ label: "No payments", amount: 0, color: colors.textLabel }];
  });

  // ── Orders summary map (all periods) ─────────────────────────────────────
  const ordersSummaryMap: Record<string, OrdersSummary> = {};
  periods.forEach((p) => {
    const po = filterByPeriod(allOrders, p);
    ordersSummaryMap[p] = {
      completed: po.filter((o) => o.status === "completed").length,
      cancelled: po.filter((o) => o.status === "cancelled").length,
      rejected: po.filter((o) => o.status === "rejected").length,
      due: po.filter((o) => o.status === "active" || o.status === "pending")
        .length,
    };
  });

  //==========================UI====================================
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
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              onClick={() => setShowDateModal(true)}
               style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: colors.primaryDark,
                color: colors.white,
                fontSize: 14,
                fontWeight: 600,
              }}
              className="text-white px-4 py-2 rounded rounded-xl"
            >
              Export Excel
            </button>
            <Button
              variant="secondary"
  onClick={() => {
    setFilter("Today");
    fetchOrders();
  }}              disabled={loading}
              className="text-xs px-6 py-2 rounded rounded-xl"
            >
              {loading ? "⟳ Loading..." : "⟳ Refresh"}
            </Button>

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
                background: colors.statusCompletBg,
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
        <div style={{ padding: "20px 16px", maxWidth: 1400, margin: "0 auto", overflow: "visible" }}>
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
              <Button
                variant="danger"
                onClick={fetchOrders}
                className="text-xs px-3 py-1.5 rounded-lg"
              >
                Retry
              </Button>
            </div>
          )}

          {/* ── Skeleton while loading ── */}
          {loading ? (
            <div className="flex flex-col gap-6">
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
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-5">
                <Skeleton h={280} />
                <Skeleton h={280} />
              </div>
            </div>
          ) : (
            <>
              {/* Row 1 — KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                <div className="fa0" style={{ overflow: "visible", position: "relative", zIndex: 10 }}>
                  <KpiCard
                    icon="📈"
                    iconBg={`${colors.primary}18`}
                    accentColor={colors.primary}
                    title="Overall Earnings"
                    revenueMap={earningsRevenueMap}
                    orderCountMap={earningsCountMap}
                    orderLabel="Total Orders"
                    todayDelta={earningsRevenueMap["today"] ?? 0}
                    filter={filter}
                    onFilterChange={setFilter}
                  />
                </div>
                <div className="fa1" style={{ overflow: "visible" , position: "relative", zIndex: 10}}>
                  <KpiCard
                    icon="🍽️"
                    iconBg={`${colors.danger}15`}
                    accentColor={colors.danger}
                    title="Dine-In Orders"
                    revenueMap={dineInRevenueMap}
                    orderCountMap={dineInCountMap}
                    orderLabel="Dine-In Orders"
                    todayDelta={dineInRevenueMap["today"] ?? 0}
                    filter={filter}
                    onFilterChange={setFilter}
                  />
                </div>
              </div>

              {/* Row 2 — Sales Bar Charts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                <div className="fa2">
                  <SalesBarChart
                    title="Dine-In Sales"
                    barColor="#F9A8A8"
                    legendLabel="Dine-In"
                    dataMap={dineInDataMap}
                    filter={filter}
                    onFilterChange={setFilter}
                  />
                </div>
                <div className="fa3">
                  <SalesBarChart
                    title="Online Sales"
                    barColor="#FCD34D"
                    legendLabel="QR Scan"
                    dataMap={qrDataMap}
                    filter={filter}
                    onFilterChange={setFilter}
                  />
                </div>
              </div>

              {/* Row 3 — Payment Summary + Orders Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-5">
                <div className="fa4">
                  <PaymentSummary
                    methodsMap={paymentMethodsMap}
                    filter={filter}
                    onFilterChange={setFilter}
                  />
                </div>
                <div className="fa5">
                  <OrdersOverview
                    summaryMap={ordersSummaryMap}
                    chartDataMap={ordersChartMap}
                    filter={filter}
                    onFilterChange={setFilter}
                  />
                </div>
              </div>
            </>
          )}
        </div>
        {showDateModal && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              background: "rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1000,
            }}
          >
            <div
              style={{
                background: "#fff",
                padding: 20,
                borderRadius: 10,
                width: 300,
              }}
            >
              <h3 style={{ marginBottom: 10 }}>Export Report</h3>

              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={{ width: "100%", marginBottom: 10 }}
              />

              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                style={{ width: "100%", marginBottom: 15 }}
              />

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <button
                  onClick={() => setShowDateModal(false)}
                   style={{
                    padding: "6px 12px",
                    background: colors.textSecondary,
                    color: colors.white,
                    borderRadius: 10,
                  }}
                >
                  Cancel
                </button>

                <button
                  disabled={downloading}
                  onClick={async () => {
                    if (!startDate || !endDate) {
                      toast("Please select both dates");
                      return;
                    }

                    if (new Date(startDate) > new Date(endDate)) {
                      toast("Start date cannot be after end date");
                      return;
                    }

                    await downloadExcel(startDate, endDate);
                    setShowDateModal(false);
                  }}
                  style={{
                    padding: "6px 12px",
                    background: colors.primaryDark,
                    color: colors.white,
                    borderRadius: 10,
                  }}
                >
                  {downloading ? "Generating..." : "Generate"}
                </button>
              </div>
            </div>
          </div>
        )}{" "}
      </div>
    </>
  );
}
