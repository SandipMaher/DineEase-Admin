"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { colors } from "../common/Colors";
import { FiSearch, FiUserPlus } from "react-icons/fi";
import API, { URL_PATH } from "../common/API";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";



// ---------------- Types ----------------

type ApiTable = {
  _id: string;
  tableNumber: string;
  occupied: boolean;
};

type Table = {
  id: string;
  label: string; // "01", "02"
  occupied: boolean; // later from orders
};

type Category = {
  id: string;
  name: string;
};

type MenuItem = {
  id: string;
  name: string;
  price: number;
  categoryId: string;
};

type CartItem = {
  item: MenuItem;
  qty: number;
};

export default function Dashboard() {
  // console.log("ADMIN TOKEN:", localStorage.getItem("admin_token"));

  // ---------------- UI state ----------------

  const [tables, setTables] = useState<Table[]>([]);
  const [tablesLoading, setTablesLoading] = useState(false);

  const [activeTableId, setActiveTableId] = useState<string>("");

  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string>("");

  const [items, setItems] = useState<MenuItem[]>([]);
  const [menuLoading, setMenuLoading] = useState(false);

  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [isCustomerSaved, setIsCustomerSaved] = useState(false);

  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode") || "edit"; // "edit" | "checkout"

  const [activeOrderId, setActiveOrderId] = useState<string>("");

  // only used in checkout modal
  const [paymentMode, setPaymentMode] = useState<"cash" | "upi" | "card">(
    "cash",
  );

  const [search, setSearch] = useState("");
  // const [cart, setCart] = useState<CartItem[]>([]);
  const [cartByTable, setCartByTable] = useState<Record<string, CartItem[]>>(
    {},
  );
  const cart = cartByTable[activeTableId] || [];

  // ---------------- Fetch tables from backend ----------------

  const fetchTables = async () => {
    setTablesLoading(true);
    try {
      const res = await API("GET", URL_PATH.GetTables);

      const data: ApiTable[] = res?.data || [];

      const mapped: Table[] = data.map((t) => ({
        id: t._id,
        label: t.tableNumber,
        occupied: !!t.occupied,
      }));

      setTables(mapped);

      const urlTableId = searchParams.get("tableId");

      if (urlTableId && mapped.some((t) => t.id === urlTableId)) {
        setActiveTableId(urlTableId);
        return;
      }

      if (!activeTableId && mapped.length > 0) {
        setActiveTableId(mapped[0].id);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load tables");
    } finally {
      setTablesLoading(false);
    }
  };

  // ---------------- Categories Dishes API ----------------

  const fetchCategories = async () => {
    try {
      const res = await API("GET", URL_PATH.GetCategories);

      const data = res?.data || [];

      setCategories(
        data.map((c: any) => ({
          id: c._id,
          name: c.name,
        })),
      );

      if (!activeCategoryId && data.length > 0) {
        setActiveCategoryId(data[0]._id);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load categories");
    }
  };

  const fetchDishes = async () => {
    setMenuLoading(true);
    try {
      const res = await API("GET", URL_PATH.GetDishes);

      const data = res?.data || [];

      setItems(
        data
          .filter((d: any) => d.isAvailable !== false)
          .map((d: any) => ({
            id: d._id,
            name: d.name,
            price: d.price,
            categoryId: d.categoryId?._id || d.categoryId,
          })),
      );
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load dishes");
    } finally {
      setMenuLoading(false);
    }
  };

  // ---------------- Payment ----------------

  const payBill = async () => {
    if (!activeOrderId) return toast.error("No active order found");

    try {
      await API("PATCH", URL_PATH.PayOrder(activeOrderId), { paymentMode });

      toast.success("Payment done ✅");
      setIsCustomerModalOpen(false);

      await fetchTables();
      await loadActiveOrder(activeTableId); // refresh cart
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to pay");
    }
  };

  // ---------------- Load active order for selected table ----------------
  const loadActiveOrder = async (tableId: string) => {
    try {
      const res = await API("GET", URL_PATH.ActiveOrder(tableId));

      // ✅ API() returns { success, data }
      const order = res?.data; // <-- this is the order object (or null);
      setActiveOrderId(order?._id || "");
      setCustomerName(order?.customerName || "");
      setCustomerPhone(order?.customerPhone || "");

      setIsCustomerSaved(!!(order?.customerName && order?.customerPhone));

      const loadedCart: CartItem[] = (order?.items || []).map((i: any) => ({
        item: {
          id: i.dishId,
          name: i.name,
          price: i.price ?? 0,
          categoryId: "", // not needed for cart
        },
        qty: i.qty ?? 1,
      }));

      setCartByTable((prev) => ({
        ...prev,
        [tableId]: loadedCart,
      }));
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load active order");
    }
  };

  // ✅ load tables once on page mount
  // ✅ when table changes -> load its active order
  useEffect(() => {
    if (!activeTableId) return;
    loadActiveOrder(activeTableId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTableId]);

  // ---------------- Filter items by category + search ----------------

  const visibleItems = useMemo(() => {
    const byCategory = items.filter((i) => i.categoryId === activeCategoryId);
    const q = search.trim().toLowerCase();
    if (!q) return byCategory;
    return byCategory.filter((i) => i.name.toLowerCase().includes(q));
  }, [items, activeCategoryId, search]);

  // ---------------- Cart actions ----------------

  const addToCart = (item: MenuItem) => {
    if (!activeTableId) return;

    setCartByTable((prev) => {
      const current = prev[activeTableId] || [];

      const idx = current.findIndex((x) => x.item.id === item.id);

      let updated: CartItem[];

      if (idx >= 0) {
        updated = [...current];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + 1 };
      } else {
        updated = [...current, { item, qty: 1 }];
      }

      return { ...prev, [activeTableId]: updated };
    });
  };

  const decQty = (id: string) => {
    if (!activeTableId) return;

    setCartByTable((prev) => {
      const current = prev[activeTableId] || [];
      const idx = current.findIndex((x) => x.item.id === id);
      if (idx < 0) return prev;

      const copy = [...current];
      const nextQty = copy[idx].qty - 1;

      const updated =
        nextQty <= 0
          ? copy.filter((x) => x.item.id !== id)
          : copy.map((x) => (x.item.id === id ? { ...x, qty: nextQty } : x));

      return { ...prev, [activeTableId]: updated };
    });
  };

  const total = useMemo(
    () => cart.reduce((sum, c) => sum + c.qty * c.item.price, 0),
    [cart],
  );

// ---------------- Place Order ----------------
const placeOrder = async () => {
  if (!activeTableId) return toast.warning("Select a table first");
  if (cart.length === 0) return toast.error("Cart is empty");

  try {
    // Determine if this is a counter order (admin) or QR order (customer)
    // Since this is the admin dashboard, ALL orders placed here are "counter" orders
    const orderSource = "counter"; // 👈 IMPORTANT: Set this for admin dashboard

    await API("POST", URL_PATH.PlaceOrder, {
      tableId: activeTableId,
      customerName: customerName?.trim() || "",
      customerPhone: customerPhone?.trim() || "",
      items: cart.map((c) => ({
        dishId: c.item.id,
        qty: c.qty,
        name: c.item.name,
        price: c.item.price,
      })),
      source: orderSource, // 👈 ADD THIS: "counter" for admin orders
    });

    toast.success("Order placed ✅");

    setIsCustomerModalOpen(false);

    // optional reset
    setCustomerName("");
    setCustomerPhone("");

    await fetchTables();
    await loadActiveOrder(activeTableId); // Refresh the active order
  } catch (err: any) {
    toast.error(err?.response?.data?.message || "Failed to place order");
  }
};


  // ✅ load tables once on page mount
  useEffect(() => {
    fetchTables();
    fetchCategories();
    fetchDishes();
  }, []);

  // ---------------- UI ----------------

  return (
    <>
<ToastContainer position="top-right" autoClose={2500} />
      {/* Tables row */}
      <div
        className="rounded-2xl border p-3 flex flex-wrap gap-2"
        style={{ backgroundColor: colors.white, borderColor: colors.border }}
      >
        {tablesLoading ? (
          <div
            className="text-sm font-semibold"
            style={{ color: colors.textMuted }}
          >
            Loading tables...
          </div>
        ) : tables.length === 0 ? (
          <div
            className="text-sm font-semibold"
            style={{ color: colors.textMuted }}
          >
            No tables found. Create tables from Table Management.
          </div>
        ) : (
          tables.map((t) => {
            const isActive = t.id === activeTableId;

            return (
              <button
                key={t.id}
                onClick={() => setActiveTableId(t.id)}
                className="h-10 px-4 rounded-xl text-sm font-extrabold border transition"
                style={{
                  borderColor: isActive ? colors.primary : colors.border,
                  backgroundColor: isActive
                    ? `${colors.primary}18`
                    : t.occupied
                      ? `${colors.success ?? "#22C55E"}22`
                      : colors.cardSoft,
                  color: t.occupied
                    ? (colors.success ?? "#16A34A")
                    : colors.textPrimary,
                }}
                title={t.occupied ? "Occupied" : "Free"}
              >
                {t.label}
              </button>
            );
          })
        )}
      </div>

      {/* Search + Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        {/* Left: Categories + Items */}
        <div className="lg:col-span-2 space-y-3">
          {/* Search */}
          <div
            className="flex items-center gap-2 rounded-2xl border px-4 py-3"
            style={{
              backgroundColor: colors.white,
              borderColor: colors.border,
            }}
          >
            <FiSearch style={{ color: colors.textMuted }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search menu item..."
              className="w-full outline-none text-sm font-semibold"
              style={{ color: colors.textPrimary }}
            />
          </div>

          {/* Categories grid */}
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const active = c.id === activeCategoryId;
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveCategoryId(c.id)}
                  className="h-10 px-4 rounded-xl text-sm font-extrabold border"
                  style={{
                    backgroundColor: active ? colors.primary : colors.white,
                    color: active ? colors.white : colors.textPrimary,
                    borderColor: active ? colors.primary : colors.border,
                  }}
                >
                  {c.name}
                </button>
              );
            })}
          </div>

          {/* Items list */}
          <div
            className="rounded-2xl border p-3"
            style={{
              backgroundColor: colors.white,
              borderColor: colors.border,
            }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {visibleItems.map((it) => (
                <button
                  key={it.id}
                  onClick={() => addToCart(it)}
                  className="rounded-2xl border p-4 text-left hover:opacity-95 transition"
                  style={{
                    borderColor: colors.border,
                    backgroundColor: colors.cardSoft,
                  }}
                >
                  <div
                    className="text-sm font-extrabold"
                    style={{ color: colors.textPrimary }}
                  >
                    {it.name}
                  </div>
                  <div
                    className="mt-1 text-xs font-semibold"
                    style={{ color: colors.textMuted }}
                  >
                    ₹ {it.price}
                  </div>
                  <div
                    className="mt-3 text-xs font-bold"
                    style={{ color: colors.primary }}
                  >
                    + Add
                  </div>
                </button>
              ))}
            </div>

            {visibleItems.length === 0 && (
              <div
                className="py-6 text-sm font-semibold text-center"
                style={{ color: colors.textMuted }}
              >
                No items found.
              </div>
            )}
          </div>
        </div>

        {/* Right: Cart */}
        <div
          className="rounded-2xl border p-4 h-fit"
          style={{ backgroundColor: colors.white, borderColor: colors.border }}
        >
          <div
            className="text-sm font-extrabold"
            style={{ color: colors.textPrimary }}
          >
            Cart
          </div>
          <div className="mt-1 flex items-center justify-between">
            <div
              className="text-xs font-semibold"
              style={{ color: colors.textMuted }}
            >
              Table:{" "}
              <span style={{ color: colors.textPrimary }}>
                {tables.find((t) => t.id === activeTableId)?.label ?? "-"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsCustomerModalOpen(true)}
              className="h-8 w-8 rounded-xl border flex items-center justify-center"
              style={{
                borderColor: colors.border,
                backgroundColor: colors.cardSoft,
                color: colors.textPrimary,
              }}
              title="Add customer details"
            >
              <FiUserPlus size={16} />
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {cart.map((c) => (
              <div
                key={c.item.id}
                className="rounded-xl border px-3 py-2 flex items-center justify-between"
                style={{
                  borderColor: colors.border,
                  backgroundColor: colors.cardSoft,
                }}
              >
                <div>
                  <div
                    className="text-sm font-bold"
                    style={{ color: colors.textPrimary }}
                  >
                    {c.item.name}
                  </div>
                  <div
                    className="text-xs font-semibold"
                    style={{ color: colors.textMuted }}
                  >
                    ₹ {c.item.price} × {c.qty}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => decQty(c.item.id)}
                    className="h-8 w-8 rounded-xl font-extrabold border"
                    style={{
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    }}
                  >
                    −
                  </button>
                  <button
                    onClick={() => addToCart(c.item)}
                    className="h-8 w-8 rounded-xl font-extrabold"
                    style={{
                      backgroundColor: colors.primary,
                      color: colors.white,
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}

            {cart.length === 0 && (
              <div
                className="py-6 text-sm font-semibold text-center"
                style={{ color: colors.textMuted }}
              >
                Cart is empty.
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div
              className="text-sm font-extrabold"
              style={{ color: colors.textPrimary }}
            >
              Total
            </div>
            <div
              className="text-sm font-extrabold"
              style={{ color: colors.textPrimary }}
            >
              ₹ {total}
            </div>
          </div>

          <button
            onClick={() => {
              if (mode === "checkout") setIsCustomerModalOpen(true);
              else placeOrder(); // edit mode = save cart
            }}
            className="mt-4 w-full h-11 rounded-2xl text-sm font-extrabold"
            style={{ backgroundColor: colors.primary, color: colors.white }}
          >
            {mode === "checkout" ? "Checkout" : "Save"}
          </button>
        </div>
      </div>
      {isCustomerModalOpen && (
        <div className="fixed inset-0 bg-black/30 flex justify-center items-center z-50">
          <div
            className="w-full max-w-md rounded-xl p-6"
            style={{ backgroundColor: colors.white }}
          >
            <h2 className="text-lg font-extrabold mb-4">Customer Details</h2>

            <input
              placeholder="Customer Name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full mb-3 px-4 py-2 rounded-lg border"
            />

            <input
              placeholder="Phone Number"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full mb-4 px-4 py-2 rounded-lg border"
            />

            <div className="mb-4">
              <div
                className="text-sm font-semibold mb-2"
                style={{ color: colors.textPrimary }}
              >
                Payment Mode
              </div>

              <div className="flex gap-4">
                {["cash", "upi", "card"].map((modeOption) => (
                  <label
                    key={modeOption}
                    className="flex items-center gap-2 text-sm font-semibold cursor-pointer"
                    style={{ color: colors.textPrimary }}
                  >
                    <input
                      type="radio"
                      name="paymentMode"
                      value={modeOption}
                      checked={paymentMode === modeOption}
                      onChange={() =>
                        setPaymentMode(modeOption as "cash" | "upi" | "card")
                      }
                      style={{ accentColor: colors.primary }}
                    />
                    {modeOption.toUpperCase()}
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsCustomerModalOpen(false)}
                className="px-4 py-2 rounded-lg border"
              >
                Cancel
              </button>

              <button
                onClick={async () => {
                  try {
                    await API(
                      "PATCH",
                      URL_PATH.UpdateActiveOrderCustomer(activeTableId),
                      {
                        customerName: customerName?.trim() || "",
                        customerPhone: customerPhone?.trim() || "",
                      },
                    );
                   
                    toast.success("Customer details saved ✅");
                    setIsCustomerSaved(true);
                  } catch (err: any) {
                    toast.error(
                      err?.response?.data?.message || "Failed to save details",
                    );
                  }
                }}
                className="px-4 py-2 rounded-lg text-white"
                style={{ backgroundColor: colors.primary }}
              >
                Save
              </button>

{isCustomerSaved && (
  <button
    onClick={payBill}
    className="px-4 py-2 rounded-lg text-white"
    style={{ backgroundColor: colors.success ?? colors.primary }}
  >
    Pay Now
  </button>
)}

            </div>
          </div>
        </div>
      )}
    </>
  );
}
