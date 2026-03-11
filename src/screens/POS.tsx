"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { colors } from "../common/Colors";
import {
  FiSearch,
  FiUserPlus,
  FiShoppingCart,
  FiChevronRight,
  FiX,
  FiPlus,
  FiMinus,
  FiRefreshCw,
} from "react-icons/fi";
import { MdTableRestaurant } from "react-icons/md";
import API, { URL_PATH, FILE_BASE_URL } from "../common/API";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Lottie from "lottie-react";
import cartAnim from "../assets/lottie/empty-cart.json";

// ---------------- Types ----------------
type ApiTable = { _id: string; tableNumber: string; occupied: boolean };
type Table = { id: string; label: string; occupied: boolean };
type Category = { id: string; name: string };
type MenuItem = {
  id: string;
  name: string;
  price: number;
  categoryId: string;
  image?: string;
};
type CartItem = { item: MenuItem; qty: number };

// Emoji fallback per category name
const categoryEmoji: Record<string, string> = {
  breakfast: "🍳",
  lunch: "🍱",
  dinner: "🌙",
  beverages: "☕",
  drinks: "🥤",
  snacks: "🍟",
  desserts: "🍰",
  starters: "🥗",
  biryani: "🍛",
  default: "🍽",
};

function getCategoryEmoji(name: string) {
  const lower = name.toLowerCase();
  for (const [key, emoji] of Object.entries(categoryEmoji)) {
    if (lower.includes(key)) return emoji;
  }
  return categoryEmoji.default;
}

