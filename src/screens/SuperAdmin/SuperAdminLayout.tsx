import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { colors } from "../../common/Colors";
import {
  FiGrid,
  FiHome,
  FiLogOut,
  FiChevronDown,
  FiShield,
} from "react-icons/fi";

export default function SuperAdminLayout() {
  const nav = useNavigate();

  const profile = JSON.parse(
    localStorage.getItem("admin_profile") ||
      sessionStorage.getItem("admin_profile") ||
      "{}"
  );

  const logout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_profile");
    sessionStorage.removeItem("admin_token");
    sessionStorage.removeItem("admin_profile");
    nav("/super-admin/login");
  };

  const menuItems = [
    {
      label: "Dashboard",
      path: "/super-admin/dashboard",
      icon: <FiGrid />,
    },
    {
      label: "Restaurant Management",
      path: "/super-admin/restaurants",
      icon: <FiHome />,
    },
  ];

  return (
    <div className="min-h-screen flex" style={{ background: colors.background }}>
      {/* Sidebar */}
      <aside
        className="w-[270px] min-h-screen border-r hidden lg:flex flex-col"
        style={{ background: colors.white, borderColor: colors.border }}
      >
        {/* Brand */}
        <div
          className="h-[96px] px-5 flex items-center gap-3 border-b"
          style={{ borderColor: colors.border }}
        >
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
            style={{ background: colors.primary, color: colors.white }}
          >
            <FiShield />
          </div>

          <div>
            <h2
              className="font-extrabold text-base"
              style={{ color: colors.textPrimary }}
            >
              Super Admin
            </h2>
            <p className="text-sm" style={{ color: colors.textMuted }}>
              Platform Panel
            </p>
          </div>
        </div>

        {/* Menu */}
        <nav className="flex-1 px-4 py-5 space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className="flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition"
              style={({ isActive }) => ({
                background: isActive ? colors.primary : "transparent",
                color: isActive ? colors.white : colors.textPrimary,
              })}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold"
            style={{
              background: colors.danger || "#ef4444",
              color: colors.white,
            }}
          >
            <FiLogOut />
            Logout
          </button>
        </div>
      </aside>

      {/* Right Side */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <header
          className="h-[96px] px-6 flex items-center justify-between border-b sticky top-0 z-20"
          style={{ background: colors.white, borderColor: colors.border }}
        >
          <h1
            className="text-xl font-extrabold"
            style={{ color: colors.textPrimary }}
          >
            Super Admin Panel
          </h1>

          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
              style={{ background: colors.primary, color: colors.white }}
            >
              <FiShield />
            </div>

            <div className="hidden sm:block">
              <h3
                className="font-extrabold text-sm"
                style={{ color: colors.textPrimary }}
              >
                {profile?.name || "Super Admin"}
              </h3>
              <p className="text-xs" style={{ color: colors.textMuted }}>
                {profile?.email || "Platform Owner"}
              </p>
            </div>

            <FiChevronDown color={colors.textMuted} />
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}