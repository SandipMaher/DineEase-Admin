"use client";

import React, { useEffect, useState, useRef } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { colors } from "../../common/Colors";
import {
  FiGrid,
  FiList,
  FiBarChart2,
  FiLogOut,
  FiCalendar,
  FiShoppingBag,
  FiMenu,
  FiX,FiUser, FiHelpCircle, FiKey, FiCreditCard, FiChevronDown, FiStar, 
} from "react-icons/fi";
import { MdTableRestaurant } from "react-icons/md";
import API, { URL_PATH, FILE_BASE_URL  } from "../../common/API";

export default function AdminLayout() {
  const nav = useNavigate();
  const location = useLocation();


  //=============STATES================== 
  const [restaurantName, setRestaurantName] = useState("");
  const [city, setCity] = useState("");
  const [logo, setLogo] = useState("");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { label: "POS", icon: <FiGrid size={16} />, path: "/admin/dashboard" },
    {
      label: "Dashboard",
      icon: <FiBarChart2 size={16} />,
      path: "/admin/analytics",
    },
    {
      label: "Menu Management",
      icon: <FiList size={16} />,
      path: "/admin/menu",
    },
    {
      label: "Table Management",
      icon: <MdTableRestaurant size={16} />,
      path: "/admin/tables",
    },
    {
      label: "Order Management",
      icon: <FiShoppingBag size={16} />,
      path: "/admin/Orders",
    },
    {
      label: "History",
      icon: <FiCalendar size={16} />,
      path: "/admin/history",
    },
        {
      label: "Reviews",
      icon: <FiStar size={16} />,
      path: "/admin/reviews",
    },
  ];

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
const res: any = await API("GET", URL_PATH.GetAdminProfile, undefined, {
  headers: { "Cache-Control": "no-cache" },
  params: { _t: Date.now() }, // ← cache buster
});        const data = res?.admin || res?.data;
        setRestaurantName(data?.restroname || "");
        setCity(data?.city || "");
        setLogo(data?.logo || "");
      } catch (err) {
        console.error("Failed to fetch restaurant", err);
      }
    };
    fetchRestaurant();
  }, [location.pathname]);

   // ── Close dropdown when clicking outside ─────────────────────────────────
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    nav("/admin/login");
  };

  const pageTitle =
    navItems.find((n) => n.path === location.pathname)?.label ?? "Admin";

 const profileMenuItems = [
    { label: "My Account", icon: <FiUser size={15} />, onClick: () => nav("/admin/account") },
    // { label: "My Login Details", icon: <FiKey size={15} />, onClick: () => nav("/admin/login-details") },
  ];

const logoUrl = logo || "";

const LogoAvatar = ({ size }: { size: "sm" | "md" | "lg" }) => {
    const sizeClass = size === "sm" ? "h-8 w-8" : size === "md" ? "h-10 w-10" : "h-12 w-12";
    const emojiClass = size === "sm" ? "text-sm" : "text-xl";
    return (
      <div
        className={`${sizeClass} rounded-xl flex items-center justify-center shrink-0 overflow-hidden`}
        style={{ backgroundColor: colors.primary }}
      >
        {logoUrl ? (
          <img src={logoUrl} alt="logo" className="h-full w-full " />
        ) : (
          <span className={emojiClass}>🍽</span>
        )}
      </div>
    );
  };




