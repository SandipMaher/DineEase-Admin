import { useEffect, useMemo, useState } from "react";
import API, { URL_PATH } from "../../common/API";
import { colors } from "../../common/Colors";
import { FiEdit2, FiTrash2, FiX } from "react-icons/fi";

type Restaurant = {
  _id: string;
  name: string;
  email: string;
  restroname: string;
  phone: string;
  city: string;
  address: string;
  upiId?: string;
};

export default function RestaurantManagement() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Restaurant | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const res = await API<{ success: boolean; restaurants: Restaurant[] }>(
        "GET",
        URL_PATH.SuperAdminRestaurants
      );
      setRestaurants(res.restaurants || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const filteredRestaurants = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return restaurants;

    return restaurants.filter(
      (r) =>
        r.restroname?.toLowerCase().includes(q) ||
        r.name?.toLowerCase().includes(q) ||
        r.email?.toLowerCase().includes(q) ||
        r.city?.toLowerCase().includes(q)
    );
  }, [restaurants, search]);

  const deleteRestaurant = async (id: string) => {
    if (!confirm("Are you sure you want to delete this restaurant?")) return;

    await API("DELETE", URL_PATH.DeleteRestaurant(id));
    fetchRestaurants();
  };

  const updateRestaurant = async () => {
    if (!editing) return;

    try {
      setSaving(true);

      await API("PUT", URL_PATH.UpdateRestaurant(editing._id), {
        name: editing.name,
        email: editing.email,
        restroname: editing.restroname,
        phone: editing.phone,
        city: editing.city,
        address: editing.address,
        upiId: editing.upiId,
      });

      setEditing(null);
      fetchRestaurants();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className="text-2xl font-extrabold"
            style={{ color: colors.textPrimary }}
          >
            Restaurant Management
          </h1>
          <p className="text-sm mt-1" style={{ color: colors.textMuted }}>
            View, edit and delete registered restaurants
          </p>
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search restaurant..."
          className="w-full sm:w-72 rounded-xl border px-4 py-3 text-sm outline-none"
          style={{
            background: colors.white,
            borderColor: colors.border,
            color: colors.textPrimary,
          }}
        />
      </div>

      <div
        className="rounded-2xl border overflow-hidden"
        style={{ background: colors.white, borderColor: colors.border }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead style={{ background: colors.cardSoft }}>
              <tr>
                <th className="text-left p-4">Restaurant</th>
                <th className="text-left p-4">Owner</th>
                <th className="text-left p-4">Email</th>
                <th className="text-left p-4">Phone</th>
                <th className="text-left p-4">City</th>
                <th className="text-left p-4">Address</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td className="p-4" colSpan={7}>
                    Loading restaurants...
                  </td>
                </tr>
              ) : filteredRestaurants.length === 0 ? (
                <tr>
                  <td className="p-4" colSpan={7}>
                    No restaurants found.
                  </td>
                </tr>
              ) : (
                filteredRestaurants.map((r) => (
                  <tr
                    key={r._id}
                    className="border-t"
                    style={{ borderColor: colors.border }}
                  >
                    <td className="p-4 font-bold">{r.restroname}</td>
                    <td className="p-4">{r.name}</td>
                    <td className="p-4">{r.email}</td>
                    <td className="p-4">{r.phone}</td>
                    <td className="p-4">{r.city}</td>
                    <td className="p-4 max-w-[220px] truncate">{r.address}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditing(r)}
                          className="px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1"
                          style={{
                            background: `${colors.primary}15`,
                            color: colors.primary,
                          }}
                        >
                          <FiEdit2 />
                          Edit
                        </button>

                        <button
                          onClick={() => deleteRestaurant(r._id)}
                          className="px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1"
                          style={{
                            background: `${colors.danger || "#ef4444"}15`,
                            color: colors.danger || "#ef4444",
                          }}
                        >
                          <FiTrash2 />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div
            className="w-full max-w-2xl rounded-2xl border shadow-lg"
            style={{ background: colors.white, borderColor: colors.border }}
          >
            <div
              className="p-5 border-b flex items-center justify-between"
              style={{ borderColor: colors.border }}
            >
              <h2
                className="text-xl font-extrabold"
                style={{ color: colors.textPrimary }}
              >
                Edit Restaurant
              </h2>

              <button onClick={() => setEditing(null)}>
                <FiX size={22} />
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                ["Restaurant Name", "restroname"],
                ["Owner Name", "name"],
                ["Email", "email"],
                ["Phone", "phone"],
                ["City", "city"],
                ["UPI ID", "upiId"],
              ].map(([label, key]) => (
                <div key={key}>
                  <label
                    className="text-xs font-bold"
                    style={{ color: colors.textMuted }}
                  >
                    {label}
                  </label>
                  <input
                    value={(editing as any)[key] || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, [key]: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-4 py-3 text-sm outline-none"
                    style={{
                      borderColor: colors.border,
                      background: colors.cardSoft,
                      color: colors.textPrimary,
                    }}
                  />
                </div>
              ))}

              <div className="sm:col-span-2">
                <label
                  className="text-xs font-bold"
                  style={{ color: colors.textMuted }}
                >
                  Address
                </label>
                <textarea
                  value={editing.address || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, address: e.target.value })
                  }
                  rows={3}
                  className="mt-1 w-full rounded-xl border px-4 py-3 text-sm outline-none resize-none"
                  style={{
                    borderColor: colors.border,
                    background: colors.cardSoft,
                    color: colors.textPrimary,
                  }}
                />
              </div>
            </div>

            <div
              className="p-5 border-t flex justify-end gap-3"
              style={{ borderColor: colors.border }}
            >
              <button
                onClick={() => setEditing(null)}
                className="px-5 py-3 rounded-xl font-bold"
                style={{
                  background: colors.cardSoft,
                  color: colors.textPrimary,
                }}
              >
                Cancel
              </button>

              <button
                onClick={updateRestaurant}
                disabled={saving}
                className="px-5 py-3 rounded-xl font-bold"
                style={{
                  background: colors.primary,
                  color: colors.white,
                  opacity: saving ? 0.7 : 1,
                }}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}