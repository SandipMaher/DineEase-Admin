"use client";

import React, { useEffect, useMemo, useState } from "react";
import API, { URL_PATH } from "../common/API";
import { colors } from "../common/Colors";
import { ToastContainer, toast } from "react-toastify";
import {  FiTrash2, FiRefreshCw, FiPrinter, FiX   } from "react-icons/fi";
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
    customerName?: string;
  customerPhone?: string;
  paymentMode?: string;
    orderNumber?: string;
  source?: string;
};

type StatusFilter = "all" | "active" | "pending" | "paid" | "rejected";

type BillData = {
  restroname: string;
  orderId: string;
  tableNumber: string;
  customerName: string;
  customerPhone: string;
  paymentMode: string;
  items: OrderItem[];
  createdAt: string;
  paidAt: string;
};

function BillModal({
  billData,
  onClose,
}: {
  billData: BillData;
  onClose: () => void;
}) {
  const subtotal = billData.items.reduce(
    (sum, item) => sum + (item.price || 0) * item.qty,
    0,
  );
  const tax = Math.round(subtotal * 0.05); // 5% GST
  const total = subtotal + tax;

  const handlePrint = () => {
    const printContent = document.getElementById("bill-print-area");
    if (!printContent) return;

    const printWindow = window.open("", "_blank", "width=400,height=700");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Bill - Order #${billData.orderId.slice(-6).toUpperCase()}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: 'Courier New', Courier, monospace;
              font-size: 13px;
              color: #111;
              padding: 20px;
              max-width: 320px;
              margin: 0 auto;
            }
            .center { text-align: center; }
            .bold { font-weight: bold; }
            .divider { border-top: 1px dashed #888; margin: 8px 0; }
            .double-divider { border-top: 2px solid #111; margin: 8px 0; }
            .row { display: flex; justify-content: space-between; margin: 3px 0; }
            .item-name { flex: 1; }
            .item-qty { width: 30px; text-align: center; }
            .item-price { width: 70px; text-align: right; }
            .total-row { font-weight: bold; font-size: 14px; }
            h1 { font-size: 20px; letter-spacing: 2px; }
            h2 { font-size: 13px; font-weight: normal; }
            .tag { font-size: 10px; color: #555; }
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() { window.close(); };
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div
        className="w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
        style={{ backgroundColor: colors.white }}
      >
        {/* Modal Header */}
        <div
          className="flex justify-between items-center px-6 py-4 border-b"
          style={{ borderColor: colors.border }}
        >
          <h2
            className="text-lg font-extrabold"
            style={{ color: colors.textPrimary }}
          >
            Payment Receipt
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Scrollable Bill Area */}
        <div className="overflow-y-auto max-h-[70vh] px-6 py-4">
          {/* Hidden print-ready area */}
          <div
            id="bill-print-area"
            style={{ fontFamily: "'Courier New', monospace" }}
          >
            {/* Restaurant Header */}
            <div
              className="center"
              style={{ textAlign: "center", marginBottom: 8 }}
            >
              <div
                className="bold"
                style={{ fontSize: 20, letterSpacing: 2, fontWeight: 900 }}
              >
                🍽️ {billData.restroname.toUpperCase()}
              </div>
              <div style={{ fontSize: 11, color: "#555", marginTop: 2 }}>
                Tax Invoice / Bill of Supply
              </div>
            </div>

            <div style={{ borderTop: "1px dashed #888", margin: "8px 0" }} />

            {/* Bill Meta */}
            <div style={{ fontSize: 12, marginBottom: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Bill No:</span>
                <span style={{ fontWeight: "bold" }}>
                  #{billData.orderId.slice(-6).toUpperCase()}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Table:</span>
                <span style={{ fontWeight: "bold" }}>
                  Table {billData.tableNumber}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Date:</span>
                <span>{formatTime(billData.paidAt)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Customer:</span>
                <span>{billData.customerName || "—"}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Phone:</span>
                <span>{billData.customerPhone || "—"}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Payment:</span>
                <span
                  style={{ fontWeight: "bold", textTransform: "uppercase" }}
                >
                  {billData.paymentMode}
                </span>
              </div>
            </div>

            <div style={{ borderTop: "2px solid #111", margin: "8px 0" }} />

            {/* Items Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 11,
                fontWeight: "bold",
                marginBottom: 4,
                color: "#555",
              }}
            >
              <span style={{ flex: 1 }}>ITEM</span>
              <span style={{ width: 30, textAlign: "center" }}>QTY</span>
              <span style={{ width: 70, textAlign: "right" }}>AMOUNT</span>
            </div>

            <div style={{ borderTop: "1px dashed #888", margin: "4px 0" }} />

            {/* Items */}
            {billData.items.map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 12,
                  padding: "3px 0",
                  borderBottom: "1px dotted #eee",
                }}
              >
                <span style={{ flex: 1, paddingRight: 4 }}>{item.name}</span>
                <span style={{ width: 30, textAlign: "center", color: "#555" }}>
                  ×{item.qty}
                </span>
                <span style={{ width: 70, textAlign: "right" }}>
                  ₹{((item.price || 0) * item.qty).toFixed(2)}
                </span>
              </div>
            ))}

            <div style={{ borderTop: "1px dashed #888", margin: "8px 0" }} />

            {/* Totals */}
            <div style={{ fontSize: 12 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 3,
                }}
              >
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 3,
                  color: "#555",
                }}
              >
                <span>GST (5%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
            </div>

            <div style={{ borderTop: "2px solid #111", margin: "8px 0" }} />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontWeight: "bold",
                fontSize: 15,
              }}
            >
              <span>TOTAL</span>
              <span>₹{total.toFixed(2)}</span>
            </div>

            {/* Footer */}
            <div
              style={{
                textAlign: "center",
                fontSize: 11,
                color: "#777",
                marginTop: 8,
              }}
            >
              <div>Thank you for dining with us!</div>
              <div>Please visit again </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div
          className="flex gap-3 px-6 py-4 border-t"
          style={{ borderColor: colors.border }}
        >
          <button
            onClick={onClose}
            className="flex-1 h-11 rounded-xl font-bold border text-sm"
            style={{
              borderColor: colors.border,
              color: colors.textPrimary,
            }}
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 h-11 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2"
            style={{ backgroundColor: colors.primary }}
          >
            <FiPrinter size={16} />
            Print Bill
          </button>
        </div>
      </div>
    </div>
  );
}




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



      /* ==================== UI ==================== */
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
<tr key={o._id} className="border-t" style={{ borderColor: colors.border }}>

  {/* SR NO */}
  <td className="p-4 text-center text-xs" style={{ color: colors.textMuted }}>
    {index + 1}
  </td>

  {/* ORDER NO */}
  <td className="p-4 text-center text-xs font-bold" style={{ color: colors.textPrimary }}>
    {o.orderNumber || "—"}
  </td>

  {/* SOURCE */}
  <td className="p-4 text-center">
    <span
      className="px-3 py-1 rounded-full text-xs font-semibold capitalize"
      style={{
        backgroundColor: o.source === "qr" ? "#dbeafe" : "#f3f4f6",
        color: o.source === "qr" ? "#1e40af" : "#374151",
      }}
    >
      {o.source || "counter"}
    </span>
  </td>

  {/* DATE */}
  <td className="p-4 text-center text-xs" style={{ color: colors.textMuted }}>
    {o.dateText}
  </td>

  {/* TABLE NO */}
  <td className="p-4 text-center text-xs font-semibold" style={{ color: colors.textPrimary }}>
    Table {o.tableNumber}
  </td>

  {/* STATUS */}
  <td className="p-4 text-center">
    <span
      className="px-3 py-1 rounded-full text-xs font-semibold uppercase"
      style={{
        backgroundColor: colors.statusPaidBg,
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
          o.paymentMode === "cash" ? "#fef9c3"
          : o.paymentMode === "upi" ? "#dbeafe"
          : "#f3e8ff",
        color:
          o.paymentMode === "cash" ? "#854d0e"
          : o.paymentMode === "upi" ? "#1e40af"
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
              tableNumber: o.tableNumber,
              customerName: o.customerName || "",
              customerPhone: o.customerPhone || "",
              paymentMode: o.paymentMode || "—",
              items: o.items,
              createdAt: o.createdAt,
              paidAt: o.createdAt,
            };
            setBillData(bill);
            setIsBillModalOpen(true);
          }}
          className="h-8 w-8 flex items-center justify-center rounded-3xl"
          style={{ backgroundColor: colors.success, color: colors.white }}
        >
          <FiPrinter size={16} />
        </button>
        <span
          className="absolute bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs px-2 py-1 rounded-3xl opacity-0 group-hover:opacity-100 transition"
          style={{ backgroundColor: colors.textLabel, color: "white" }}
        >
          View Bill
        </span>
      </div>

      {/* Delete */}
      <div className="relative group">
        <button
          onClick={() => { setDeleteOrderId(o._id); setConfirmOpen(true); }}
          className="h-8 w-8 flex items-center justify-center rounded-3xl"
          style={{ backgroundColor: colors.danger, color: colors.white }}
        >
          <FiTrash2 size={16} />
        </button>
        <span
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-xs px-2 py-1 rounded-3xl opacity-0 group-hover:opacity-100 transition"
          style={{ backgroundColor: colors.textLabel, color: colors.white }}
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
      className="w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
      style={{ backgroundColor: colors.white }}
    >
      {/* Header */}
      <div
        className="flex justify-between items-center px-6 py-4 border-b"
        style={{ borderColor: colors.border }}
      >
        <div>
          <h2 className="text-lg font-extrabold" style={{ color: colors.textPrimary }}>
            Order Items
          </h2>
          <p className="text-xs mt-0.5" style={{ color: colors.textMuted }}>
            Table {(selectedOrder as any).tableNumber || selectedOrder.tableId.slice(-6)}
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
          style={{ color: colors.textLabel, borderColor: colors.border }}
        >
          <span className="flex-1">Item</span>
          <span className="w-12 text-center">Qty</span>
          <span className="w-20 text-right">Amount</span>
        </div>

        {/* Items */}
        <div className="space-y-3">
          {selectedOrder.items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between">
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
        style={{ borderColor: colors.border, backgroundColor: colors.cardSoft }}
      >
        <span className="text-sm font-bold" style={{ color: colors.textLabel }}>
          Total
        </span>
        <span className="text-lg font-extrabold" style={{ color: colors.primary }}>
          ₹{selectedOrder.items.reduce((sum, i) => sum + (i.price || 0) * i.qty, 0)}
        </span>
      </div>

      {/* Close Button */}
      <div className="px-6 py-4">
        <button
          onClick={() => setSelectedOrder(null)}
          className="w-full h-11 rounded-xl font-bold text-sm"
          style={{ backgroundColor: colors.primary, color: colors.white }}
        >
          Close
        </button>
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
