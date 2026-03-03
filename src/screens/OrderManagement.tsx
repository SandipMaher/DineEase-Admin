"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API, { URL_PATH } from "../common/API";
import { colors } from "../common/Colors";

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
  status: "active" | "paid" | "cancelled";
  items: OrderItem[];
  createdAt: string;
};

export default function OrderManagement() {
  const nav = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [tablesMap, setTablesMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const fetchTablesMap = async () => {
    try {
      const res = await API("GET", URL_PATH.GetTables);
      const list: ApiTable[] = res?.data ?? [];

      const map: Record<string, string> = {};
      list.forEach((t) => {
        map[t._id] = t.tableNumber; // id -> "01"
      });

      setTablesMap(map);
    } catch (err) {
      // keep silent; table number will fallback
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await API("GET", URL_PATH.GetOrders);
      const list: Order[] = res?.data ?? [];
      setOrders(list);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTablesMap();
    fetchOrders();
  }, []);

  const rows = useMemo(() => {
    return orders.map((o) => {
      const tableNumber = tablesMap[o.tableId] || String(o.tableId).slice(-6);
      const timeText = new Date(o.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      return { ...o, tableNumber, timeText };
    });
  }, [orders, tablesMap]);

  return (
    <div className="p-4">
      <div className="flex items-center justify-between">
        <h2
          className="text-xl font-extrabold"
          style={{ color: colors.textPrimary }}
        >
          Order Management
        </h2>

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

      <div
        className="mt-4 rounded-2xl border overflow-hidden"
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
          <div className="divide-y" style={{ borderColor: colors.border }}>
            {rows.map((o) => (
              <div
                key={o._id}
                className="p-4 flex items-center justify-between"
              >
                <div className="min-w-0">
                  {/* ✅ Only Table Number + Status */}
                  <div
                    className="text-sm font-extrabold"
                    style={{ color: colors.textPrimary }}
                  >
                    Table {o.tableNumber} • {o.status.toUpperCase()}
                  </div>

                  {/* ✅ Only Time */}
                  <div
                    className="text-xs font-semibold mt-1"
                    style={{ color: colors.textMuted }}
                  >
                    {o.timeText}
                  </div>
                </div>

<div className="flex items-center gap-2">
  <button
    onClick={() => nav(`/admin/dashboard?tableId=${o.tableId}&mode=edit`)}
    className="h-10 px-4 rounded-xl text-sm font-extrabold border"
    style={{
      borderColor: colors.border,
      backgroundColor: colors.white,
      color: colors.textPrimary,
    }}
  >
    Edit
  </button>

  <button
    onClick={() => nav(`/admin/dashboard?tableId=${o.tableId}&mode=checkout`)}
    className="h-10 px-4 rounded-xl text-sm font-extrabold"
    style={{ backgroundColor: colors.primary, color: colors.white }}
  >
    Checkout
  </button>
</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
