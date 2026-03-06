"use client";

import React, { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API, { URL_PATH } from "../common/API";
import { colors } from "../common/Colors";
import { ToastContainer, toast } from "react-toastify";

type ApiTable = {
  _id: string;
  tableNumber: string;
};

type OrderItem = {
  dishId: string;
  name?: string;
  price?: number;
  qty: number;
};

type Order = {
  _id: string;
  tableId: string;
  status: "active" | "pending" | "paid" | "cancelled" | "rejected";
  items: OrderItem[];
  createdAt: string;
};

type StatusFilter = "all" | "active" | "pending" | "paid" | "rejected";

export default function OrderManagement() {
  const nav = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [tablesMap, setTablesMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const lastPendingCountRef = React.useRef<number | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const activeCount = orders.filter((o) => o.status === "active").length;
  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const paidCount = orders.filter((o) => o.status === "paid").length;

  /* ==================== Fetch Tables Map ==================== */

  const fetchTablesMap = async () => {
    try {
      const res = await API<any>("GET", URL_PATH.GetTables);
      const list: ApiTable[] = res?.data ?? res ?? [];

      const map: Record<string, string> = {};
      list.forEach((t) => {
        map[t._id] = t.tableNumber;
      });

      setTablesMap(map);
    } catch {
      // silent
    }
  };

  /* ==================== Fetch Orders ==================== */

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await API<any>("GET", URL_PATH.GetOrders);
      const list: Order[] = res?.data ?? res ?? [];
      setOrders(list);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  /* ==================== Delete Order ==================== */

  const deleteOrder = async (orderId: string) => {
    if (!confirm("Delete this order?")) return;

    try {
      await API("DELETE", URL_PATH.DeleteOrder(orderId));
      await fetchOrders();
      alert("Order deleted ✅");
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to delete order");
    }
  };

  /* ==================== Approve Order ==================== */

  const approveOrder = async (orderId: string) => {
    try {
      await API("PATCH", URL_PATH.ApproveOrder(orderId));
      toast.success("Order approved ✅");

      fetchOrders();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to approve order");
    }
  };

  /* ==================== Reject Order ==================== */

  const rejectOrder = async (orderId: string) => {
    const reason = prompt("Reject reason?");

    try {
      await API("PATCH", URL_PATH.RejectOrder(orderId), { reason });

      toast.error("Order rejected ❌");

      fetchOrders();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to reject order");
    }
  };

  useEffect(() => {
    fetchTablesMap();
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let timer: any;

    const pollPending = async () => {
      try {
        // 1) fetch latest orders
        const res: any = await API<any>("GET", URL_PATH.GetOrders);
        const list: Order[] = res?.data ?? res ?? [];

        // 2) count pending only
        const pendingCount = list.filter((o) => o.status === "pending").length;

        // 3) first time: set baseline (no toast)
        if (lastPendingCountRef.current === null) {
          lastPendingCountRef.current = pendingCount;
        } else {
          // 4) show toast only if increased
          if (pendingCount > lastPendingCountRef.current) {
            toast.info("📥 New QR order received!", {
              position: "top-center",
              autoClose: 2500,
            });
          }
          lastPendingCountRef.current = pendingCount;
        }

        // 5) update UI list so new order appears
        setOrders(list);
      } catch (e) {
        console.log("Polling failed:", e);
      } finally {
        timer = setTimeout(pollPending, 3000); // every 3 sec
      }
    };

    pollPending();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  /* ==================== Rows (Search + Filter) ==================== */

  // const rows = useMemo(() => {
  //   const q = search.trim().toLowerCase();

  //   return orders
  //     .filter((o) => {
  //       if (statusFilter === "all") return true;
  //       return o.status === statusFilter;
  //     })
  //     .map((o) => {
  //       const tableNumber = tablesMap[o.tableId] || String(o.tableId).slice(-6);
  //       const dateTimeText = new Date(o.createdAt).toLocaleString();
  //       return { ...o, tableNumber, dateTimeText };
  //     })
  //     .filter((o) => {
  //       if (!q) return true;
  //       return (
  //         o._id.toLowerCase().includes(q) ||
  //         String(o.tableNumber).toLowerCase().includes(q)
  //       );
  //     });
  // }, [orders, tablesMap, search, statusFilter]);

  const rows = useMemo(() => {
  const q = search.trim().toLowerCase();

  const statusPriority: Record<string, number> = {
    pending: 1,
    active: 2,
    paid: 3,
    rejected: 4,
    cancelled: 5,
  };

  return orders
    .filter((o) => {
      if (statusFilter === "all") return true;
      return o.status === statusFilter;
    })

    // ⭐ SORT BY STATUS PRIORITY
   .sort((a, b) => {
  const statusDiff = statusPriority[a.status] - statusPriority[b.status];

  if (statusDiff !== 0) return statusDiff;

  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
})
    .map((o) => {
      const tableNumber = tablesMap[o.tableId] || String(o.tableId).slice(-6);
      const dateTimeText = new Date(o.createdAt).toLocaleString();
      return { ...o, tableNumber, dateTimeText };
    })

    .filter((o) => {
      if (!q) return true;
      return (
        o._id.toLowerCase().includes(q) ||
        String(o.tableNumber).toLowerCase().includes(q)
      );
    });
}, [orders, tablesMap, search, statusFilter]);

  return (
    <>
      <ToastContainer />
      <div
        className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6"
        style={{ backgroundColor: colors.background }}
      >
        {" "}
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-xl font-extrabold"
              style={{ color: colors.textPrimary }}
            >
              Order Management
            </h2>
            <p
              className="text-sm font-semibold mt-1"
              style={{ color: colors.textMuted }}
            >
              Manage active / pending / paid orders.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            className="h-10 px-4 rounded-xl text-sm font-extrabold border"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.white,
              color: colors.textPrimary,
            }}
          >
            Refresh
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="p-5 rounded-xl bg-white border shadow-sm hover:shadow-md transition">
  <p className="text-xs uppercase tracking-wide"
  style={{ color: colors.textLabel }}>
    Active Orders
  </p>
  <p className="text-3xl font-bold mt-1"
     style={{ color: colors.statActive }}
     >
    {activeCount}
  </p>
</div>

         <div className="p-5 rounded-xl bg-white border shadow-sm hover:shadow-md transition">
  <p className="text-xs uppercase tracking-wide"
  style={{ color: colors.textLabel }}>
    Pending Orders
  </p>
  <p className="text-3xl font-bold mt-1"
  style={{ color: colors.statPending }} >
    {pendingCount}
  </p>
</div>

         
         <div className="p-5 rounded-xl bg-white border shadow-sm hover:shadow-md transition">
  <p className="text-xs uppercase tracking-wide"
  style={{ color: colors.textLabel }}>
              Completed Orders
            </p>
            <p className="text-3xl font-bold"
            style={{ color: colors.statCompleted }}
            >{paidCount}</p>
          </div>
        </div>
        {/* Filters row (same line as Menu page style) */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search table no / order id..."
            className="h-11 px-4 rounded-xl border text-sm font-semibold w-full sm:w-[420px] outline-none"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.white,
              color: colors.textPrimary,
            }}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="h-11 px-4 rounded-xl border text-sm font-extrabold"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.white,
              color: colors.textPrimary,
            }}
          >
            +<option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="rejected">Rejected</option>
          </select>

          <button
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
            }}
            className="h-11 px-5 rounded-xl text-sm font-extrabold"
            style={{
              backgroundColor: colors.danger ?? "#EF4444",
              color: colors.white,
            }}
          >
            Clear All
          </button>
        </div>
        {/* Table */}
        <div
          className="mt-5 rounded-2xl border overflow-hidden"
          style={{ borderColor: colors.border, backgroundColor: colors.white }}
        >
          {loading ? (
            <div
              className="p-4 text-sm font-semibold"
              style={{ color: colors.textMuted }}
            >
              Loading orders...
            </div>
          ) : rows.length === 0 ? (
            <div
              className="p-4 text-sm font-semibold"
              style={{ color: colors.textMuted }}
            >
              No orders found.
            </div>
          ) : (
            <div
              className="overflow-x-auto rounded-xl"
              style={{ backgroundColor: colors.card }}
            >
              <table className="w-full text-left">
                <thead style={{ backgroundColor: colors.cardSoft }}>
                  <tr className="text-sm">
                    <th className="p-4">SR.NO.</th>
                    <th className="p-4">Table No</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-center">Date & Time</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((o, index) => (
                    <tr
                      key={o._id}
                      className="border rounded-3xl transition-all"
                     style={{ backgroundColor: colors.rowHover }}
                    >
                      {/* SR NO */}
                      <td
                        className="p-4 font-medium"
                        style={{ color: colors.textMuted }}
                      >
                        {index + 1}
                      </td>

                      {/* TABLE */}
                      <td className="p-4 font-medium">Table {o.tableNumber}</td>

                      {/* STATUS */}
                      <td className="p-4">
                        <span
  className="px-3 py-1 rounded-full text-xs font-bold"
  style={{
    backgroundColor:
  o.status === "active"
    ? colors.statusActiveBg
    : o.status === "pending"
    ? colors.statusPendingBg
    : o.status === "paid"
    ? colors.statusPaidBg
    : colors.statusRejectedBg,

color:
  o.status === "active"
    ? colors.statusActiveText
    : o.status === "pending"
    ? colors.statusPendingText
    : o.status === "paid"
    ? colors.statusPaidText
    : colors.statusRejectedText,
  }}
>
  {o.status.toUpperCase()}
</span>
                      </td>

                      {/* DATE */}
                      <td
                        className="p-4 text-sm text-center"
                        style={{ color: colors.textMuted }}
                      >
                        {o.dateTimeText}
                      </td>

                      <td className="p-4">
                        <div className="flex gap-2 justify-center flex-wrap ">
                          {/* View button */}
                          <button
                            onClick={() => setSelectedOrder(o)}
                            className="h-8 px-3 rounded-lg text-xs font-semibold border"
                            style={{
                              borderColor: colors.border,
                              backgroundColor: colors.white,
                              color: colors.textPrimary,
                            }}
                          >
                            View
                          </button>

                          {/* Pending actions */}
                          {o.status === "pending" && (
                            <>
                              <button
                                onClick={() => approveOrder(o._id)}
                            className="h-8 px-3 rounded-lg text-xs font-semibold border"
                                style={{
                                  backgroundColor:colors.success,
                                  color: "#fff",
                                }}
                              >
                                Accept
                              </button>

                              <button
                                onClick={() => rejectOrder(o._id)}
                            className="h-8 px-3 rounded-lg text-xs font-semibold border"
                                style={{
                                  backgroundColor: colors.danger ?? "#EF4444",
                                  color: "#fff",
                                }}
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {/* Active order actions */}
                          {o.status === "active" && (
                            <>
                              <button
                                onClick={() =>
                                  nav(
                                    `/admin/dashboard?tableId=${o.tableId}&mode=edit`,
                                  )
                                }
                            className="h-8 px-3 rounded-lg text-xs font-semibold border"
                                style={{
                                  borderColor: colors.border,
                                  backgroundColor: colors.white,
                                  color: colors.textPrimary,
                                }}
                              >
                                Edit
                              </button>

                              <button
                                onClick={() =>
                                  nav(
                                    `/admin/dashboard?tableId=${o.tableId}&mode=checkout`,
                                  )
                                }
                            className="h-8 px-3 rounded-lg text-xs font-semibold border"
                                style={{
                                  backgroundColor: colors.primary,
                                  color: colors.white,
                                }}
                              >
                                Checkout
                              </button>
                            </>
                          )}

                          {/* Paid / Rejected: only Delete + View (and pending also has delete below) */}
                          <button
                            onClick={() => deleteOrder(o._id)}
                            className="h-8 px-3 rounded-lg text-xs font-semibold border"
                            style={{
                              backgroundColor: colors.danger ?? "#EF4444",
                              color: colors.white,
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {selectedOrder && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div
              className="w-[400px] rounded-2xl p-5"
              style={{ backgroundColor: colors.white }}
            >
              <h2 className="text-lg font-extrabold mb-3">Order Items</h2>

              <div className="space-y-2">
                {selectedOrder.items.map((i, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>{i.name}</span>
                    <span>
                      {i.qty} × ₹{i.price}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="mt-4 w-full h-10 rounded-xl font-bold"
                style={{
                  backgroundColor: colors.primary,
                  color: colors.white,
                }}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
