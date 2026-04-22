// frontend/src/screens/ReviewPage.tsx

import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import API, { URL_PATH } from "../common/API";

export default function ReviewPage() {
  const [params] = useSearchParams();
  const token = params.get("token");

  const [loading, setLoading] = useState(true);
  const [valid, setValid] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");

  /* ===============================
     🔍 VALIDATE TOKEN
  =============================== */
  useEffect(() => {
    if (!token) return;

    const validate = async () => {
      try {
        const res: any = await API(
          "GET",
          `/reviews/validate?token=${token}`
        );

        if (res.success) setValid(true);
      } catch {
        setValid(false);
      } finally {
        setLoading(false);
      }
    };

    validate();
  }, [token]);

  /* ===============================
     ✍️ SUBMIT REVIEW
  =============================== */
  const handleSubmit = async () => {
    try {
      await API("POST", URL_PATH.SubmitReview, {
        token,
        rating,
        comment,
      });

      setSubmitted(true);
    } catch (err: any) {
      alert(err?.message || "Failed to submit");
    }
  };

  /* ===============================
     🧠 UI STATES
  =============================== */

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-lg font-semibold">
        Loading...
      </div>
    );
  }

  if (!valid) {
    return (
      <div className="flex items-center justify-center h-screen text-red-500 font-semibold">
        ❌ Invalid or expired review link
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex items-center justify-center h-screen text-green-600 font-semibold text-xl">
        ✅ Thank you for your feedback!
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-xl">
        
        <h2 className="text-xl font-bold text-center mb-2">
          Rate Your Experience
        </h2>

        <p className="text-center text-gray-500 text-sm mb-6">
          Your feedback helps us improve 🙌
        </p>

        {/* ⭐ STAR RATING */}
        <div className="flex justify-center gap-2 mb-6">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
              className={`text-3xl cursor-pointer transition ${
                (hover || rating) >= star
                  ? "text-yellow-400 scale-110"
                  : "text-gray-300"
              }`}
            >
              ★
            </span>
          ))}
        </div>

        {/* 💬 COMMENT */}
        <textarea
          placeholder="Write your feedback..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full border border-gray-300 rounded-lg p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
        />

        {/* 🚀 BUTTON */}
        <button
          onClick={handleSubmit}
          disabled={!rating}
          className={`w-full py-2 rounded-lg font-semibold text-white transition ${
            rating
              ? "bg-green-600 hover:bg-green-700"
              : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          Submit Review
        </button>
      </div>
    </div>
  );
}