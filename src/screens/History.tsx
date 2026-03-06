"use client";

import React, { useEffect, useMemo, useState } from "react";
import API, { URL_PATH } from "../common/API";
import { colors } from "../common/Colors";
import { ToastContainer, toast } from "react-toastify";
import { FiEye, FiTrash2, FiRefreshCw } from "react-icons/fi";
import ConfirmDialog from "../ui/components/ConfirmDialog";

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

export default function History() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [tablesMap, setTablesMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [deleteOrderId, setDeleteOrderId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  /* ==================== Fetch Tables ==================== */

  const fetchTablesMap = async () => {
    try {
      const res = await API<any>("GET", URL_PATH.GetTables);
      const list: ApiTable[] = res?.data ?? res ?? [];

      const map: Record<string, string> = {};
      list.forEach((t) => {
        map[t._id] = t.tableNumber;
      });

      setTablesMap(map);
    } catch {}
  };

  /* ==================== Fetch Orders ==================== */

  const fetchOrders = async () => {
    setLoading(true);

    try {
      const res = await API<any>("GET", URL_PATH.GetOrders);
      const list: Order[] = res?.data ?? res ?? [];

      setOrders(list);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTablesMap();
    fetchOrders();
  }, []);

  /* ==================== Delete Order ==================== */

  const deleteOrder = async () => {
    if (!deleteOrderId) return;

    try {
      await API("DELETE", URL_PATH.DeleteOrder(deleteOrderId));

      toast.success("Order deleted successfully.");

      fetchOrders();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete order");
    } finally {
      setConfirmOpen(false);
      setDeleteOrderId(null);
    }
  };

  /* ==================== Rows ==================== */

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();

    return (
      orders
        // ⭐ SHOW ONLY PAID ORDERS
        .filter((o) => o.status === "paid")

        // ⭐ DATE FILTER
        .filter((o) => {
          if (!selectedDate) return true;

          const orderDate = new Date(o.createdAt).toISOString().split("T")[0];

          return orderDate === selectedDate;
        })

        // ⭐ FORMAT
        .map((o) => {
          const tableNumber =
            tablesMap[o.tableId] || String(o.tableId).slice(-6);

          const dateText = new Date(o.createdAt).toLocaleDateString("en-GB");

          const dateTimeText = new Date(o.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });

          return { ...o, tableNumber, dateText, dateTimeText };
        })

        // ⭐ SEARCH FILTER
        .filter((o) => {
          if (!q) return true;

          return (
            o._id.toLowerCase().includes(q) ||
            String(o.tableNumber).toLowerCase().includes(q)
          );
        })

        // ⭐ SORT NEWEST FIRST
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
    );
  }, [orders, tablesMap, search, selectedDate]);

  return (
    <>
      <ToastContainer position="top-center" autoClose={2500} theme="colored" />

      <div
        className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6"
        style={{ backgroundColor: colors.background }}
      >
        {/* HEADER */}
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div>
            <h2
              className="text-xl font-extrabold"
              style={{ color: colors.textPrimary }}
            >
              Order History
            </h2>

            <p
              className="text-sm font-semibold mt-1"
              style={{ color: colors.textMuted }}
            >
              View past restaurant orders.
            </p>
          </div>

          <div className="flex gap-3 items-center">
            <input
              type="date"
              value={selectedDate || ""}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-10 px-3 rounded-xl border"
              style={{
                borderColor: colors.border,
                backgroundColor: colors.white,
              }}
            />

            <button
              onClick={() => setSelectedDate(null)}
              className="h-10 px-4 rounded-xl border"
              style={{
                borderColor: colors.border,
                backgroundColor: colors.white,
              }}
            >
              All Orders
            </button>

            <div className="relative group">
  <button
    onClick={fetchOrders}
    className="h-10 w-10 flex items-center justify-center rounded-xl border hover:rotate-180 transition"
    style={{
      borderColor: colors.border,
      backgroundColor: colors.white,
      color: colors.textPrimary,
    }}
  >
    <FiRefreshCw size={18} />
  </button>

  <span
    className="absolute bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap
    text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition"
    style={{
      backgroundColor: colors.textLabel,
      color: colors.white,
    }}
  >
    Refresh
  </span>
</div>
          </div>
        </div>

        {/* FILTERS */}
        <div className="mt-5 flex gap-3 flex-wrap">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Table"
            className="h-11 px-4 rounded-3xl border w-[350px]"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.white,
            }}
          />

          {/* <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="h-8 px-4 rounded-3xl border"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.white,
            }}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="rejected">Rejected</option>
          </select> */}
        </div>

        {/* TABLE */}
        <div
          className="mt-5 rounded-2xl border overflow-hidden"
          style={{ borderColor: colors.border, backgroundColor: colors.white }}
        >
          {loading ? (
            <div className="p-4">Loading orders...</div>
          ) : rows.length === 0 ? (
            <div className="p-4">No orders found.</div>
          ) : (
            <table className="w-full">
              <thead style={{ backgroundColor: colors.cardSoft }}>
                <tr>
                  <th className="p-4 text-center">SR.NO.</th>
                  <th className="p-4 text-center">Date</th>
                  <th className="p-4 text-center">Table No</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Time</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((o, index) => (
                  <tr key={o._id}>
                    <td className="p-4 text-center">{index + 1}</td>

                    <td
                      className="p-4 text-center text-sm"
                      style={{ color: colors.textMuted }}
                    >
                      {o.dateText}
                    </td>

                    <td className="p-4 text-center">Table {o.tableNumber}</td>

                    <td className="p-4 text-center">{o.status}</td>

                    <td className="p-4 text-center">{o.dateTimeText}</td>

                    <td className="p-4 text-center">
  <div className="flex items-center justify-center gap-2">

    {/* View button */}
    <div className="relative group">
      <button
        onClick={() => setSelectedOrder(o)}
        className="h-8 w-8 flex items-center justify-center rounded-3xl border hover:opacity-80"
        style={{
          borderColor: colors.border,
          backgroundColor: colors.white,
          color: colors.textPrimary,
        }}
      >
        <FiEye size={16} />
      </button>

      <span
        className="absolute bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap
        text-xs px-2 py-1 rounded-3xl opacity-0 group-hover:opacity-100 transition"
        style={{
          backgroundColor: colors.textLabel,
          color: "white",
        }}
      >
        View
      </span>
    </div>

    {/* Delete button */}
    <div className="relative group">
      <button
        onClick={() => {
          setDeleteOrderId(o._id);
          setConfirmOpen(true);
        }}
        className="h-8 w-8 flex items-center justify-center rounded-3xl"
        style={{
          backgroundColor: colors.danger,
          color: colors.white,
        }}
      >
        <FiTrash2 size={16} />
      </button>

      <span
        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-xs px-2 py-1 rounded-3xl opacity-0 group-hover:opacity-100 transition"
        style={{
          backgroundColor: colors.textLabel,
          color: colors.white,
        }}
      >
        Delete
      </span>
    </div>

  </div>
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* VIEW MODAL */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
            <div className="w-[400px] bg-white p-5 rounded-xl">
              <h2 className="font-bold text-lg mb-3">Order Items</h2>

              {selectedOrder.items.map((i, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span>{i.name}</span>
                  <span>
                    {i.qty} × ₹{i.price}
                  </span>
                </div>
              ))}

              <button
                onClick={() => setSelectedOrder(null)}
                className="mt-4 w-full h-10 rounded-xl"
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

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Order"
        message="Are you sure you want to delete order?"
        confirmText="YES"
        cancelText="NO"
        type="danger"
        onConfirm={deleteOrder}
        onCancel={() => {
          setConfirmOpen(false);
          setDeleteOrderId(null);
        }}
      />
    </>
  );
}