export default function Dashboard() {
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
  const mode = searchParams.get("mode") || "edit";

  const [activeOrderId, setActiveOrderId] = useState<string>("");
  const [paymentMode, setPaymentMode] = useState<"cash" | "upi" | "card">(
    "cash",
  );
  const [search, setSearch] = useState("");
  const [cartByTable, setCartByTable] = useState<Record<string, CartItem[]>>(
    {},
  );

  const cart = cartByTable[activeTableId] || [];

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
      if (!activeTableId && mapped.length > 0) setActiveTableId(mapped[0].id);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load tables");
    } finally {
      setTablesLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await API("GET", URL_PATH.GetCategories);
      const data = res?.data || [];
      setCategories(data.map((c: any) => ({ id: c._id, name: c.name })));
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
            image: d.image ? `${FILE_BASE_URL}${d.image}` : "",
          })),
      );
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load dishes");
    } finally {
      setMenuLoading(false);
    }
  };

  const loadActiveOrder = async (tableId: string) => {
    try {
      const res = await API("GET", URL_PATH.ActiveOrder(tableId));
      const order = res?.data;
      setActiveOrderId(order?._id || "");
      setCustomerName(order?.customerName || "");
      setCustomerPhone(order?.customerPhone || "");
      setIsCustomerSaved(!!(order?.customerName && order?.customerPhone));

      const loadedCart: CartItem[] = (order?.items || []).map((i: any) => ({
        item: {
          id: i.dishId,
          name: i.name,
          price: i.price ?? 0,
          categoryId: "",
        },
        qty: i.qty ?? 1,
      }));

      setCartByTable((prev) => ({ ...prev, [tableId]: loadedCart }));
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Failed to load active order",
      );
    }
  };

  const payBill = async () => {
    if (!activeOrderId) return toast.error("No active order found");
    try {
      await API("PATCH", URL_PATH.PayOrder(activeOrderId), { paymentMode });
      toast.success("Payment done ✅");
      setIsCustomerModalOpen(false);
      await fetchTables();
      await loadActiveOrder(activeTableId);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to pay");
    }
  };

  const placeOrder = async () => {
    if (!activeTableId) return toast.warning("Select a table first");
    if (cart.length === 0) return toast.error("Cart is empty");

    try {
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
        source: "counter",
      });

      toast.success("Order placed ✅");
      setIsCustomerModalOpen(false);
      setCustomerName("");
      setCustomerPhone("");
      await fetchTables();
      await loadActiveOrder(activeTableId);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to place order");
    }
  };

  useEffect(() => {
    fetchTables();
    fetchCategories();
    fetchDishes();
  }, []);

  useEffect(() => {
    if (!activeTableId) return;
    loadActiveOrder(activeTableId);
  }, [activeTableId]);

  const visibleItems = useMemo(() => {
    const byCategory = items.filter((i) => i.categoryId === activeCategoryId);
    const q = search.trim().toLowerCase();
    if (!q) return byCategory;
    return byCategory.filter((i) => i.name.toLowerCase().includes(q));
  }, [items, activeCategoryId, search]);

  const addToCart = (item: MenuItem) => {
    if (!activeTableId) return;

    setCartByTable((prev) => {
      const current = prev[activeTableId] || [];
      const idx = current.findIndex((x) => x.item.id === item.id);

      const updated =
        idx >= 0
          ? current.map((x, i) => (i === idx ? { ...x, qty: x.qty + 1 } : x))
          : [...current, { item, qty: 1 }];

      return { ...prev, [activeTableId]: updated };
    });
  };

  const decQty = (id: string) => {
    if (!activeTableId) return;

    setCartByTable((prev) => {
      const current = prev[activeTableId] || [];
      const updated = current
        .map((x) => (x.item.id === id ? { ...x, qty: x.qty - 1 } : x))
        .filter((x) => x.qty > 0);

      return { ...prev, [activeTableId]: updated };
    });
  };

  const total = useMemo(
    () => cart.reduce((sum, c) => sum + c.qty * c.item.price, 0),
    [cart],
  );

  const activeTable = tables.find((t) => t.id === activeTableId);

  return (
    <>
      <ToastContainer position="top-center" autoClose={2500} />

      <div className="h-auto xl:h-full min-h-0 flex flex-col xl:flex-row gap-4 xl:overflow-hidden">
        {/* LEFT SIDE */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col gap-4 overflow-visible xl:overflow-hidden pb-[88px] xl:pb-0">
          {/* Tables */}
          <div
            className="rounded-2xl p-3 shrink-0"
            style={{
              backgroundColor: colors.white,
              border: `1px solid ${colors.border}`,
            }}
          >
            <div className="flex items-center justify-between mb-2 px-1">
              <div className="flex items-center gap-2">
                <MdTableRestaurant
                  size={16}
                  style={{ color: colors.primary }}
                />
                <span
                  className="text-sm font-bold"
                  style={{ color: colors.textPrimary }}
                >
                  Tables
                </span>
              </div>

              <button
                onClick={fetchTables}
                className="p-1 rounded-lg transition"
                style={{ color: colors.textMuted }}
                title="Refresh tables"
              >
                <FiRefreshCw size={14} />
              </button>
            </div>

            {tablesLoading ? (
              <p
                className="text-xs py-2 px-1"
                style={{ color: colors.textMuted }}
              >
                Loading…
              </p>
            ) : tables.length === 0 ? (
              <p
                className="text-xs py-2 px-1"
                style={{ color: colors.textMuted }}
              >
                No tables found. Create tables from Table Management.
              </p>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 xl:flex xl:flex-wrap gap-2">
                {tables.map((t) => {
                  const isActive = t.id === activeTableId;

                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveTableId(t.id)}
                      className="relative h-11 min-w-[52px] px-3 rounded-xl text-sm font-bold transition-all"
                      style={{
                        backgroundColor: isActive
                          ? colors.primary
                          : t.occupied
                            ? colors.occupiedBg
                            : colors.cardSoft,
                        color: isActive
                          ? colors.white
                          : t.occupied
                            ? colors.occupiedText
                            : colors.textPrimary,
                        border: `2px solid ${
                          isActive
                            ? colors.primary
                            : t.occupied
                              ? colors.occupiedBorder
                              : colors.border
                        }`,
                      }}
                    >
                      {t.label}
                      {t.occupied && (
                        <span
                          className="absolute -top-1 -right-1 h-2 w-2 rounded-full"
                          style={{ backgroundColor: colors.occupiedDot }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex items-center gap-4 mt-3 px-1 flex-wrap">
              <div className="flex items-center gap-1.5">
                <div
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{
                    backgroundColor: colors.cardSoft,
                    border: `1px solid ${colors.border}`,
                  }}
                />
                <span className="text-xs" style={{ color: colors.textMuted }}>
                  Free
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <div
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{
                    backgroundColor: "#FEF3C7",
                    border: "1px solid #FCD34D",
                  }}
                />
                <span className="text-xs" style={{ color: colors.textMuted }}>
                  Occupied
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <div
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: colors.primary }}
                />
                <span className="text-xs" style={{ color: colors.textMuted }}>
                  Selected
                </span>
              </div>
            </div>
          </div>

          {/* Search */}
          <div
            className="flex items-center gap-2 rounded-2xl px-3 py-2 sm:px-4 sm:py-3 shrink-0"
            style={{
              backgroundColor: colors.white,
              border: `1px solid ${colors.border}`,
            }}
          >
            <FiSearch
              size={16}
              style={{ color: colors.textMuted, flexShrink: 0 }}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search menu item…"
              className="flex-1 outline-none text-sm font-semibold bg-transparent"
              style={{ color: colors.textPrimary }}
            />
            {search && (
              <button onClick={() => setSearch("")}>
                <FiX size={14} style={{ color: colors.textMuted }} />
              </button>
            )}
          </div>

          {/* Categories */}
          <div
            className="rounded-2xl p-3 shrink-0"
            style={{
              backgroundColor: colors.white,
              border: `1px solid ${colors.border}`,
            }}
          >
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 2xl:grid-cols-10 gap-3">
              {categories.map((c) => {
                const active = c.id === activeCategoryId;

                return (
                  <button
                    key={c.id}
                    onClick={() => setActiveCategoryId(c.id)}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-2xl p-2 sm:p-3 aspect-square text-center transition-all"
                    style={{
                      backgroundColor: active ? colors.primary : colors.white,
                      border: `2px solid ${active ? colors.primary : colors.border}`,
                      color: active ? colors.white : colors.textPrimary,
                    }}
                  >
                    <span className="text-2xl leading-none">
                      {getCategoryEmoji(c.name)}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-bold leading-tight line-clamp-2">
                      {c.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Items scroll area */}
          <div
            className="flex-none xl:flex-1 min-h-0 rounded-2xl p-3 overflow-visible xl:overflow-y-auto"
            style={{
              backgroundColor: colors.white,
              border: `1px solid ${colors.border}`,
            }}
          >
            {menuLoading ? (
              <div
                className="py-8 text-center text-sm"
                style={{ color: colors.textMuted }}
              >
                Loading menu…
              </div>
            ) : visibleItems.length === 0 ? (
              <div
                className="py-8 text-center text-sm"
                style={{ color: colors.textMuted }}
              >
                No items found.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3">
                {visibleItems.map((it) => {
                  const cartEntry = cart.find((c) => c.item.id === it.id);

                  return (
                    <div
                      key={it.id}
                      className="rounded-2xl border flex flex-col overflow-hidden transition-all"
                      style={{
                        borderColor: cartEntry ? colors.primary : colors.border,
                        backgroundColor: colors.cardSoft,
                      }}
                    >
                      <div
                        className="w-full aspect-square overflow-hidden"
                        style={{ backgroundColor: colors.cardSoft }}
                      >
                        <img
                          src={it.image || "/foodimage.jpg"}
                          alt={it.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>

                      <div className="p-3 flex flex-col gap-2">
                        <div
                          className="text-sm font-bold leading-tight line-clamp-2"
                          style={{ color: colors.textPrimary }}
                        >
                          {it.name}
                        </div>

                        <div
                          className="text-xs font-semibold"
                          style={{ color: colors.textMuted }}
                        >
                          ₹ {it.price}
                        </div>

                        {cartEntry ? (
                          <div className="flex items-center justify-between mt-1">
                            <button
                              onClick={() => decQty(it.id)}
                              className="h-8 w-8 rounded-lg flex items-center justify-center font-bold border"
                              style={{
                                borderColor: colors.border,
                                color: colors.textPrimary,
                              }}
                            >
                              <FiMinus size={12} />
                            </button>

                            <span
                              className="text-sm font-extrabold"
                              style={{ color: colors.primary }}
                            >
                              {cartEntry.qty}
                            </span>

                            <button
                              onClick={() => addToCart(it)}
                              className="h-8 w-8 rounded-lg flex items-center justify-center font-bold"
                              style={{
                                backgroundColor: colors.primary,
                                color: colors.white,
                              }}
                            >
                              <FiPlus size={12} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(it)}
                            className="mt-1 w-full rounded-lg py-2 text-xs font-bold transition"
                            style={{
                              backgroundColor: colors.primary,
                              color: colors.white,
                            }}
                          >
                            + Add
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT CART */}
        <div
          className="
            fixed left-0 right-0 bottom-0 z-30
            xl:static xl:z-auto
            xl:w-[360px] xl:shrink-0
            bg-white
            rounded-t-3xl xl:rounded-2xl
            xl:h-full
            flex flex-col
            shadow-2xl xl:shadow-none
          "
          style={{
            backgroundColor: colors.white,
            border: `1px solid ${colors.border}`,
          }}
        >
          <div
            className="px-4 py-3 flex items-center justify-between shrink-0 rounded-t-3xl xl:rounded-t-2xl"
            style={{
              borderBottom: `1px solid ${colors.border}`,
              backgroundColor: colors.primary,
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <FiShoppingCart size={16} color="white" />
              <span className="text-sm font-extrabold text-white truncate">
                {activeTable ? `Table ${activeTable.label}` : "Cart"}
              </span>
            </div>

            <button
              onClick={() => setIsCustomerModalOpen(true)}
              className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0"
              style={{
                backgroundColor: "rgba(255,255,255,0.2)",
                color: "white",
              }}
              title="Add customer"
            >
              <FiUserPlus size={14} />
            </button>
          </div>

          {customerName && (
            <div
              className="px-4 py-2 flex items-center justify-between text-xs shrink-0 gap-2"
              style={{
                backgroundColor: "#F0FDF4",
                borderBottom: `1px solid ${colors.border}`,
                color: colors.success,
              }}
            >
              <span className="font-semibold truncate">👤 {customerName}</span>
              {customerPhone && (
                <span className="truncate" style={{ color: colors.textMuted }}>
                  📞 {customerPhone}
                </span>
              )}
            </div>
          )}

          {/* mobile compact cart */}
          <div className="xl:hidden px-4 py-3 shrink-0">
            {cart.length === 0 ? (
              <p className="text-xs" style={{ color: colors.textMuted }}>
                Cart is empty
              </p>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className="text-sm font-bold"
                    style={{ color: colors.textPrimary }}
                  >
                    {cart.reduce((s, c) => s + c.qty, 0)} items
                  </p>
                  <p className="text-xs" style={{ color: colors.textMuted }}>
                    Total ₹ {total}
                  </p>
                </div>

                <button
                  onClick={() => {
                    if (mode === "checkout") setIsCustomerModalOpen(true);
                    else placeOrder();
                  }}
                  className="h-10 px-4 rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 transition"
                  style={{
                    backgroundColor:
                      cart.length === 0 ? colors.cardSoft : colors.primary,
                    color: cart.length === 0 ? colors.textMuted : colors.white,
                    cursor: cart.length === 0 ? "not-allowed" : "pointer",
                  }}
                  disabled={cart.length === 0}
                >
                  {mode === "checkout" ? "Checkout" : "Place Order"}
                  <FiChevronRight size={16} />
                </button>
              </div>
            )}
          </div>

          {/* desktop full cart */}
          <div className="hidden xl:flex flex-1 min-h-0 flex-col">
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 py-10">
                  <div className="w-40 h-40 opacity-80">
                    <Lottie animationData={cartAnim} loop={true} />
                  </div>

                  <p
                    className="text-sm font-semibold text-center"
                    style={{ color: colors.textMuted }}
                  >
                    Cart is empty.
                    <br />
                    <span className="text-xs">Add items from the menu</span>
                  </p>
                </div>
              ) : (
                cart.map((c) => (
                  <div
                    key={c.item.id}
                    className="rounded-xl p-3 flex items-start justify-between"
                    style={{
                      backgroundColor: colors.cardSoft,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <div className="flex-1 min-w-0 mr-2">
                      <p
                        className="text-xs font-bold truncate"
                        style={{ color: colors.textPrimary }}
                      >
                        {c.item.name}
                      </p>
                      <p
                        className="text-xs mt-0.5"
                        style={{ color: colors.textMuted }}
                      >
                        ₹{c.item.price} × {c.qty} ={" "}
                        <span
                          style={{
                            color: colors.primary,
                            fontWeight: 700,
                          }}
                        >
                          ₹{c.item.price * c.qty}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => decQty(c.item.id)}
                        className="h-6 w-6 rounded-lg flex items-center justify-center border text-xs"
                        style={{
                          borderColor: colors.border,
                          color: colors.textPrimary,
                        }}
                      >
                        <FiMinus size={10} />
                      </button>

                      <span
                        className="text-xs font-extrabold w-5 text-center"
                        style={{ color: colors.textPrimary }}
                      >
                        {c.qty}
                      </span>

                      <button
                        onClick={() => addToCart(c.item)}
                        className="h-6 w-6 rounded-lg flex items-center justify-center text-xs"
                        style={{
                          backgroundColor: colors.primary,
                          color: colors.white,
                        }}
                      >
                        <FiPlus size={10} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div
                className="px-4 py-3 shrink-0 space-y-1"
                style={{ borderTop: `1px solid ${colors.border}` }}
              >
                <div
                  className="flex justify-between text-xs"
                  style={{ color: colors.textMuted }}
                >
                  <span>
                    {cart.length} item{cart.length > 1 ? "s" : ""}
                  </span>
                  <span>{cart.reduce((s, c) => s + c.qty, 0)} qty</span>
                </div>

                <div
                  className="flex justify-between text-sm font-extrabold"
                  style={{ color: colors.textPrimary }}
                >
                  <span>Total</span>
                  <span style={{ color: colors.primary }}>₹ {total}</span>
                </div>
              </div>
            )}

            <div className="px-4 pb-4 shrink-0">
              <button
                onClick={() => {
                  if (mode === "checkout") setIsCustomerModalOpen(true);
                  else placeOrder();
                }}
                className="w-full h-11 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 transition"
                style={{
                  backgroundColor:
                    cart.length === 0 ? colors.cardSoft : colors.primary,
                  color: cart.length === 0 ? colors.textMuted : colors.white,
                  cursor: cart.length === 0 ? "not-allowed" : "pointer",
                }}
                disabled={cart.length === 0}
              >
                {mode === "checkout" ? (
                  <>
                    Checkout <FiChevronRight size={16} />
                  </>
                ) : (
                  <>
                    Place Order <FiChevronRight size={16} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isCustomerModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
          <div
            className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto"
            style={{ backgroundColor: colors.white }}
          >
            <div
              className="px-5 py-4 flex items-center justify-between"
              style={{ backgroundColor: colors.primary }}
            >
              <h2 className="text-base font-extrabold text-white">
                Customer Details
              </h2>

              <button
                onClick={() => setIsCustomerModalOpen(false)}
                className="h-7 w-7 rounded-lg flex items-center justify-center"
                style={{
                  backgroundColor: "rgba(255,255,255,0.2)",
                  color: colors.white,
                }}
              >
                <FiX size={14} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <input
                placeholder="Customer Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold outline-none"
                style={{
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary,
                }}
              />

              <input
                placeholder="Phone Number"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold outline-none"
                style={{
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary,
                }}
              />

              <div>
                <p
                  className="text-xs font-bold mb-2"
                  style={{ color: colors.textMuted }}
                >
                  PAYMENT MODE
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {(["cash", "upi", "card"] as const).map((modeOption) => (
                    <button
                      key={modeOption}
                      onClick={() => setPaymentMode(modeOption)}
                      className="py-2 rounded-xl text-sm font-bold border transition"
                      style={{
                        backgroundColor:
                          paymentMode === modeOption
                            ? colors.primary
                            : colors.cardSoft,
                        color:
                          paymentMode === modeOption
                            ? colors.white
                            : colors.textPrimary,
                        borderColor:
                          paymentMode === modeOption
                            ? colors.primary
                            : colors.border,
                      }}
                    >
                      {modeOption === "cash"
                        ? "💵"
                        : modeOption === "upi"
                          ? "📲"
                          : "💳"}
                      <br />
                      <span className="text-xs">
                        {modeOption.toUpperCase()}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-1">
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
                        err?.response?.data?.message ||
                          "Failed to save details",
                      );
                    }
                  }}
                  className="flex-1 h-10 rounded-xl text-sm font-bold"
                  style={{
                    backgroundColor: colors.primary,
                    color: colors.white,
                  }}
                >
                  Save
                </button>

                {isCustomerSaved && (
                  <button
                    onClick={payBill}
                    className="flex-1 h-10 rounded-xl text-sm font-bold"
                    style={{
                      backgroundColor: colors.success,
                      color: colors.white,
                    }}
                  >
                    Pay Now ✓
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
