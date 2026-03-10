"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API, { URL_PATH } from "../common/API";
import { colors } from "../common/Colors";
import { ToastContainer, toast } from "react-toastify";
import ConfirmDialog from "../ui/components/ConfirmDialog";
import {
  FiEye,
  FiEdit,
  FiTrash2,
  FiRefreshCw,
  FiX,
  FiUser,
  FiPhone,
  FiPrinter,
  FiDownload,
} from "react-icons/fi";
import { MdPayment } from "react-icons/md";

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

/* ==================== Main Component ==================== */

export default function OrderManagement() {
  const nav = useNavigate();

  const [restaurantName, setRestaurantName] = useState("");

  const [orders, setOrders] = useState<Order[]>([]);
  const [tablesMap, setTablesMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const lastPendingCountRef = React.useRef<number | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Checkout modal states
  const [checkoutOrder, setCheckoutOrder] = useState<Order | null>(null);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  // Customer details
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMode, setPaymentMode] = useState<"cash" | "upi" | "card">(
    "cash",
  );

  const [processingPayment, setProcessingPayment] = useState(false);

  // Bill modal state
  const [billData, setBillData] = useState<BillData | null>(null);
  const [isBillModalOpen, setIsBillModalOpen] = useState(false);

  const activeCount = orders.filter((o) => o.status === "active").length;
  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const paidCount = orders.filter((o) => o.status === "paid").length;

  const [deleteOrderId, setDeleteOrderId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [selectedDate, setSelectedDate] = useState<string | null>(
    new Date().toISOString().split("T")[0],
  );

  // Validation functions
  const validateCustomerName = (name: string): boolean => {
    return name.trim().length >= 2;
  };

  const validatePhoneNumber = (phone: string): boolean => {
    // Indian phone number validation (10 digits, starts with 6-9)
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone.trim());
  };

  const [nameError, setNameError] = useState<string>("");
  const [phoneError, setPhoneError] = useState<string>("");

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
      toast.error(err?.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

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

  /* ==================== Approve Order ==================== */

  const approveOrder = async (orderId: string) => {
    try {
      await API("PATCH", URL_PATH.ApproveOrder(orderId));
      toast.success("Order approved ✅");
      fetchOrders();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to approve order");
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
      toast.error(err?.response?.data?.message || "Failed to reject order");
    }
  };

  /* ==================== Update Customer Details ==================== */

  const updateCustomerDetails = async () => {
    if (!checkoutOrder) return;

    // Reset errors
    setNameError("");
    setPhoneError("");

    // Validate name
    if (!customerName.trim()) {
      setNameError("Customer name is required");
      return;
    }
    if (!validateCustomerName(customerName)) {
      setNameError("Name must be at least 2 characters");
      return;
    }

    // Validate phone
    if (!customerPhone.trim()) {
      setPhoneError("Phone number is required");
      return;
    }
    if (!validatePhoneNumber(customerPhone)) {
      setPhoneError("Enter a valid 10-digit Indian mobile number");
      return;
    }

    try {
      await API(
        "PATCH",
        URL_PATH.UpdateActiveOrderCustomer(checkoutOrder.tableId),
        {
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
        },
      );

      toast.success("Customer details saved ✅");

      // Close customer modal and open confirmation modal
      setIsCustomerModalOpen(false);
      setIsConfirmModalOpen(true);

      // Refresh orders to get updated customer details
      await fetchOrders();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Failed to save customer details",
      );
    }
  };

  /* ==================== Process Payment ==================== */

  const processPayment = async () => {
    if (!checkoutOrder) return;

    setProcessingPayment(true);
    try {
      await API("PATCH", URL_PATH.PayOrder(checkoutOrder._id), { paymentMode });
      toast.success("Payment completed successfully ✅");

      // Build bill data from current order
      const tableNumber =
        tablesMap[checkoutOrder.tableId] ||
        String(checkoutOrder.tableId).slice(-6);
      const bill: BillData = {
        restroname: restaurantName,
        orderId: checkoutOrder._id,
        tableNumber,
        customerName: customerName || checkoutOrder.customerName || "",
        customerPhone: customerPhone || checkoutOrder.customerPhone || "",
        paymentMode,
        items: checkoutOrder.items,
        createdAt: checkoutOrder.createdAt,
        paidAt: new Date().toISOString(),
      };

      // Close checkout modals
      setIsConfirmModalOpen(false);
      setCheckoutOrder(null);

      // Reset form
      setCustomerName("");
      setCustomerPhone("");
      setPaymentMode("cash");

      // Show bill modal
      setBillData(bill);
      setIsBillModalOpen(true);

      await fetchOrders();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to process payment");
    } finally {
      setProcessingPayment(false);
    }
  };

  /* ==================== Handle Checkout Click ==================== */

  const handleCheckoutClick = (order: Order) => {
    setCheckoutOrder(order);
    // Pre-fill customer details if they exist
    setCustomerName(order.customerName || "");
    setCustomerPhone(order.customerPhone || "");
    setIsCustomerModalOpen(true);
  };

  /* ==================== Close All Modals ==================== */

  const closeAllModals = () => {
    setIsCustomerModalOpen(false);
    setIsConfirmModalOpen(false);
    setCheckoutOrder(null);
    setCustomerName("");
    setCustomerPhone("");
    setPaymentMode("cash");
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

  useEffect(() => {
    let timer: any;

    const pollPending = async () => {
      try {
        const res: any = await API<any>("GET", URL_PATH.GetOrders);
        const list: Order[] = res?.data ?? res ?? [];

        const pendingCount = list.filter((o) => o.status === "pending").length;

        if (lastPendingCountRef.current === null) {
          lastPendingCountRef.current = pendingCount;
        } else {
          if (pendingCount > lastPendingCountRef.current) {
            toast.info("📥 New QR order received!", {
              position: "top-center",
              autoClose: 2500,
            });
          }
          lastPendingCountRef.current = pendingCount;
        }

        setOrders(list);
      } catch (e) {
        console.log("Polling failed:", e);
      } finally {
        timer = setTimeout(pollPending, 3000);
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

    /* ==================== UI ==================== */

    return orders
      .filter((o) => {
        if (!selectedDate) return true;
        const orderDate = new Date(o.createdAt).toISOString().split("T")[0];
        return orderDate === selectedDate;
      })
      .filter((o) => {
        if (statusFilter === "all") return true;
        return o.status === statusFilter;
      })
      .sort((a, b) => {
        const statusDiff = statusPriority[a.status] - statusPriority[b.status];

        if (statusDiff !== 0) return statusDiff;

        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      })
      .map((o) => {
        const tableNumber = tablesMap[o.tableId] || String(o.tableId).slice(-6);

        const dateTimeText = new Date(o.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });

        return { ...o, tableNumber, dateTimeText };
      })
      .filter((o) => {
        if (!q) return true;
        return (
          o._id.toLowerCase().includes(q) ||
          String(o.tableNumber).toLowerCase().includes(q)
        );
      });
  }, [orders, tablesMap, search, statusFilter, selectedDate]);

  // Calculate order total
  const calculateOrderTotal = (order: Order) => {
    return order.items.reduce(
      (sum, item) => sum + (item.price || 0) * item.qty,
      0,
    );
  };

  return (
    <>
      <ToastContainer
        position="top-center"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="colored"
      />
      <div
        className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6"
        style={{ backgroundColor: colors.background }}
      >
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

         <div className="flex items-center gap-3">
  
  <div className="relative">
    <input
      type="date"
      value={selectedDate || ""}
      onChange={(e) => setSelectedDate(e.target.value)}
      className="h-10 px-3 rounded-xl border text-sm"
      style={{
        borderColor: colors.border,
        backgroundColor: colors.white,
        color: colors.textPrimary,
      }}
    />
    <button
    onClick={() => setSelectedDate(null)}
    className="h-10 px-4 rounded-xl text-sm font-semibold border"
    style={{
      borderColor: colors.border,
      backgroundColor: colors.white,
      color: colors.textPrimary,
    }}
  >
    All Orders
  </button>
    
  </div>

  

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

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="p-5 rounded-xl bg-white border shadow-sm hover:shadow-md transition">
            <p
              className="text-xs uppercase tracking-wide"
              style={{ color: colors.textLabel }}
            >
              Active Orders
            </p>
            <p
              className="text-3xl font-bold mt-1"
              style={{ color: colors.statActive }}
            >
              {activeCount}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border shadow-sm hover:shadow-md transition">
            <p
              className="text-xs uppercase tracking-wide"
              style={{ color: colors.textLabel }}
            >
              Pending Orders
            </p>
            <p
              className="text-3xl font-bold mt-1"
              style={{ color: colors.statPending }}
            >
              {pendingCount}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border shadow-sm hover:shadow-md transition">
            <p
              className="text-xs uppercase tracking-wide"
              style={{ color: colors.textLabel }}
            >
              Completed Orders
            </p>
            <p
              className="text-3xl font-bold"
              style={{ color: colors.statCompleted }}
            >
              {paidCount}
            </p>
          </div>
        </div>

        {/* Filters row */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Table"
            className="h-11 px-4 rounded-3xl border text-sm font-semibold w-full sm:w-[420px] "
            style={{
              borderColor: colors.border,
              backgroundColor: colors.white,
              color: colors.textPrimary,
            }}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="h-8 px-4 rounded-3xl border text-sm font-semibold"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.white,
              color: colors.textPrimary,
            }}
          >
            <option value="all">All Status</option>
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
            className="h-8 px-5 rounded-3xl text-sm font-semibold"
            style={{
              backgroundColor: colors.danger,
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
                    <th className="p-4 text-center">SR.NO.</th>
                    <th className="p-4 text-center">Table No</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Time</th>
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
                        className="p-4 font-medium text-xs text-center"
                        style={{ color: colors.textMuted }}
                      >
                        {index + 1}
                      </td>

                      {/* TABLE */}
                      <td className="p-4 text-xs text-center">
                        Table {o.tableNumber}
                      </td>

                      {/* STATUS */}
                      <td className="p-4 text-xs text-center">
                        <span
                          className="px-3 py-1 rounded-full text-xs"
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
                          {o.status !== "paid" && (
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
                                className="absolute bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs px-2 py-1 rounded rounded-3xl opacity-0 group-hover:opacity-100 transition"
                                style={{
                                  backgroundColor: colors.textLabel,
                                  color: "white",
                                }}
                              >
                                View
                              </span>
                            </div>
                          )}

                          {/* Pending actions */}
                          {o.status === "pending" && (
                            <>
                              <button
                                onClick={() => approveOrder(o._id)}
                                className="h-8 px-3 rounded-3xl text-xs font-semibold border"
                                style={{
                                  backgroundColor: colors.success,
                                  color: "#fff",
                                }}
                              >
                                Accept
                              </button>

                              <button
                                onClick={() => rejectOrder(o._id)}
                                className="h-8 px-3 rounded-3xl text-xs font-semibold border"
                                style={{
                                  backgroundColor: colors.danger,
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
                              <div className="relative group">
                                <button
                                  onClick={() =>
                                    nav(
                                      `/admin/dashboard?tableId=${o.tableId}&mode=edit`,
                                    )
                                  }
                                  className="h-8 w-8 flex items-center justify-center rounded-3xl border"
                                  style={{
                                    borderColor: colors.border,
                                    backgroundColor: colors.white,
                                    color: colors.textPrimary,
                                  }}
                                >
                                  <FiEdit size={16} />
                                </button>

                                <span
                                  className="absolute bottom-10 left-1/2 -translate-x-1/2 text-xs px-2 py-1 rounded rounded-3xl opacity-0 group-hover:opacity-100 transition"
                                  style={{
                                    backgroundColor: colors.textLabel,
                                    color: colors.white,
                                  }}
                                >
                                  Edit
                                </span>
                              </div>

                              <div className="relative group">
                                <button
                                  onClick={() => handleCheckoutClick(o)}
                                  className="h-8 w-8 flex items-center justify-center rounded-3xl"
                                  style={{
                                    backgroundColor: colors.primary,
                                    color: colors.white,
                                  }}
                                >
                                  <MdPayment size={16} />
                                </button>

                                <span
                                  className="absolute bottom-10 left-1/2 -translate-x-1/2 text-xs px-2 py-1 rounded rounded-3xl opacity-0 group-hover:opacity-100 transition"
                                  style={{
                                    backgroundColor: colors.textLabel,
                                    color: colors.white,
                                  }}
                                >
                                  Checkout
                                </span>
                              </div>
                            </>
                          )}

                          {o.status === "paid" && (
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
                                style={{
                                  backgroundColor: colors.success,
                                  color: colors.white,
                                }}
                              >
                                <FiPrinter size={16} />
                              </button>
                              <span
                                className="absolute bottom-10 left-1/2 -translate-x-1/2 text-xs px-2 py-1 rounded rounded-3xl opacity-0 group-hover:opacity-100 transition whitespace-nowrap"
                                style={{
                                  backgroundColor: colors.textLabel,
                                  color: colors.white,
                                }}
                              >
                                View Bill
                              </span>
                            </div>
                          )}

                          {/* Delete button for all statuses */}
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
                              className="absolute bottom-10 left-1/2 -translate-x-1/2 text-xs px-2 py-1 rounded rounded-3xl opacity-0 group-hover:opacity-100 transition"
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
            </div>
          )}
        </div>

        {/* View Order Items Modal */}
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

        {/* Customer Details Modal - Step 1 */}
        {isCustomerModalOpen && checkoutOrder && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div
              className="w-[450px] rounded-2xl p-6"
              style={{ backgroundColor: colors.white }}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-extrabold">Customer Details</h2>
                <button
                  onClick={closeAllModals}
                  className="p-1 rounded-full hover:bg-gray-100"
                >
                  <FiX size={20} />
                </button>
              </div>

              <div className="mb-6">
                <div
                  className="text-sm font-semibold mb-2"
                  style={{ color: colors.textLabel }}
                >
                  Table Information
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  {/* <div className="flex justify-between">
            <span>Table Number:</span>
            <span className="font-bold">Table {checkoutOrder.tableNumber}</span>
          </div> */}
                </div>
              </div>

              <div className="mb-4">
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: colors.textLabel }}
                >
                  Customer Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FiUser
                    className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: colors.textMuted }}
                  />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      setNameError("");
                    }}
                    placeholder="Enter customer name"
                    className={`w-full pl-10 pr-4 py-2 rounded-lg border ${nameError ? "border-red-500" : ""}`}
                    style={{
                      borderColor: nameError ? "#EF4444" : colors.border,
                      backgroundColor: colors.white,
                      color: colors.textPrimary,
                    }}
                  />
                </div>
                {nameError && (
                  <p className="text-xs mt-1 text-red-500">{nameError}</p>
                )}
              </div>

              <div className="mb-6">
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: colors.textLabel }}
                >
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FiPhone
                    className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: colors.textMuted }}
                  />
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      // Allow only numbers
                      const value = e.target.value.replace(/\D/g, "");
                      setCustomerPhone(value);
                      setPhoneError("");
                    }}
                    maxLength={10}
                    placeholder="Enter 10-digit mobile number"
                    className={`w-full pl-10 pr-4 py-2 rounded-lg border ${phoneError ? "border-red-500" : ""}`}
                    style={{
                      borderColor: phoneError ? "#EF4444" : colors.border,
                      backgroundColor: colors.white,
                      color: colors.textPrimary,
                    }}
                  />
                </div>
                {phoneError && (
                  <p className="text-xs mt-1 text-red-500">{phoneError}</p>
                )}
                <p className="text-xs mt-1" style={{ color: colors.textMuted }}>
                  Must be 10 digits starting with 6,7,8, or 9
                </p>
              </div>

              <div className="mb-6">
                <div
                  className="text-sm font-semibold mb-3"
                  style={{ color: colors.textLabel }}
                >
                  Payment Mode <span className="text-red-500">*</span>
                </div>
                <div className="flex gap-4">
                  {["cash", "upi", "card"].map((mode) => (
                    <label
                      key={mode}
                      className="flex items-center gap-2 text-sm font-semibold cursor-pointer"
                      style={{ color: colors.textPrimary }}
                    >
                      <input
                        type="radio"
                        name="paymentMode"
                        value={mode}
                        checked={paymentMode === mode}
                        onChange={() =>
                          setPaymentMode(mode as "cash" | "upi" | "card")
                        }
                        style={{ accentColor: colors.primary }}
                      />
                      {mode.toUpperCase()}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={closeAllModals}
                  className="flex-1 h-11 rounded-xl font-bold border"
                  style={{
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={updateCustomerDetails}
                  className="flex-1 h-11 rounded-xl font-bold text-white"
                  style={{
                    backgroundColor: colors.primary,
                  }}
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Order Confirmation Modal - Step 2 */}
        {isConfirmModalOpen && checkoutOrder && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div
              className="w-[500px] rounded-2xl p-6"
              style={{ backgroundColor: colors.white }}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-extrabold"> Order Detail</h2>
                <button
                  onClick={closeAllModals}
                  className="p-1 rounded-full hover:bg-gray-100"
                >
                  <FiX size={20} />
                </button>
              </div>

              <div className="mb-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div
                      className="font-semibold"
                      style={{ color: colors.textLabel }}
                    >
                      Table:
                    </div>
                    {/* <div className="font-bold">Table {checkoutOrder.tableNumber}</div> */}

                    <div
                      className="font-semibold"
                      style={{ color: colors.textLabel }}
                    >
                      Customer:
                    </div>
                    <div>
                      {customerName || checkoutOrder.customerName || "N/A"}
                    </div>

                    <div
                      className="font-semibold"
                      style={{ color: colors.textLabel }}
                    >
                      Phone:
                    </div>
                    <div>
                      {customerPhone || checkoutOrder.customerPhone || "N/A"}
                    </div>

                    <div
                      className="font-semibold"
                      style={{ color: colors.textLabel }}
                    >
                      Payment Mode:
                    </div>
                    <div className="font-bold uppercase">{paymentMode}</div>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <div
                  className="text-sm font-semibold mb-2"
                  style={{ color: colors.textLabel }}
                >
                  Order Items
                </div>
                <div className="bg-gray-50 p-3 rounded-lg max-h-60 overflow-y-auto">
                  {checkoutOrder.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between py-1 border-b last:border-0"
                    >
                      <span>{item.name}</span>
                      <span>
                        ₹{item.price} × {item.qty} = ₹
                        {(item.price || 0) * item.qty}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <div className="flex justify-between items-center py-2 border-t border-b">
                  <span className="font-bold">Total Amount:</span>
                  <span
                    className="font-bold text-lg"
                    style={{ color: colors.primary }}
                  >
                    ₹{calculateOrderTotal(checkoutOrder)}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsConfirmModalOpen(false);
                    setIsCustomerModalOpen(true);
                  }}
                  className="flex-1 h-11 rounded-xl font-bold border"
                  style={{
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  }}
                  disabled={processingPayment}
                >
                  Back
                </button>
                <button
                  onClick={processPayment}
                  disabled={processingPayment}
                  className="flex-1 h-11 rounded-xl font-bold text-white"
                  style={{
                    backgroundColor: processingPayment
                      ? colors.textMuted
                      : colors.success,
                  }}
                >
                  {processingPayment ? "Processing..." : "Pay Now"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ✅ Bill Modal - shown after Pay Now */}
        {isBillModalOpen && billData && (
          <BillModal
            billData={billData}
            onClose={() => {
              setIsBillModalOpen(false);
              setBillData(null);
            }}
          />
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Order"
        message="Are you sure you want to delete this order?"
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