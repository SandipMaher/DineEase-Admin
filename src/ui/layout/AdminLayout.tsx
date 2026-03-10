"use client";

import React, { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { colors } from "../../common/Colors";
import {
  FiGrid,
  FiList,
  FiBarChart2,
  FiLogOut,
  FiCalendar,
  FiShoppingBag,
  FiSettings,
  FiCode,
} from "react-icons/fi";
import { MdTableRestaurant } from "react-icons/md";
import API, { URL_PATH } from "../../common/API";

export default function AdminLayout() {
  const nav = useNavigate();
  const location = useLocation();
  const [restaurantName, setRestaurantName] = useState("");
  const [city, setCity] = useState("");
  const [logo, setLogo] = useState("");

  const navItems = [
    { label: "POS", icon: <FiGrid size={16} />, path: "/admin/dashboard" },
    { label: "Dashboard", icon: <FiBarChart2 size={16} />, path: "/admin/analytics" },
    { label: "Menu Management", icon: <FiList size={16} />, path: "/admin/menu" },
    { label: "Table Management", icon: <MdTableRestaurant size={16} />, path: "/admin/tables" },
    { label: "Order Management", icon: <FiShoppingBag size={16} />, path: "/admin/Orders" },
    { label: "History", icon: <FiCalendar size={16} />, path: "/admin/history" },
  ];

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        const res: any = await API("GET", URL_PATH.GetAdminProfile);
        const data = res?.admin || res?.data;
        setRestaurantName(data.restroname);
        setCity(data.city);
        setLogo(data.logo);
      } catch (err) {
        console.error("Failed to fetch restaurant", err);
      }
    };
    fetchRestaurant();
  }, []);

  return (
    <div
      className="h-screen overflow-hidden flex"
      style={{ backgroundColor: colors.background, fontFamily: "'Inter', sans-serif" }}
    >
      {/* ── Sidebar ── */}
      <aside
        className="hidden md:flex w-[220px] shrink-0 flex-col h-full"
        style={{
          backgroundColor: colors.white,
          borderRight: `1px solid ${colors.border}`,
        }}
      >
        {/* Logo / Restaurant */}
        <div
          className="px-5 py-5 flex items-center gap-3"
          style={{ borderBottom: `1px solid ${colors.border}` }}
        >
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
            style={{ backgroundColor: colors.primary }}
          >
            {logo ? (
              <img src={logo} alt="logo" className="h-full w-full object-cover" />
            ) : (
              <span className="text-xl">🍽</span>
            )}
          </div>
          <div className="overflow-hidden">
            <p
              className="text-sm font-bold truncate"
              style={{ color: colors.textPrimary }}
            >
              {restaurantName || "Restaurant"}
            </p>
            {city && (
              <p className="text-xs truncate" style={{ color: colors.textMuted }}>
                {city}
              </p>
            )}
          </div>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
          {navItems.map((it) => {
            const active = location.pathname === it.path;
            return (
              <button
                key={it.path}
                onClick={() => nav(it.path)}
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all"
                style={{
                  backgroundColor: active ? colors.primary : "transparent",
                  color: active ? colors.white : colors.textPrimary,
                }}
                onMouseEnter={(e) => {
                  if (!active) (e.currentTarget as HTMLButtonElement).style.backgroundColor = colors.cardSoft;
                }}
                onMouseLeave={(e) => {
                  if (!active) (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
                }}
              >
                <span style={{ opacity: active ? 1 : 0.6 }}>{it.icon}</span>
                {it.label}
              </button>
            );
          })}
        </nav>

        {/* Credits / Bottom */}
        <div
          className="px-3 py-4"
          style={{ borderTop: `1px solid ${colors.border}` }}
        >
          <button
            onClick={() => {
              localStorage.removeItem("admin_token");
              nav("/admin/login");
            }}
            className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all"
            style={{ color: colors.danger, backgroundColor: "transparent" }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.backgroundColor = "#FEE2E2")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent")
            }
          >
            <FiLogOut size={16} />
            Log Out
          </button>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header
          className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5"
          style={{
            backgroundColor: colors.white,
            borderBottom: `1px solid ${colors.border}`,
          }}
        >
          <h2
            className="text-base font-bold"
            style={{ color: colors.textPrimary }}
          >
            {navItems.find((n) => n.path === location.pathname)?.label ?? "Admin"}
          </h2>

          <button
            onClick={() => {
              localStorage.removeItem("admin_token");
              nav("/admin/login");
            }}
            className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold border transition"
            style={{
              color: colors.danger,
              borderColor: colors.border,
              backgroundColor: colors.cardSoft,
            }}
          >
            <FiLogOut size={14} />
            Log Out
          </button>
        </header>

        {/* Page content */}
        <main
          className="flex-1 overflow-y-auto"
          style={{ backgroundColor: colors.background }}
        >
          {/* Mobile Bottom Navigation */}
<div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t flex justify-around py-2">
  {navItems.slice(0,5).map((it) => {
    const active = location.pathname === it.path;

    return (
      <button
        key={it.path}
        onClick={() => nav(it.path)}
        className="flex flex-col items-center text-xs"
        style={{
          color: active ? colors.primary : colors.textMuted,
        }}
      >
        {it.icon}
        {it.label}
      </button>
    );
  })}
</div>
          <div className="p-5">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}