//================UI======================
  return (
    <div
      className="h-screen flex overflow-hidden"
      style={{
        backgroundColor: colors.background,
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex w-[230px] shrink-0 flex-col h-full"
        style={{
          backgroundColor: colors.white,
          borderRight: `1px solid ${colors.border}`,
        }}
      >
        <div
          className="px-5 py-5 flex items-center gap-3"
          style={{ borderBottom: `1px solid ${colors.border}` }}
        >
<LogoAvatar size="md" />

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
                  if (!active) {
                    (
                      e.currentTarget as HTMLButtonElement
                    ).style.backgroundColor = colors.cardSoft;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    (
                      e.currentTarget as HTMLButtonElement
                    ).style.backgroundColor = "transparent";
                  }
                }}
              >
                <span style={{ opacity: active ? 1 : 0.7 }}>{it.icon}</span>
                {it.label}
              </button>
            );
          })}
        </nav>

      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="w-[280px] h-full flex flex-col"
            style={{
              backgroundColor: colors.white,
              borderRight: `1px solid ${colors.border}`,
            }}
          >
            <div
              className="px-4 py-4 flex items-center justify-between"
              style={{ borderBottom: `1px solid ${colors.border}` }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
                  style={{ backgroundColor: colors.primary }}
                >
<LogoAvatar size="md" />
                </div>

                <div className="overflow-hidden">
                  <p
                    className="text-sm font-bold truncate"
                    style={{ color: colors.textPrimary }}
                  >
                    {restaurantName || "Restaurant"}
                  </p>
                  {city && (
                    <p
                      className="text-xs truncate"
                      style={{ color: colors.textMuted }}
                    >
                      {city}
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="h-9 w-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: colors.cardSoft }}
              >
                <FiX size={18} style={{ color: colors.textPrimary }} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
              {navItems.map((it) => {
                const active = location.pathname === it.path;
                return (
                  <button
                    key={it.path}
                    onClick={() => {
                      nav(it.path);
                      setMobileSidebarOpen(false);
                    }}
                    className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all"
                    style={{
                      backgroundColor: active ? colors.primary : "transparent",
                      color: active ? colors.white : colors.textPrimary,
                    }}
                  >
                    <span style={{ opacity: active ? 1 : 0.7 }}>{it.icon}</span>
                    {it.label}
                  </button>
                );
              })}
            </nav>

            <div
              className="px-3 py-4"
              style={{ borderTop: `1px solid ${colors.border}` }}
            >
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold"
                style={{
                  color: colors.danger,
                  backgroundColor: "#FEE2E2",
                }}
              >
                <FiLogOut size={16} />
                Log Out
              </button>
            </div>
          </div>

          <button
            className="flex-1 bg-black/40"
            onClick={() => setMobileSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header
          className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-4"
          style={{
            backgroundColor: colors.white,
            borderBottom: `1px solid ${colors.border}`,
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: colors.cardSoft,
                border: `1px solid ${colors.border}`,
              }}
            >
              <FiMenu size={18} style={{ color: colors.textPrimary }} />
            </button>

            <div className="min-w-0">
              <h2
                className="text-sm sm:text-base font-bold truncate"
                style={{ color: colors.textPrimary }}
              >
                {pageTitle}
              </h2>
              <p
                className="text-xs truncate lg:hidden"
                style={{ color: colors.textMuted }}
              >
                {restaurantName || "Restaurant"}
              </p>
            </div>
          </div>

                   {/* Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileOpen((prev) => !prev)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 transition-all"
              style={{
                backgroundColor: profileOpen ? colors.cardSoft : "transparent",
                border: `1px solid ${profileOpen ? colors.border : "transparent"}`,
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = colors.cardSoft;
                (e.currentTarget as HTMLButtonElement).style.borderColor = colors.border;
              }}
              onMouseLeave={(e) => {
                if (!profileOpen) {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "transparent";
                }
              }}
            >
              {/* Avatar */}
              <div
                className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 overflow-hidden"
                style={{ backgroundColor: colors.primary }}
              >
<LogoAvatar size="md" />
              </div>

              {/* Name & sub-label — hidden on very small screens */}
              <div className="hidden sm:block text-left">
                <p
                  className="text-sm font-bold leading-tight"
                  style={{ color: colors.textPrimary }}
                >
                  {restaurantName || "Restaurant"}
                </p>
                {city && (
                  <p
                    className="text-[11px] leading-tight"
                    style={{ color: colors.textMuted }}
                  >
                    {city}
                  </p>
                )}
              </div>

              <FiChevronDown
                size={14}
                style={{
                  color: colors.textMuted,
                  transform: profileOpen ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 0.2s ease",
                }}
              />
            </button>

            {/* Dropdown Panel */}
            {profileOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-64 rounded-2xl shadow-xl z-50 overflow-hidden"
                style={{
                  backgroundColor: colors.white,
                  border: `1px solid ${colors.border}`,
                  boxShadow: "0 8px 30px rgba(0,0,0,0.10)",
                }}
              >
                {/* Restaurant info card */}
                <div
                  className="px-4 py-4 flex items-center gap-3"
                  style={{ borderBottom: `1px solid ${colors.border}` }}
                >
                  <div
                    className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
                    style={{ backgroundColor: colors.primary }}
                  >
 <LogoAvatar size="md" />
                  </div>
                  <div className="min-w-0">
                    <p
                      className="text-sm font-bold truncate"
                      style={{ color: colors.textPrimary }}
                    >
                      {restaurantName || "Restaurant"}
                    </p>
                    {city && (
                      <p
                        className="text-xs truncate"
                        style={{ color: colors.textMuted }}
                      >
                        {city}
                      </p>
                    )}
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full mt-1 inline-block"
                      style={{
                        backgroundColor: colors.primary + "20",
                        color: colors.primary,
                      }}
                    >
                      Main
                    </span>
                  </div>
                </div>

                {/* Menu items */}
                <div className="py-2 px-2">
                  {profileMenuItems.map((item) => (
                    <button
                      key={item.label}
                      onClick={() => {
                        item.onClick();
                        setProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left"
                      style={{ color: colors.textPrimary }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.backgroundColor = colors.cardSoft;
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
                      }}
                    >
                      <span style={{ color: colors.textMuted }}>{item.icon}</span>
                      {item.label}
                    </button>
                  ))}
                </div>

                {/* Logout */}
                <div
                  className="px-2 pb-2"
                  style={{ borderTop: `1px solid ${colors.border}` }}
                >
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      handleLogout();
                    }}
                    className="w-full mt-2 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all"
                    style={{ color: colors.danger }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#FEE2E2";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
                    }}
                  >
                    <FiLogOut size={15} />
                    Log Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <main
          className="flex-1 overflow-y-auto "
          style={{ backgroundColor: colors.background }}
        >
          <div className="p-3 sm:p-4 lg:p-5 pb-[84px] lg:pb-5">
            <Outlet />
          </div>
        </main>

        {/* Mobile Bottom Navigation */}
        <div
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-2 py-2"
          style={{
            backgroundColor: colors.white,
            borderTop: `1px solid ${colors.border}`,
          }}
        >
          <div className="grid grid-cols-5 gap-1">
            {navItems.slice(0, 5).map((it) => {
              const active = location.pathname === it.path;
              return (
                <button
                  key={it.path}
                  onClick={() => nav(it.path)}
                  className="flex flex-col items-center justify-center rounded-xl py-2 text-[10px] font-semibold"
                  style={{
                    backgroundColor: active ? colors.cardSoft : "transparent",
                    color: active ? colors.primary : colors.textMuted,
                  }}
                >
                  <span className="mb-1">{it.icon}</span>
                  <span className="leading-tight">{it.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}