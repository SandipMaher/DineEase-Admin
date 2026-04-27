import { useEffect, useState } from "react";
import API, { URL_PATH } from "../../common/API";
import { colors } from "../../common/Colors";

type DashboardStats = {
  totalRestaurants: number;
};

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRestaurants: 0,
  });

  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);

      const res = await API<{
        success: boolean;
        stats: DashboardStats;
      }>("GET", URL_PATH.SuperAdminDashboard);

      setStats(res.stats);
    } catch (error) {
      console.error("Failed to fetch super admin stats", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div
      className="min-h-screen p-4 sm:p-6"
      style={{ background: colors.background }}
    >
      <div className="mb-6">
        <h1
          className="text-2xl font-extrabold"
          style={{ color: colors.textPrimary }}
        >
          Super Admin Dashboard
        </h1>
        <p className="text-sm mt-1" style={{ color: colors.textMuted }}>
          Platform overview and restaurant statistics
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className="rounded-2xl border p-5 shadow-sm"
          style={{
            background: colors.white,
            borderColor: colors.border,
          }}
        >
          <div className="text-sm font-semibold" style={{ color: colors.textMuted }}>
            Total Restaurants
          </div>

          <div
            className="text-3xl font-extrabold mt-3"
            style={{ color: colors.textPrimary }}
          >
            {loading ? "..." : stats.totalRestaurants}
          </div>

          <div className="text-xs mt-2" style={{ color: colors.textMuted }}>
            Registered restaurant admins
          </div>
        </div>
      </div>
    </div>
  );
}