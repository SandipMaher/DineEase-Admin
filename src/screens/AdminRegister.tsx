"use client";

import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { colors } from "../common/Colors";
import { Button } from "../ui/components/Button";
import API, { URL_PATH } from "../common/API";

type FieldErrors = {
  ownerName?: string;
  email?: string;
  password?: string;
  restaurantName?: string;
  restaurantPhone?: string;
  city?: string;
  address?: string;
};

export default function AdminRegister() {
  const nav = useNavigate();

  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [restaurantPhone, setRestaurantPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (ownerName.trim().length < 2) errs.ownerName = "Name must be at least 2 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = "Enter a valid email address.";
    if (password.length < 6) errs.password = "Password must be at least 6 characters.";
    if (restaurantName.trim().length < 2) errs.restaurantName = "Restaurant name must be at least 2 characters.";
    if (!/^\d{10}$/.test(restaurantPhone)) errs.restaurantPhone = "Enter a valid 10-digit phone number.";
      if (city.trim().length < 2) errs.city = "City is required.";
  if (address.trim().length < 5) errs.address = "Please enter a valid address.";
    return errs;
  };

  const fieldErrors = useMemo(() => validate(), [ownerName, email, password, restaurantName, restaurantPhone,  city, address]);
  const isValid = Object.keys(fieldErrors).length === 0;

  const touch = (field: string) => setTouched((t) => ({ ...t, [field]: true }));
  const err = (field: keyof FieldErrors) => touched[field] ? fieldErrors[field] : undefined;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ ownerName: true, email: true, password: true, restaurantName: true, restaurantPhone: true,  city: true,
  address: true, });
    if (!isValid || loading) return;

    setError("");
    setLoading(true);
    try {
      const payload = {
        name: ownerName,
        email,
        password,
        restroname: restaurantName,
        phone: restaurantPhone,
        city,
        address,
      };
      const data = await API("POST", URL_PATH.AdminRegister, payload);
      if (data?.token) localStorage.setItem("admin_token", data.token);
      if (data?.admin) localStorage.setItem("admin_profile", JSON.stringify(data.admin));
      nav("/admin/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputBase =
    "mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm outline-none transition-all duration-150 focus:ring-2";

  const inputStyle = (hasError?: string) => ({
    borderColor: hasError ? "#ef4444" : colors.border,
    backgroundColor: colors.cardSoft,
    color: colors.textPrimary,
    ...(hasError ? {} : {}),
  });

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-10"
      style={{ background: `linear-gradient(135deg, ${colors.neutral?.[50] ?? "#f9fafb"} 0%, ${colors.neutral?.[100] ?? "#f3f4f6"} 100%)` }}
    >
      <div
        className="w-full max-w-2xl rounded-3xl border p-8 shadow-md"
        style={{ backgroundColor: colors.white, borderColor: colors.textPrimary, boxShadow: colors.shadow }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-7">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-2xl">🍽️</span>
              <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: colors.textPrimary }}>
                Restaurant Registration
              </h1>
            </div>
            <p className="text-sm" style={{ color: colors.textMuted }}>
              Set up your owner account and restaurant profile.
            </p>
          </div>
          <button
            onClick={() => nav("/admin/login")}
            className="shrink-0 rounded-xl px-4 py-2 text-sm font-semibold border transition hover:opacity-80"
            style={{ borderColor: colors.border, backgroundColor: colors.cardSoft, color: colors.textPrimary }}
          >
            ← Login
          </button>
        </div>

        {/* Global error */}
        {error && (
          <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span className="mt-0.5">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} noValidate className="space-y-8">
          {/* Step 1 — Owner */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: colors.primary }}
              >
                1
              </span>
              <h2 className="text-sm font-extrabold uppercase tracking-widest" style={{ color: colors.textPrimary }}>
                Owner Details
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Owner Name */}
              <div>
                <label className="text-xs font-bold" style={{ color: colors.textSecondary }}>
                  Owner Name <span className="text-red-500">*</span>
                </label>
                <input
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  onBlur={() => touch("ownerName")}
                  placeholder="e.g. Raj Sharma"
                  className={`${inputBase} ${err("ownerName") ? "ring-2 ring-red-300" : "focus:ring-blue-200"}`}
                  style={inputStyle(err("ownerName"))}
                />
                {err("ownerName") && <p className="mt-1 text-xs text-red-500">{err("ownerName")}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="text-xs font-bold" style={{ color: colors.textSecondary }}>
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => touch("email")}
                  placeholder="owner@restaurant.com"
                  type="email"
                  className={`${inputBase} ${err("email") ? "ring-2 ring-red-300" : "focus:ring-blue-200"}`}
                  style={inputStyle(err("email"))}
                />
                {err("email") && <p className="mt-1 text-xs text-red-500">{err("email")}</p>}
              </div>

              {/* Password */}
              <div className="sm:col-span-2">
                <label className="text-xs font-bold" style={{ color: colors.textSecondary }}>
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={() => touch("password")}
                    placeholder="At least 6 characters"
                    type={showPassword ? "text" : "password"}
                    className={`${inputBase} pr-10 ${err("password") ? "ring-2 ring-red-300" : "focus:ring-blue-200"}`}
                    style={inputStyle(err("password"))}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs"
                    style={{ color: colors.textMuted }}
                    tabIndex={-1}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                {/* Password strength bar */}
                {password.length > 0 && (
                  <div className="mt-2 flex gap-1">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-1 flex-1 rounded-full transition-all duration-300"
                        style={{
                          backgroundColor:
                            password.length >= i * 4
                              ? i === 1 ? "#ef4444" : i === 2 ? "#f59e0b" : "#22c55e"
                              : colors.border,
                        }}
                      />
                    ))}
                    <span className="ml-2 text-xs" style={{ color: colors.textMuted }}>
                      {password.length < 4 ? "Weak" : password.length < 8 ? "Fair" : "Strong"}
                    </span>
                  </div>
                )}
                {err("password") && <p className="mt-1 text-xs text-red-500">{err("password")}</p>}
              </div>
            </div>
          </section>

          {/* Divider */}
          <div className="border-t" style={{ borderColor: colors.border }} />

          {/* Step 2 — Restaurant */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: colors.primary }}
              >
                2
              </span>
              <h2 className="text-sm font-extrabold uppercase tracking-widest" style={{ color: colors.textPrimary }}>
                Restaurant Details
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Restaurant Name */}
              <div className="sm:col-span-2">
                <label className="text-xs font-bold" style={{ color: colors.textSecondary }}>
                  Restaurant Name <span className="text-red-500">*</span>
                </label>
                <input
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  onBlur={() => touch("restaurantName")}
                  placeholder="e.g. Spice Garden"
                  className={`${inputBase} ${err("restaurantName") ? "ring-2 ring-red-300" : "focus:ring-blue-200"}`}
                  style={inputStyle(err("restaurantName"))}
                />
                {err("restaurantName") && <p className="mt-1 text-xs text-red-500">{err("restaurantName")}</p>}
              </div>

              {/* Phone */}
              <div>
                <label className="text-xs font-bold" style={{ color: colors.textSecondary }}>
                  Restaurant Phone <span className="text-red-500">*</span>
                </label>
                <input
                  value={restaurantPhone}
                  onChange={(e) => setRestaurantPhone(e.target.value.replace(/[^\d]/g, ""))}
                  onBlur={() => touch("restaurantPhone")}
                  placeholder="10-digit number"
                  inputMode="numeric"
                  maxLength={10}
                  className={`${inputBase} ${err("restaurantPhone") ? "ring-2 ring-red-300" : "focus:ring-blue-200"}`}
                  style={inputStyle(err("restaurantPhone"))}
                />
                {err("restaurantPhone") && <p className="mt-1 text-xs text-red-500">{err("restaurantPhone")}</p>}
              </div>

              {/* City */}
              <div>
                <label className="text-xs font-bold" style={{ color: colors.textSecondary }}>
                  City
                </label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  onBlur={() => touch("city")} 
                  placeholder="e.g. Mumbai"
                  className={`${inputBase} focus:ring-blue-200`}
                  style={inputStyle()}
                />
              </div>

              {/* Address */}
              <div className="sm:col-span-2">
                <label className="text-xs font-bold" style={{ color: colors.textSecondary }}>
                  Address
                </label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onBlur={() => touch("address")} 
                  placeholder="Full street address"
                  className={`${inputBase} focus:ring-blue-200`}
                  style={inputStyle()}
                />
              </div>
            </div>
          </section>

          {/* Submit */}
          <div className="pt-1">
            <Button type="submit" disabled={!isValid || loading} className="w-full">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Creating account…
                </span>
              ) : (
                "Create Account →"
              )}
            </Button>
            <p className="mt-4 text-center text-sm" style={{ color: colors.textMuted }}>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => nav("/admin/login")}
                className="font-extrabold underline underline-offset-2"
                style={{ color: colors.primary }}
              >
                Login
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}