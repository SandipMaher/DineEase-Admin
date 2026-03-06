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
  FiMapPin,
} from "react-icons/fi";
import API, { URL_PATH } from "../../common/API";

export default function AdminLayout() {
  const nav = useNavigate();
  const location = useLocation();
  const [restaurantName, setRestaurantName] = useState("");
  const [city, setCity] = useState("");
  const [logo, setLogo] = useState("");

  const navItems = [
    { label: "Dashboard", icon: <FiGrid />, path: "/admin/dashboard" },
    { label: "Analytics", icon: <FiBarChart2 />, path: "/admin/analytics" },
    { label: "Menu Management", icon: <FiList />, path: "/admin/menu" },
    { label: "Table Management ", icon: <FiList />, path: "/admin/tables" },
    { label: "Order Management ", icon: <FiList />, path: "/admin/Orders" },
    { label: "History", icon: <FiCalendar />, path: "/admin/history" },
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
      className="h-screen overflow-hidden"
      style={{ backgroundColor: colors.background }}
    >
      <div className="flex max-w-7xl mx-auto h-full py-8">
        {/* Sidebar */}
        <aside
          className="hidden md:flex w-[240px] shrink-0 flex-col rounded-3xl border-r"
          style={{ backgroundColor: colors.white, borderColor: colors.border }}
        >
          <div
            className="px-5 py-6 border-b flex items-center gap-4"
            style={{ borderColor: colors.border }}
          >
            {/* Logo */}
            <div
              className="h-12 w-12 rounded-full flex items-center justify-center font-bold text-lg"
              style={{
                backgroundColor: colors.cardSoft,
                color: colors.primary,
                border: `1px solid ${colors.border}`,
              }}
            >
              {logo ? (
                <img
                  src={logo}
                  alt="Restaurant Logo"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-[30px] font-bold h-12 w-12 rounded-full bg-yellow-500 flex items-center justify-center text-white font-bold">🍽</span>
              )}
            </div>

            {/* Restaurant Info */}
            <div className="flex flex-col leading-tight">
              <span
                className="text-base font-extrabold tracking-tight"
                style={{ color: colors.textPrimary }}
              >
                {restaurantName || "Restaurant"}
              </span>

              {/* <span
      className="text-xs flex items-center gap-1 mt-1"
      style={{ color: colors.textMuted }}
    >
      <FiMapPin size={13} />
      {city || "Location"}
    </span> */}
            </div>
          </div>
          <div className="p-3 space-y-2">
            {navItems.map((it) => {
              const active = location.pathname === it.path;
              return (
                <button
                  key={it.path}
                  onClick={() => nav(it.path)}
                  className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition"
                  style={{
                    backgroundColor: active ? colors.primary : colors.cardSoft,
                    color: active ? colors.white : colors.textPrimary,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  {it.icon}
                  {it.label}
                </button>
              );
            })}
          </div>

          <div
            className="p-4 border-t mt-auto"
            style={{ borderColor: colors.border }}
          >
            <div
              className="p-4 border-t mt-auto"
              style={{ borderColor: colors.border }}
            >
              <button
                onClick={() => {
                  localStorage.removeItem("admin_token");
                  nav("/admin/login");
                }}
                className="group w-full flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold transition"
                style={{
                  backgroundColor: colors.cardSoft,
                  color: colors.danger,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <span className="flex items-center gap-2">
                  <FiLogOut size={18} />
                  Log Out
                </span>

                <span className="opacity-0 group-hover:opacity-100 transition text-xs">
                  →
                </span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 flex flex-col">
          {/* Topbar */}
          <header
            className="border-b shrink-0 rounded-3xl"
            style={{
              backgroundColor: colors.white,
              borderColor: colors.border,
            }}
          >
            <div className="mx-auto w-full max-w-6xl px-4 py-2 flex items-center justify-between">
              <div>
                {/* <p
                  className="text-xs font-semibold"
                  style={{ color: colors.textMuted }}
                >
                  Admin 
                </p> */}
                <h2
                  className="text-lg font-extrabold"
                  style={{ color: colors.textPrimary }}
                >
                  Admin
                </h2>
              </div>

           <div
            className="p-4 border-t mt-auto"
            style={{ borderColor: colors.border }}
          >
            <div
              className="p-4 border-t mt-auto"
              style={{ borderColor: colors.border }}
            >
              <button
                onClick={() => {
                  localStorage.removeItem("admin_token");
                  nav("/admin/login");
                }}
                className="group w-full flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold transition"
                style={{
                  backgroundColor: colors.cardSoft,
                  color: colors.danger,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <span className="flex items-center gap-2">
                  <FiLogOut size={18} />
                  Log Out
                </span>

                <span className="opacity-0 group-hover:opacity-100 transition text-xs">
                  →
                </span>
              </button>
            </div>
          </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto px-4 py-6">
            <div className="w-full">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
