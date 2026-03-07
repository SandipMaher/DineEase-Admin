// "use client";

// import React, { useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import API, { URL_PATH } from "../common/API";
// import { colors } from "../common/Colors";

// type ApiTable = {
//   _id: string;
//   tableNumber: string;
// };

// type OrderItem = {
//   dishId: string;
//   name?: string;
//   price?: number;
//   qty: number;
// };

// type Order = {
//   _id: string;
//   tableId: string;
// status: "active" | "pending" | "paid" | "cancelled";
//   items: OrderItem[];
//   createdAt: string;
// };

// export default function OrderManagement() {
//   const nav = useNavigate();
//   const [orders, setOrders] = useState<Order[]>([]);
//   const [tablesMap, setTablesMap] = useState<Record<string, string>>({});
//   const [loading, setLoading] = useState(true);

//   const [search, setSearch] = useState("");
// const [statusFilter, setStatusFilter] = useState<"all" | "active" | "pending" | "Paid" >("all");

//   const fetchTablesMap = async () => {
//     try {
//       const res = await API("GET", URL_PATH.GetTables);
//       const list: ApiTable[] = res?.data ?? [];

//       const map: Record<string, string> = {};
//       list.forEach((t) => {
//         map[t._id] = t.tableNumber; // id -> "01"
//       });

//       setTablesMap(map);
//     } catch (err) {
//       // keep silent; table number will fallback
//     }
//   };

//     /* ==================== Fetch Orders ==================== */

//   const fetchOrders = async () => {
//     setLoading(true);
//     try {
//       const res = await API("GET", URL_PATH.GetOrders);
//       const list: Order[] = res?.data ?? [];
//       setOrders(list);
//     } catch (err: any) {
//       alert(err?.response?.data?.message || "Failed to load orders");
//     } finally {
//       setLoading(false);
//     }
//   };

//       /* ==================== Delete Orders ==================== */

// const deleteOrder = async (orderId: string) => {
//   if (!confirm("Delete this order?")) return;

//   try {
//     await API("DELETE", URL_PATH.DeleteOrder(orderId));
//     await fetchOrders();
//     alert("Order deleted ✅");
//   } catch (err: any) {
//     alert(err?.response?.data?.message || "Failed to delete order");
//   }
// };

//   useEffect(() => {
//     fetchTablesMap();
//     fetchOrders();
//   }, []);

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

//   return (
//     <div className="p-4">
//       <div className="flex items-center justify-between">
//         <h2
//           className="text-xl font-extrabold"
//           style={{ color: colors.textPrimary }}
//         >
//           Order Management
//         </h2>

//         <button
//           onClick={fetchOrders}
//           className="h-10 px-4 rounded-xl text-sm font-extrabold border"
//           style={{
//             borderColor: colors.border,
//             backgroundColor: colors.white,
//             color: colors.textPrimary,
//           }}
//         >
//           Refresh
//         </button>
// <div className="mt-4 flex flex-wrap items-center gap-3">
//   <input
//     value={search}
//     onChange={(e) => setSearch(e.target.value)}
//     placeholder="Search table no / order id..."
//     className="h-11 px-4 rounded-xl border text-sm font-semibold w-full sm:w-80 outline-none"
//     style={{
//       borderColor: colors.border,
//       backgroundColor: colors.white,
//       color: colors.textPrimary,
//     }}
//   />

//   <select
//     value={statusFilter}
//     onChange={(e) => setStatusFilter(e.target.value as any)}
//     className="h-11 px-4 rounded-xl border text-sm font-extrabold"
//     style={{
//       borderColor: colors.border,
//       backgroundColor: colors.white,
//       color: colors.textPrimary,
//     }}
//   >
//     <option value="all">All Status</option>
//     <option value="active">Active</option>
//     <option value="pending">Pending</option>
//     <option value="Paid">Paid</option>

//   </select>

//   <button
//     onClick={() => {
//       setSearch("");
//       setStatusFilter("all");
//     }}
//     className="h-11 px-5 rounded-xl text-sm font-extrabold"
//     style={{ backgroundColor: colors.danger ?? "#EF4444", color: colors.white }}
//   >
//     Clear All
//   </button>
// </div>

//       </div>

//       <div
//         className="mt-4 rounded-2xl border overflow-hidden"
//         style={{ borderColor: colors.border, backgroundColor: colors.white }}
//       >
//         {loading ? (
//           <div
//             className="p-4 text-sm font-semibold"
//             style={{ color: colors.textMuted }}
//           >
//             Loading orders...
//           </div>
//         ) : rows.length === 0 ? (
//           <div
//             className="p-4 text-sm font-semibold"
//             style={{ color: colors.textMuted }}
//           >
//             No orders found.
//           </div>
//         ) : (
//           <div className="divide-y" style={{ borderColor: colors.border }}>
//             {rows.map((o) => (
//               <div
//                 key={o._id}
//                 className="p-4 flex items-center justify-between"
//               >
// <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
//   <div className="text-sm font-extrabold" style={{ color: colors.textPrimary }}>
//     Table {o.tableNumber}
//   </div>

//   <div className="text-sm font-extrabold" style={{ color: colors.textPrimary }}>
//     {o.status.toUpperCase()}
//   </div>

//   <div className="text-xs font-semibold" style={{ color: colors.textMuted }}>
//     {o.dateTimeText}
//   </div>
// </div>

// <div className="flex items-center gap-2">
//   <button
//     onClick={() => nav(`/admin/dashboard?tableId=${o.tableId}&mode=edit`)}
//     className="h-10 px-4 rounded-xl text-sm font-extrabold border"
//     style={{
//       borderColor: colors.border,
//       backgroundColor: colors.white,
//       color: colors.textPrimary,
//     }}
//   >
//     Edit
//   </button>

