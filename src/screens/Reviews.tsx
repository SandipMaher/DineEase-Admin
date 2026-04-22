"use client";

import React, { useEffect, useState, useMemo } from "react";
import API, { URL_PATH } from "../common/API";
import { colors } from "../common/Colors";
import { toast } from "react-toastify";
import { FiTrash2, FiRefreshCw, FiX, FiStar } from "react-icons/fi";
import ConfirmDialog from "../ui/components/ConfirmDialog";
import { Button } from "../ui/components/Button";

type Review = {
  _id: string;
  customerName: string;
  customerPhone?: string;
  rating: number;
  comment: string;
  createdAt: string;
};

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <FiStar
          key={s}
          size={14}
          fill={s <= rating ? "#FBBF24" : "none"}
          stroke={s <= rating ? "#FBBF24" : "#D1D5DB"}
        />
      ))}
    </div>
  );
}

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState("");
  const [selected, setSelected] = useState<Review | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await API<any>("GET", URL_PATH.GetReviews);
      setReviews(res?.data ?? res ?? []);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReviews(); }, []);

  const deleteReview = async () => {
    if (!deleteId) return;
    try {
      await API("DELETE", URL_PATH.DeleteReview(deleteId));
      toast.success("Review deleted");
      fetchReviews();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete");
    } finally {
      setConfirmOpen(false);
      setDeleteId(null);
    }
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : "—";

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews
      .filter((r) => !q || r.customerName.toLowerCase().includes(q) || r.comment.toLowerCase().includes(q))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [reviews, search]);

  return (
    <>
      <div className="w-full space-y-5 pb-8" style={{ backgroundColor: colors.background }}>

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold" style={{ color: colors.textPrimary }}>Reviews</h2>
            <p className="text-sm font-semibold mt-1" style={{ color: colors.textMuted }}>Customer feedback and ratings.</p>
          </div>
          <button
            onClick={fetchReviews}
            className="h-10 w-10 flex items-center justify-center rounded-xl border hover:rotate-180 transition"
            style={{ borderColor: colors.border, backgroundColor: colors.white, color: colors.textPrimary }}
          >
            <FiRefreshCw size={18} />
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl bg-white border shadow-sm">
            <p className="text-xs uppercase tracking-wide" style={{ color: colors.textLabel }}>Total Reviews</p>
            <p className="text-3xl font-bold mt-1" style={{ color: colors.textPrimary }}>{reviews.length}</p>
          </div>
          <div className="p-5 rounded-xl bg-white border shadow-sm">
            <p className="text-xs uppercase tracking-wide" style={{ color: colors.textLabel }}>Avg Rating</p>
            <p className="text-3xl font-bold mt-1" style={{ color: "#FBBF24" }}>{avgRating}</p>
          </div>
          <div className="p-5 rounded-xl bg-white border shadow-sm col-span-2 sm:col-span-1">
            <p className="text-xs uppercase tracking-wide" style={{ color: colors.textLabel }}>5 Star Reviews</p>
            <p className="text-3xl font-bold mt-1" style={{ color: colors.statCompleted }}>
              {reviews.filter((r) => r.rating === 5).length}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or comment..."
            className="h-11 px-4 rounded-3xl border text-sm font-semibold w-full"
            style={{ borderColor: colors.border, backgroundColor: colors.white, color: colors.textPrimary }}
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }}>
              <FiX size={16} />
            </button>
          )}
        </div>

        {/* Table */}
        <div className="rounded-2xl border overflow-hidden" style={{ borderColor: colors.border, backgroundColor: colors.white }}>
          {loading ? (
            <div className="p-6 text-sm font-semibold" style={{ color: colors.textMuted }}>Loading reviews...</div>
          ) : rows.length === 0 ? (
            <div className="p-10 text-center">
              <div className="text-5xl mb-3">⭐</div>
              <p className="text-sm font-semibold" style={{ color: colors.textMuted }}>No reviews yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead style={{ backgroundColor: colors.cardSoft }}>
                  <tr className="text-xs uppercase tracking-wide">
                    <th className="p-4 text-center">#</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4 text-center">Rating</th>
                    <th className="p-4">Comment</th>
                    <th className="p-4 text-center">Date</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, idx) => (
                    <tr key={r._id} className="border-t" style={{ borderColor: colors.border }}>
                      <td className="p-4 text-center text-xs" style={{ color: colors.textMuted }}>{idx + 1}</td>

                      <td className="p-4">
                        <p className="text-sm font-bold" style={{ color: colors.textPrimary }}>{r.customerName}</p>
                        {r.customerPhone && <p className="text-xs mt-0.5" style={{ color: colors.textMuted }}>{r.customerPhone}</p>}
                      </td>

                      <td className="p-4 text-center">
                        <div className="flex justify-center"><Stars rating={r.rating} /></div>
                        <p className="text-xs mt-1 font-bold" style={{ color: "#FBBF24" }}>{r.rating}/5</p>
                      </td>

                      <td className="p-4 max-w-[220px]">
                        <p
                          className="text-sm line-clamp-2 cursor-pointer hover:underline"
                          style={{ color: r.comment ? colors.textPrimary : colors.textMuted }}
                          onClick={() => setSelected(r)}
                        >
                          {r.comment || "No comment"}
                        </p>
                      </td>

                      <td className="p-4 text-center text-xs" style={{ color: colors.textMuted }}>
                        {new Date(r.createdAt).toLocaleDateString("en-GB")}
                      </td>

                      <td className="p-4 text-center">
                        <div className="relative group inline-block">
                          <button
                            onClick={() => { setDeleteId(r._id); setConfirmOpen(true); }}
                            className="h-8 w-8 flex items-center justify-center rounded-3xl"
                            style={{ backgroundColor: colors.danger, color: colors.white }}
                          >
                            <FiTrash2 size={14} />
                          </button>
                          <span
                            className="absolute bottom-10 left-1/2 -translate-x-1/2 text-xs px-2 py-1 rounded-3xl opacity-0 group-hover:opacity-100 transition whitespace-nowrap"
                            style={{ backgroundColor: colors.textLabel, color: colors.white }}
                          >
                            Delete
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
          <div className="w-full max-w-md mx-4 rounded-2xl p-6" style={{ backgroundColor: colors.white }}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-extrabold">Review Detail</h2>
              <button onClick={() => setSelected(null)} className="p-1 rounded-full hover:bg-gray-100"><FiX size={20} /></button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span style={{ color: colors.textLabel }}>Customer</span>
                <span className="font-bold">{selected.customerName}</span>
              </div>
              {selected.customerPhone && (
                <div className="flex justify-between">
                  <span style={{ color: colors.textLabel }}>Phone</span>
                  <span>{selected.customerPhone}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span style={{ color: colors.textLabel }}>Rating</span>
                <div className="flex items-center gap-2">
                  <Stars rating={selected.rating} />
                  <span className="font-bold text-amber-400">{selected.rating}/5</span>
                </div>
              </div>
              <div className="flex justify-between">
                <span style={{ color: colors.textLabel }}>Date</span>
                <span>{new Date(selected.createdAt).toLocaleString()}</span>
              </div>
              {selected.comment && (
                <div>
                  <p className="mb-1" style={{ color: colors.textLabel }}>Comment</p>
                  <p className="rounded-xl p-3 text-sm" style={{ backgroundColor: colors.cardSoft }}>{selected.comment}</p>
                </div>
              )}
            </div>
            <Button variant="primary" onClick={() => setSelected(null)} className="mt-5 w-full h-10">Close</Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Review"
        message="Are you sure you want to delete this review?"
        confirmText="YES"
        cancelText="NO"
        type="danger"
        onConfirm={deleteReview}
        onCancel={() => { setConfirmOpen(false); setDeleteId(null); }}
      />
    </>
  );
}