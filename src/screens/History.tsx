"use client";

import React, { useEffect, useMemo, useState } from "react";
import API, { URL_PATH, FILE_BASE_URL } from "../common/API";
import { colors } from "../common/Colors";
import { ToastContainer, toast } from "react-toastify";
import { FiTrash2, FiRefreshCw, FiPrinter, FiX } from "react-icons/fi";
import ConfirmDialog from "../ui/components/ConfirmDialog";
import { HistorySkeleton } from "../ui/components/Skeleton";
import BillModal from "../ui/components/BillModal";
import type { BillData } from "../ui/components/BillModal";
import { Button } from "../ui/components/Button";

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
  status: "active" | "pending" | "completed" | "cancelled" | "rejected";
  items: OrderItem[];
  createdAt: string;
  customerName?: string;
  customerPhone?: string;
  paymentMode?: string;
  orderNumber?: string;
  source?: string;
    gstRate?:     number;  
  gstAmount?:   number;   
  totalAmount?: number; 
};

type StatusFilter = "all" | "active" | "pending" | "completed" | "rejected";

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

  const [billData, setBillData] = useState<BillData | null>(null);
  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const [restaurantName, setRestaurantName] = useState("");

  const [restaurantLogo, setRestaurantLogo] = useState("");
  const [restaurantAddress, setRestaurantAddress] = useState("");
  const [restaurantUpiId, setRestaurantUpiId] = useState("");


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
    const init = async () => {
      fetchTablesMap();
      fetchOrders();
      const res: any = await API("GET", URL_PATH.GetAdminProfile);
      const data = res?.admin || res?.data;
      setRestaurantName(data?.restroname || "Restaurant");
     setRestaurantLogo(data?.logo || "");
      setRestaurantAddress(data?.address || "");
      setRestaurantUpiId(data?.upiId || "");

    };
    init();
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
        .filter((o) => o.status === "completed")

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

  if (loading) return <HistorySkeleton />;

  /* ==================== UI ==================== */
  return (
    <>
      <ToastContainer position="top-center" autoClose={2500} theme="colored" />

      <div
        className="space-y-5 pb-8"
        style={{ backgroundColor: colors.background }}
      >
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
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

          <div className="flex gap-2 items-center flex-wrap">
            <input
              type="date"
              value={selectedDate || ""}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-10 px-3 rounded-xl border w-full sm:w-auto"
              style={{
                borderColor: colors.border,
                backgroundColor: colors.white,
              }}
            />

            <Button
              variant="secondary"
              onClick={() => setSelectedDate(null)}
              className="h-10 px-4 rounded-xl text-sm"
              style={{
                color: colors.textPrimary,
                backgroundColor: colors.white,
                border: `1px solid ${colors.border}`,
              }}
            >
              All Orders
            </Button>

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
        <div className="mt-5 flex gap-3 flex-wrap w-full">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Table"
            className="h-11 px-4 rounded-3xl border w-full sm:w-[350px]"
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
          className="mt-5 rounded-2xl border overflow-x-auto"
          style={{ borderColor: colors.border, backgroundColor: colors.white }}
        >
          {loading ? (
            <div className="p-4">Loading orders...</div>
          ) : rows.length === 0 ? (
            <div className="p-4">No orders found.</div>
          ) : (
            <table className="w-full min-w-[700px]">
              <thead style={{ backgroundColor: colors.cardSoft }}>
                <tr>
                  <th className="p-4 text-center">SR.NO.</th>
                  <th className="p-4 text-center">Order NO</th>
                  <th className="p-4 text-center">Source</th>
                  <th className="p-4 text-center">Date</th>
                  <th className="p-4 text-center">Table No</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Payment Mode</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((o, index) => (
                  <tr
                    key={o._id}
                    className="border-t"
                    style={{ borderColor: colors.border }}
                  >
                    {/* SR NO */}
                    <td
                      className="p-4 text-center text-xs"
                      style={{ color: colors.textMuted }}
                    >
                      {index + 1}
                    </td>

                    {/* ORDER NO */}
                    <td
                      className="p-4 text-center text-xs font-bold"
                      style={{ color: colors.textPrimary }}
                    >
                      {o.orderNumber || "—"}
                    </td>

                    {/* SOURCE */}
                    <td className="p-4 text-center">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-semibold capitalize"
                        style={{
                          backgroundColor:
                            o.source === "online" ? "#dbeafe" : "#f3f4f6",
                          color: o.source === "online" ? "#1e40af" : "#374151",
                        }}
                      >
                        {o.source || "POS"}
                      </span>
                    </td>

                    {/* DATE */}
                    <td
                      className="p-4 text-center text-xs"
                      style={{ color: colors.textMuted }}
                    >
                      {o.dateText}
                    </td>

                    {/* TABLE NO */}
                    <td
                      className="p-4 text-center text-xs font-semibold"
                      style={{ color: colors.textPrimary }}
                    >
                      Table {o.tableNumber}
                    </td>

                    {/* STATUS */}
                    <td className="p-4 text-center">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-semibold uppercase"
                        style={{
                          backgroundColor: colors.statusCompletBg,
                          color: colors.statusPaidText,
                        }}
                      >
                        {o.status}
                      </span>
                    </td>

                    {/* PAYMENT MODE */}
                    <td className="p-4 text-center">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-semibold uppercase"
                        style={{
                          backgroundColor:
                            o.paymentMode === "cash"
                              ? "#fef9c3"
                              : o.paymentMode === "upi"
                                ? "#dbeafe"
                                : "#f3e8ff",
                          color:
                            o.paymentMode === "cash"
                              ? "#854d0e"
                              : o.paymentMode === "upi"
                                ? "#1e40af"
                                : "#6b21a8",
                        }}
                      >
                        {o.paymentMode || "—"}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {/* View Bill */}
                        <div className="relative group">
                          <button
                            onClick={() => {
                              const bill: BillData = {
                                orderId: o._id,
                                restroname: restaurantName,
                                restroLogo: restaurantLogo,
                                restroAddress: restaurantAddress,
                                restroUpiId: restaurantUpiId,

                                tableNumber: o.tableNumber,
                                customerName: o.customerName || "",
                                customerPhone: o.customerPhone || "",
                                customerMail: (o as any).customerMail || "",
                                paymentMode: o.paymentMode || "—",
                                items: o.items,
                                createdAt: o.createdAt,
                                paidAt: o.createdAt,
                                gstRate: (o as any).gstRate, 
                                gstAmount: (o as any).gstAmount, 
                                totalAmount: (o as any).totalAmount,
                              };
                              setBillData(bill);
                              setIsBillModalOpen(true);
                            }}
                            className="h-8 w-8 flex items-center justify-center rounded-3xl"
                            style={{
                              backgroundColor: colors.success,
                              color: colors.white,
                            }}
                          >
                            <FiPrinter size={16} />
                          </button>
                          <span
                            className="absolute bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs px-2 py-1 rounded-3xl opacity-0 group-hover:opacity-100 transition"
                            style={{
                              backgroundColor: colors.textLabel,
                              color: "white",
                            }}
                          >
                            View Bill
                          </span>
                        </div>

                        {/* Delete */}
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
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div
              className="w-full max-w-md mx-4 rounded-2xl shadow-2xl overflow-hidden"
              style={{ backgroundColor: colors.white }}
            >
              {/* Header */}
              <div
                className="flex justify-between items-center px-6 py-4 border-b"
                style={{ borderColor: colors.border }}
              >
                <div>
                  <h2
                    className="text-lg font-extrabold"
                    style={{ color: colors.textPrimary }}
                  >
                    Order Items
                  </h2>
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: colors.textMuted }}
                  >
                    Table{" "}
                    {(selectedOrder as any).tableNumber ||
                      selectedOrder.tableId.slice(-6)}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-100"
                >
                  <FiX size={18} style={{ color: colors.textMuted }} />
                </button>
              </div>

              {/* Items List */}
              <div className="px-6 py-4 max-h-72 overflow-y-auto">
                {/* Column headers */}
                <div
                  className="flex justify-between text-xs font-bold uppercase mb-3 pb-2 border-b"
                  style={{
                    color: colors.textLabel,
                    borderColor: colors.border,
                  }}
                >
                  <span className="flex-1">Item</span>
                  <span className="w-12 text-center">Qty</span>
                  <span className="w-20 text-right">Amount</span>
                </div>

                {/* Items */}
                <div className="space-y-3">
                  {selectedOrder.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between"
                    >
                      <span
                        className="flex-1 text-sm font-semibold"
                        style={{ color: colors.textPrimary }}
                      >
                        {item.name}
                      </span>
                      <span
                        className="w-12 text-center text-sm"
                        style={{ color: colors.textMuted }}
                      >
                        ×{item.qty}
                      </span>
                      <span
                        className="w-20 text-right text-sm font-bold"
                        style={{ color: colors.textPrimary }}
                      >
                        ₹{(item.price || 0) * item.qty}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Footer */}
              <div
                className="px-6 py-3 border-t border-b flex justify-between items-center"
                style={{
                  borderColor: colors.border,
                  backgroundColor: colors.cardSoft,
                }}
              >
                <span
                  className="text-sm font-bold"
                  style={{ color: colors.textLabel }}
                >
                  Total
                </span>
                <span
                  className="text-lg font-extrabold"
                  style={{ color: colors.primary }}
                >
                  ₹
                  {selectedOrder.items.reduce(
                    (sum, i) => sum + (i.price || 0) * i.qty,
                    0,
                  )}
                </span>
              </div>

              {/* Close Button */}
              <div className="px-6 py-4">
                <Button
                  variant="primary"
                  onClick={() => setSelectedOrder(null)}
                  className="w-full h-11 rounded-xl text-sm"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {isBillModalOpen && billData && (
        <BillModal
          billData={billData}
          onClose={() => {
            setIsBillModalOpen(false);
            setBillData(null);
          }}
        />
      )}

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