//   <button
//     onClick={() => nav(`/admin/dashboard?tableId=${o.tableId}&mode=checkout`)}
//     className="h-10 px-4 rounded-xl text-sm font-extrabold"
//     style={{ backgroundColor: colors.primary, color: colors.white }}
//   >
//     Checkout
//   </button>

// <button
//   onClick={() => deleteOrder(o._id)}
//   className="h-10 px-4 rounded-xl text-sm font-extrabold"
//   style={{ backgroundColor: colors.danger ?? "#EF4444", color: colors.white }}
// >
//   Delete
// </button>

// </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API, { URL_PATH } from "../common/API";
import { colors } from "../common/Colors";
import { ToastContainer, toast } from "react-toastify";
import ConfirmDialog from "../ui/components/ConfirmDialog";
import {
  FiEye,
  FiCheck,
  FiX,
  FiEdit,
  FiTrash2,
  FiCalendar,
  FiRefreshCw,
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
  status: "active" | "pending" | "paid" | "cancelled";
  items: OrderItem[];
  createdAt: string;
};

type StatusFilter = "all" | "active" | "pending" | "paid";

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

  const [deleteOrderId, setDeleteOrderId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [selectedDate, setSelectedDate] = useState<string | null>(
    new Date().toISOString().split("T")[0],
  );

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

  useEffect(() => {
    fetchTablesMap();
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();

    const statusPriority: Record<string, number> = {
      pending: 1,
      active: 2,
      paid: 3,
      rejected: 4,
      cancelled: 5,
    };

    return (
      orders
        // ⭐ FILTER BY SELECTED DATE
        .filter((o) => {
          if (!selectedDate) return true;

          const orderDate = new Date(o.createdAt).toISOString().split("T")[0];

          return orderDate === selectedDate;
        })

        // ⭐ STATUS FILTER
        .filter((o) => {
          if (statusFilter === "all") return true;
          return o.status === statusFilter;
        })

        // ⭐ SORT
        .sort((a, b) => {
          const statusDiff =
            statusPriority[a.status] - statusPriority[b.status];

          if (statusDiff !== 0) return statusDiff;

          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        })

        // ⭐ FORMAT DATA
        .map((o) => {
          const tableNumber =
            tablesMap[o.tableId] || String(o.tableId).slice(-6);

          const dateTimeText = new Date(o.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });

          return { ...o, tableNumber, dateTimeText };
        })

        // ⭐ SEARCH FILTER
        .filter((o) => {
          if (!q) return true;

          return (
            o._id.toLowerCase().includes(q) ||
            String(o.tableNumber).toLowerCase().includes(q)
          );
        })
    );
  }, [orders, tablesMap, search, statusFilter, selectedDate]);

  return (
    <div className="p-4">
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
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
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
      {/* ORDER LIST TABLE */}
      <div
        className="overflow-x-auto rounded-xl mt-6"
        style={{ backgroundColor: colors.card }}
      >
        <table className="w-full text-left">
          <thead style={{ backgroundColor: colors.cardSoft }}>
            <tr className="text-sm">
              <th className="p-4">SR.NO.</th>
              <th className="p-4">Table No</th>
              <th className="p-4">Status</th>
              <th className="p-4">Date & Time</th>
              <th className="p-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((o, index) => (
              <tr
                key={o._id}
                className="border-t"
                style={{ borderColor: colors.neutral[300] }}
              >
                {/* SR NO */}
                <td
                  className="p-4 font-medium"
                  style={{ color: colors.textMuted }}
                >
                  {index + 1}
                </td>

                {/* TABLE NUMBER */}
                <td className="p-4 font-medium">Table {o.tableNumber}</td>

                {/* STATUS */}
                <td className="p-4">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-semibold"
                    style={{
                      backgroundColor:
                        o.status === "paid"
                          ? colors.primaryLight
                          : o.status === "active"
                            ? colors.warning
                            : colors.neutral[200],

                      color:
                        o.status === "paid"
                          ? colors.white
                          : o.status === "active"
                            ? colors.neutral[700]
                            : colors.textSecondary,
                    }}
                  >
                    {o.status.toUpperCase()}
                  </span>
                </td>

                {/* DATE */}
                <td className="p-4 text-sm" style={{ color: colors.textMuted }}>
                  {o.dateTimeText}
                </td>

                {/* ACTIONS */}
               <td className="p-4">
  <div className="flex gap-8 justify-center items-center">
    
    <button
      onClick={() =>
        nav(`/admin/dashboard?tableId=${o.tableId}&mode=edit`)
      }
      className="flex items-center justify-center gap-2 font-semibold"
      style={{ color: colors.primary }}
    >
      <FiEdit size={16} />
      <span>Edit</span>
    </button>

    <button
      onClick={() =>
        nav(`/admin/dashboard?tableId=${o.tableId}&mode=checkout`)
      }
      className="flex items-center justify-center gap-2 font-semibold"
      style={{ color: colors.neutral[800] }}
    >
      <FiCreditCard size={16} />
      <span>Checkout</span>
    </button>

    <button
      onClick={() => deleteOrder(o._id)}
      className="flex items-center justify-center gap-2 font-semibold"
      style={{ color: colors.danger }}
    >
      <FiTrash2 size={16} />
      <span>Delete</span>
    </button>

  </div>
</td>
              </tr>
            ))}
          </tbody>
        </table>

        {rows.length === 0 && (
          <div
            className="mt-10 text-center py-10"
            style={{
              backgroundColor: colors.cardSoft,
              color: colors.textMuted,
            }}
          >
            No orders found.
          </div>
        )}
      </div>
    </div>
  );
}
