"use client";

import React, { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API, { URL_PATH, FILE_BASE_URL } from "../common/API";
import { colors } from "../common/Colors";
import { toast } from "react-toastify";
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
import { OrdersSkeleton } from "../ui/components/Skeleton";
import BillModal from "../ui/components/BillModal";
// import WhatsAppBill from "../ui/components/WhatsAppBill";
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
  customerMail?: string;
  paymentMode?: string;
  gstRate?: number;
  gstAmount?: number;
  totalAmount?: number;
};

type StatusFilter = "all" | "active" | "pending" | "completed" | "rejected";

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
  const [customerMail, setCustomerMail] = useState("");
  const [mailError, setMailError] = useState("");

  const [processingPayment, setProcessingPayment] = useState(false);

  // Bill modal state
  const [billData, setBillData] = useState<BillData | null>(null);
  const [isBillModalOpen, setIsBillModalOpen] = useState(false);

  // Add this function to check if an order is from today
  const isToday = (dateString: string): boolean => {
    const orderDate = new Date(dateString).toDateString();
    const today = new Date().toDateString();
    return orderDate === today;
  };

  const activeCount = orders.filter((o) => o.status === "active").length;
  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const paidCount = orders.filter(
    (o) => o.status === "completed" && isToday(o.createdAt),
  ).length;
  const rejectedCount = orders.filter(
    (o) => o.status === "rejected" && isToday(o.createdAt),
  ).length;

  const [deleteOrderId, setDeleteOrderId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [selectedDate, setSelectedDate] = useState<string | null>(
    new Date().toISOString().split("T")[0],
  );

  const [restaurantLogo, setRestaurantLogo] = useState("");
  const [restaurantAddress, setRestaurantAddress] = useState("");
  const [restaurantUpiId, setRestaurantUpiId] = useState("");

  // Validation functions
  const validateCustomerName = (name: string): boolean => {
    const nameRegex = /^[A-Za-z\s]+$/; // only letters + spaces
    return nameRegex.test(name.trim()) && name.trim().length >= 2;
  };

  const validatePhoneNumber = (phone: string): boolean => {
    // Indian phone number validation (10 digits, starts with 6-9)
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone.trim());
  };

  const validateEmail = (email: string): boolean => {
    return /^\S+@\S+\.\S+$/.test(email);
  };

  const [nameError, setNameError] = useState<string>("");
  const [phoneError, setPhoneError] = useState<string>("");

  // Refs for keyboard navigation
  const searchInputRef = useRef<HTMLInputElement>(null);
  const customerNameInputRef = useRef<HTMLInputElement>(null);
  const customerPhoneInputRef = useRef<HTMLInputElement>(null);
  const confirmPayButtonRef = useRef<HTMLButtonElement>(null);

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
      setNameError(
        "Name must contain only letters and be at least 2 characters",
      );
      toast.error("Invalid customer name ❌");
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
          customerMail: customerMail.trim(),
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
        restroLogo: restaurantLogo, 
        restroAddress: restaurantAddress, 
        restroUpiId: restaurantUpiId,
        orderId: checkoutOrder._id,
        tableNumber,
        customerName: customerName || checkoutOrder.customerName || "",
        customerPhone: customerPhone || checkoutOrder.customerPhone || "",
        customerMail: customerMail || checkoutOrder.customerMail || "",
        paymentMode,
        items: checkoutOrder.items,
        createdAt: checkoutOrder.createdAt,
        paidAt: new Date().toISOString(),
        gstRate: checkoutOrder.gstRate,
        gstAmount: checkoutOrder.gstAmount,
        totalAmount: checkoutOrder.totalAmount,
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

  /* ==================== useEffects ==================== */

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

  useEffect(() => {
    let timer: any;
    let isFirstSuccessfulPoll = true; // ✅ track first SUCCESS, not first attempt

    const pollPending = async () => {
      // ✅ Skip polling when tab is inactive
      if (document.hidden) {
        timer = setTimeout(pollPending, 6000);
        return;
      }

      try {
        const res: any = await API<any>("GET", URL_PATH.GetOrders);
        const list: Order[] = res?.data ?? res ?? [];

        const currentPendingCount = list.filter(
          (o) => o.status === "pending",
        ).length;

        if (isFirstSuccessfulPoll) {
          // ✅ Only skip toast on first SUCCESSFUL poll
          lastPendingCountRef.current = currentPendingCount;
          isFirstSuccessfulPoll = false;
        } else if (currentPendingCount > (lastPendingCountRef.current ?? 0)) {
          const newOrders =
            currentPendingCount - (lastPendingCountRef.current ?? 0);
          toast.info(
            `📥 ${newOrders} new QR order${newOrders > 1 ? "s" : ""} received!`,
            {
              position: "top-center",
              autoClose: 2500,
              toastId: "new-order-toast", // ✅ prevents duplicate toasts
            },
          );
          lastPendingCountRef.current = currentPendingCount;
        } else {
          // ✅ Always sync ref (handles approvals/rejections)
          lastPendingCountRef.current = currentPendingCount;
        }
        console.log(
          "Poll result — pending count:",
          currentPendingCount,
          "ref:",
          lastPendingCountRef.current,
        );

        setOrders(list);
      } catch (e) {
        console.error("Polling failed:", e);
        // ✅ Don't update ref on failure — retry next cycle
      } finally {
        timer = setTimeout(pollPending, 6000);
      }
    };

    pollPending();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  // Keyboard shortcut: Ctrl/Cmd + K to focus search
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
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
      completed: 3,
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
        if (a.status !== b.status) {
          return statusPriority[a.status] - statusPriority[b.status];
        }

        if (a.status === "active") {
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        }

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
  const calculateOrderTotal = (order: Order): number => {
    if (order.totalAmount) return order.totalAmount;
    const subtotal = order.items.reduce(
      (sum, item) => sum + (item.price || 0) * item.qty,
      0,
    );
    return subtotal + Math.round(subtotal * 0.05);
  };

  if (loading) return <OrdersSkeleton />;

  //=====================UI======================
  return (
    <>
      {/* <ToastContainer
        position="top-center"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="colored"
      /> */}

      <div
        className="w-full space-y-5 pb-8"
        style={{ backgroundColor: colors.background }}
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
              Manage active / pending / completed orders.
            </p>
          </div>

          <div className="flex items-center gap-3">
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
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-6">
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
          <div className="p-5 rounded-xl bg-white border shadow-sm hover:shadow-md transition">
            <p
              className="text-xs uppercase tracking-wide"
              style={{ color: colors.textLabel }}
            >
              Rejected Orders
            </p>
            <p
              className="text-3xl font-bold mt-1"
              style={{ color: colors.statusRejectedText }}
            >
              {rejectedCount}
            </p>
          </div>
        </div>

        {/* Filters row */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <input
              ref={searchInputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setSearch("");
                }
              }}
              placeholder="Search Table (Ctrl+K)"
              className="h-11 px-4 rounded-3xl border text-sm font-semibold w-full"
              style={{
                borderColor: colors.border,
                backgroundColor: colors.white,
                color: colors.textPrimary,
              }}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: colors.textMuted }}
              >
                <FiX size={16} />
              </button>
            )}
          </div>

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
            <option value="completed">completed</option>
            <option value="rejected">Rejected</option>
          </select>

          <Button
            variant="danger"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
            }}
            className="h-8 px-5 rounded-3xl"
          >
            Clear All
          </Button>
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
                                  : o.status === "completed"
                                    ? colors.statusCompletBg
                                    : colors.statusRejectedBg,

                            color:
                              o.status === "active"
                                ? colors.statusActiveText
                                : o.status === "pending"
                                  ? colors.statusPendingText
                                  : o.status === "completed"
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
                        <div className="flex gap-2 justify-center items-center ">
                          {/* View button */}
                          {o.status !== "completed" && (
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

                          {o.status === "completed" && (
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
                                    customerMail:
                                      o.customerMail || customerMail || "",
                                    paymentMode: o.paymentMode || "—",
                                    items: o.items,
                                    createdAt: o.createdAt,
                                    paidAt: o.createdAt,
                                    gstRate: o.gstRate,
                                    gstAmount: o.gstAmount,
                                    totalAmount: o.totalAmount,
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
          <div
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setSelectedOrder(null);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setSelectedOrder(null);
              }
            }}
          >
            <div
              className="w-full max-w-md mx-4 rounded-2xl p-5"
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

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSelectedOrder(null);
                }}
              >
                <Button
                  variant="primary"
                  type="submit"
                  className="mt-4 w-full h-10"
                  autoFocus
                >
                  Close
                </Button>
              </form>
            </div>
          </div>
        )}

        {/* Customer Details Modal - Step 1 */}
        {isCustomerModalOpen && checkoutOrder && (
          <div
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeAllModals();
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                closeAllModals();
              }
            }}
          >
            <div
              className="w-full max-w-lg mx-4 rounded-2xl p-5 max-h-[90vh] overflow-y-auto"
              style={{ backgroundColor: colors.white }}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-extrabold">Customer Details</h2>
                <button
                  onClick={closeAllModals}
                  className="p-1 rounded-full hover:bg-gray-100"
                  type="button"
                >
                  <FiX size={20} />
                </button>
              </div>

              {/* Important: Form with onSubmit */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateCustomerDetails(); // This will save to DB and open confirmation modal
                }}
              >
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
                      ref={customerNameInputRef}
                      type="text"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        setNameError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          customerPhoneInputRef.current?.focus();
                        }
                      }}
                      placeholder="Enter customer name"
                      className={`w-full pl-10 pr-4 py-2 rounded-lg border ${nameError ? "border-red-500" : ""}`}
                      style={{
                        borderColor: nameError ? "#EF4444" : colors.border,
                        backgroundColor: colors.white,
                        color: colors.textPrimary,
                      }}
                      autoFocus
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
                      ref={customerPhoneInputRef}
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, "");
                        setCustomerPhone(value);
                        setPhoneError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          // Submit the form when Enter is pressed in phone field
                          updateCustomerDetails();
                        }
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
                  <p
                    className="text-xs mt-1"
                    style={{ color: colors.textMuted }}
                  >
                    Must be 10 digits starting with 6,7,8, or 9
                  </p>
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-semibold mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={customerMail}
                    onChange={(e) => {
                      setCustomerMail(e.target.value);
                      setMailError("");
                    }}
                    placeholder="Enter email"
                    className="w-full px-4 py-2 rounded-lg border"
                  />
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
                  <Button
                    variant="secondary"
                    onClick={closeAllModals}
                    type="button" // Important: this is type="button" so it doesn't submit
                    className="flex-1 h-11"
                    style={{
                      backgroundColor: colors.white,
                      color: colors.textPrimary,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    type="submit" // This now triggers the form's onSubmit
                    className="flex-1 h-11"
                  >
                    Continue
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Order Confirmation Modal - Step 2 */}
        {isConfirmModalOpen && checkoutOrder && (
          <div
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeAllModals();
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                closeAllModals();
              }
            }}
          >
            <div
              className="w-full max-w-lg mx-4 rounded-2xl p-5 max-h-[90vh] overflow-y-autow-[500px] rounded-2xl p-6"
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

              <div className="flex flex-col gap-2 text-sm">
                <div className="flex justify-between">
                  <span
                    className="font-semibold"
                    style={{ color: colors.textLabel }}
                  >
                    Customer:
                  </span>
                  <span>
                    {customerName || checkoutOrder.customerName || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span
                    className="font-semibold"
                    style={{ color: colors.textLabel }}
                  >
                    Phone:
                  </span>
                  <span>
                    {customerPhone || checkoutOrder.customerPhone || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span
                    className="font-semibold"
                    style={{ color: colors.textLabel }}
                  >
                    Payment Mode:
                  </span>
                  <span className="font-bold uppercase">{paymentMode}</span>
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

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  processPayment();
                }}
              >
                <div className="flex gap-3">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setIsConfirmModalOpen(false);
                      setIsCustomerModalOpen(true);
                    }}
                    disabled={processingPayment}
                    className="flex-1 h-11"
                    style={{
                      backgroundColor: colors.white,
                      color: colors.textPrimary,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    Back
                  </Button>
                  <Button
                    variant="primary"
                    onClick={processPayment}
                    disabled={processingPayment}
                    className="flex-1 h-11"
                    style={{ backgroundColor: colors.success }}
                  >
                    {processingPayment ? "Processing..." : "Pay Now"}
                  </Button>
                </div>
              </form>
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
