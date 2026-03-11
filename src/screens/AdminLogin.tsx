import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { colors } from "../common/Colors";
import { Button } from "../ui/components/Button";
import API, { URL_PATH } from "../common/API";
import { FiEye, FiEyeOff } from "react-icons/fi";
import Lottie from "lottie-react";
import adminAnim from "../assets/lottie/admin-login.json";

export default function AdminLogin() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const danger = colors.danger || "#EF4444";

  const canSubmit = useMemo(() => {
    return email.trim().length > 0 && password.trim().length > 0 && !loading;
  }, [email, password, loading]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const data = await API("POST", URL_PATH.AdminLogin, { email, password });
      if (data?.token) {
        const store = remember ? localStorage : sessionStorage;
        store.setItem("admin_token", data.token);
      }
      if (data?.admin) {
        const store = remember ? localStorage : sessionStorage;
        store.setItem("admin_profile", JSON.stringify(data.admin));
      }
      nav("/admin/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-10"
      style={{
        background: `radial-gradient(800px 400px at 10% 10%, ${colors.primary}15 0%, transparent 60%),
                     radial-gradient(600px 400px at 90% 80%, ${colors.accent}15 0%, transparent 55%),
                     linear-gradient(180deg, ${colors.neutral[50]} 0%, ${colors.neutral[100]} 100%)`,
      }}
    >
      <div
        className="w-full flex flex-col md:flex-row overflow-hidden rounded-2xl sm:rounded-3xl border shadow-sm"
        style={{
          maxWidth: "min(900px, 100%)",
          borderColor: colors.border,
          boxShadow: colors.shadow,
          backgroundColor: `${colors.white}E6`,
          backdropFilter: "blur(12px)",
        }}
      >

        {/* ── TOP / LEFT: Lottie Panel ── */}
        {/* On mobile: top strip. On md+: left half */}
        <div
          className="
            flex flex-row md:flex-col
            items-center justify-center
            w-full md:w-[45%] lg:w-1/2
            px-6 py-5
            md:px-8 md:py-10
            relative overflow-hidden
            shrink-0
          "
          style={{
            background: `linear-gradient(145deg, ${colors.primary}18 0%, ${colors.accent}22 100%)`,
            borderBottom: `1px solid ${colors.border}`,
            // Switch border direction on md+
          }}
        >
          {/* Decorative blobs — hidden on tiny screens */}
          <div
            className="absolute top-[-50px] left-[-50px] w-32 h-32 sm:w-44 sm:h-44 rounded-full opacity-20 hidden sm:block"
            style={{ backgroundColor: colors.primary }}
          />
          <div
            className="absolute bottom-[-30px] right-[-30px] w-24 h-24 sm:w-32 sm:h-32 rounded-full opacity-15 hidden sm:block"
            style={{ backgroundColor: colors.accent }}
          />

          {/* Lottie */}
          <div
            className="
              relative z-10 shrink-0
              w-20 h-20
              sm:w-28 sm:h-28
              md:w-52 md:h-52
              lg:w-64 lg:h-64
            "
          >
            <Lottie animationData={adminAnim} loop />
          </div>

          {/* Text — inline on mobile, below on md+ */}
          <div className="relative z-10 ml-4 md:ml-0 md:text-center md:mt-4">
            <h2
              className="font-extrabold leading-tight
                text-base sm:text-lg md:text-xl"
              style={{ color: colors.textPrimary }}
            >
              Manage with ease
            </h2>
            <p
              className="mt-1 leading-relaxed
                text-xs sm:text-sm"
              style={{ color: colors.textMuted }}
            >
              Orders, menu &amp; analytics —{" "}
              <span className="md:block">all in one place.</span>
            </p>
          </div>

          {/* Dot indicators — only on md+ */}
          <div className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 gap-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-full transition-all"
                style={{
                  width: i === 1 ? 20 : 8,
                  height: 8,
                  backgroundColor: i === 1 ? colors.primary : `${colors.primary}40`,
                }}
              />
            ))}
          </div>
        </div>

        {/* ── BOTTOM / RIGHT: Form Panel ── */}
        <div
          className="flex flex-col justify-center w-full"
          style={{ borderLeft: `0px` }}
        >
          {/* Accent bar — top on desktop side panel */}
          <div
            className="h-1 w-full md:h-full md:w-1 md:absolute hidden md:block"
            style={{
              background: `linear-gradient(180deg, ${colors.primary} 0%, ${colors.accent} 100%)`,
            }}
          />

          <div className="p-6 sm:p-8 lg:p-10">
            {/* Header */}
            <div className="mb-6">
              <h1
                className="font-extrabold leading-tight
                  text-xl sm:text-2xl"
                style={{ color: colors.textPrimary }}
              >
                Admin Login
              </h1>
              <p
                className="mt-1 text-xs sm:text-sm"
                style={{ color: colors.textMuted }}
              >
                Login to manage menu, orders and analytics.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div
                className="mb-5 rounded-xl sm:rounded-2xl border px-4 py-3 text-sm"
                style={{
                  borderColor: `${danger}40`,
                  backgroundColor: `${danger}10`,
                  color: colors.textPrimary,
                }}
              >
                <div className="font-extrabold text-xs sm:text-sm" style={{ color: danger }}>
                  Login failed
                </div>
                <div className="mt-0.5 text-xs sm:text-sm">{error}</div>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              {/* Email */}
              <div className="space-y-1.5">
                <label
                  className="text-xs font-extrabold"
                  style={{ color: colors.textMuted }}
                >
                  Email
                </label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@restaurant.com"
                  type="email"
                  required
                  className="w-full rounded-xl sm:rounded-2xl border px-4 py-2.5 sm:py-3 text-sm outline-none transition"
                  style={{
                    borderColor: colors.border,
                    backgroundColor: colors.cardSoft,
                    color: colors.textPrimary,
                  }}
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label
                  className="text-xs font-extrabold"
                  style={{ color: colors.textMuted }}
                >
                  Password
                </label>
                <div
                  className="w-full rounded-xl sm:rounded-2xl border px-3 py-1.5 sm:py-2 flex items-center gap-2"
                  style={{
                    borderColor: colors.border,
                    backgroundColor: colors.cardSoft,
                  }}
                >
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    type={showPass ? "text" : "password"}
                    required
                    className="w-full bg-transparent px-1 py-1 text-sm outline-none"
                    style={{ color: colors.textPrimary }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg sm:rounded-xl flex items-center justify-center border shrink-0"
                    style={{
                      borderColor: colors.border,
                      backgroundColor: colors.white,
                    }}
                    aria-label={showPass ? "Hide password" : "Show password"}
                  >
                    {showPass ? (
                      <FiEyeOff size={15} color={colors.textPrimary} />
                    ) : (
                      <FiEye size={15} color={colors.textPrimary} />
                    )}
                  </button>
                </div>

                {/* Remember + Forgot */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="rounded"
                      style={{ accentColor: colors.primary }}
                    />
                    <span className="text-xs" style={{ color: colors.textMuted }}>
                      Remember me
                    </span>
                  </label>
                  <button
                    type="button"
                    className="text-xs font-extrabold"
                    style={{ color: colors.primary }}
                    onClick={() => nav("/admin/forgot-password")}
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              {/* CTA */}
              <div className="pt-1">
                <Button type="submit" disabled={!canSubmit}>
                  {loading ? "Logging in..." : "Login"}
                </Button>
              </div>

              <div className="text-center text-xs sm:text-sm" style={{ color: colors.textMuted }}>
                New restaurant?{" "}
                <button
                  type="button"
                  onClick={() => nav("/admin/register")}
                  className="font-extrabold"
                  style={{ color: colors.primary }}
                >
                  Create account
                </button>
              </div>
            </form>

            <div className="mt-5 text-center text-xs" style={{ color: colors.textMuted }}>
              By continuing you agree to the admin security policy.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}