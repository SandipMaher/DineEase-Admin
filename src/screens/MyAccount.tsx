"use client";

import React, { useEffect, useRef, useState } from "react";
import { colors } from "../common/Colors";
import API, { URL_PATH, FILE_BASE_URL } from "../common/API";
import { toast } from "react-toastify";
import {
  FiSave, FiUser, FiMapPin, FiPhone, FiMail,
  FiLock, FiEye, FiEyeOff, FiCheckCircle,
  FiAlertCircle, FiHome, FiCamera,
} from "react-icons/fi";
import { Button } from "../ui/components/Button";
import axios from "axios";


// ─── Types ────────────────────────────────────────────────────────────────────

interface AdminProfile {
  name: string;
  email: string;
  restroname: string;
  phone: string;
  city: string;
  address: string;
  logo: string;   // stored as "/uploads/logo-xxx.jpg" in DB
    upiId: string; 
}

// ─── Reusable Field ───────────────────────────────────────────────────────────

function Field({
  label, icon, type = "text", value, onChange, placeholder, rightElement,
}: {
  label: string; icon: React.ReactNode; type?: string;
  value: string; onChange: (v: string) => void;
  placeholder?: string; rightElement?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: colors.textMuted }}>
        {label}
      </label>
      <div
        className="flex items-center gap-3 rounded-xl px-4 py-3"
        style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}` }}
      >
        <span style={{ color: colors.textMuted, flexShrink: 0 }}>{icon}</span>
        <input
          type={type} value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-sm font-medium outline-none"
          style={{ color: colors.textPrimary }}
        />
        {rightElement}
      </div>
    </div>
  );
}

// ─── Section Card ─────────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div
      className="rounded-2xl p-5 sm:p-6 flex flex-col gap-4"
      style={{ backgroundColor: colors.white, border: `1px solid ${colors.border}` }}
    >
      <h3 className="text-sm font-bold" style={{ color: colors.textPrimary }}>{title}</h3>
      {children}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MyAccount() {
  const [profile, setProfile] = useState<AdminProfile>({
    name: "", email: "", restroname: "", phone: "", city: "", address: "", logo: "", upiId: "",
  });

  // Logo state
  const [logoFile, setLogoFile]       = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState(""); // local blob URL for instant preview
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword]         = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // UI state
  const [pageLoading, setPageLoading]     = useState(true);
  const [saving, setSaving]               = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // ── Fetch profile ───────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res: any = await API("GET", URL_PATH.GetAdminProfile);
        const d = res.admin;
        setProfile({
          name: d.name || "", email: d.email || "",
          restroname: d.restroname || "", phone: d.phone || "",
          city: d.city || "", address: d.address || "",
          logo: d.logo || "",
          upiId: d.upiId || "",
        });
        // If there's a logo stored, show it
        if (d.logo) setLogoPreview(d.logo);
      } catch {
        toast.error("Failed to load profile");
      } finally {
        setPageLoading(false);
      }
    };
    fetchProfile();
  }, []);


  const uploadLogoToSupabase = async (file: File) => {
  const fileName = `${Date.now()}-${file.name}`;

  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
  const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

  const uploadUrl = `${SUPABASE_URL}/storage/v1/object/logos/${fileName}`;

  try {
    await axios.put(uploadUrl, file, {
      headers: {
        "Content-Type": file.type,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        apikey: SUPABASE_ANON_KEY,
        "x-upsert": "true",
      },
    });

    return `${SUPABASE_URL}/storage/v1/object/public/logos/${fileName}`;
  } catch (err) {
    console.error("Logo upload failed:", err);
    throw err;
  }
};
  // ── Logo file picker ────────────────────────────────────────────────────────
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size on frontend too (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be under 2MB");
      return;
    }

    setLogoFile(file);
    // createObjectURL gives instant local preview without uploading yet
    setLogoPreview(URL.createObjectURL(file));
  };

  // ── Save profile ────────────────────────────────────────────────────────────
 const handleSaveProfile = async () => {
  if (!profile.name.trim() || !profile.restroname.trim()) {
    toast.error("Name and Restaurant name are required");
    return;
  }
  setSaving(true);
  try {
    const formData = new FormData();
    formData.append("name",       profile.name);
    formData.append("restroname", profile.restroname);
    formData.append("phone",      profile.phone);
    formData.append("city",       profile.city);
    formData.append("address",    profile.address);
    formData.append("upiId",      profile.upiId ?? "");

    let logoUrl = "";

if (logoFile) {
  try {
    logoUrl = await uploadLogoToSupabase(logoFile);
  } catch {
    toast.error("Logo upload failed");
    setSaving(false);
    return;
  }
}

if (logoUrl) {
  formData.append("logo", logoUrl);
}

    // ✅ Pass config with correct header to override axios defaults
    const res: any = await API("PUT", URL_PATH.UpdateAdminProfile, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (res.admin?.logo) {
      setProfile((p) => ({ ...p, logo: res.admin.logo }));
      setLogoPreview(res.admin.logo);
    }
    setLogoFile(null);
    toast.success("Profile updated successfully");
  } catch {
    toast.error("Failed to update profile");
  } finally {
    setSaving(false);
  }
};

  // ── Change password ─────────────────────────────────────────────────────────
  const handleSavePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill all password fields");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setSavingPassword(true);
    try {
      await API("PUT", URL_PATH.ChangePassword, { currentPassword, newPassword });
      toast.success("Password changed successfully");
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Failed to change password";
      toast.error(msg);
    } finally {
      setSavingPassword(false);
    }
  };

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (pageLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: colors.primary }} />
          <p className="text-sm font-medium" style={{ color: colors.textMuted }}>Loading profile…</p>
        </div>
      </div>
    );
  }

  // ── Page ────────────────────────────────────────────────────────────────────
  return (
    <div className="h-full overflow-y-auto" style={{ backgroundColor: colors.background }}>
      <div className="max-w-2xl mx-auto py-6 px-2 flex flex-col gap-5">

        {/* ── Logo Section ── */}
        <Section title="Restaurant Logo">
          <div className="flex items-center gap-5">

            {/* Avatar with camera button */}
            <div className="relative shrink-0">
              <div
                className="h-24 w-24 rounded-2xl overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: colors.primary }}
              >
                {logoPreview ? (
                  <img src={logoPreview} alt="logo" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-4xl">🍽</span>
                )}
              </div>

              {/* Clicking this triggers the hidden file input */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-2 -right-2 h-8 w-8 rounded-xl flex items-center justify-center shadow-md transition-transform hover:scale-110"
                style={{ backgroundColor: colors.primary }}
              >
                <FiCamera size={13} color="#fff" />
              </button>

              {/* Hidden file input — only images, max 2MB */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoChange}
              />
            </div>

            <div>
              <p className="text-sm font-bold" style={{ color: colors.textPrimary }}>
                {profile.restroname || "Your Restaurant"}
              </p>
              <p className="text-xs mt-1" style={{ color: colors.textMuted }}>
                Click the 📷 icon to pick a new logo.
              </p>
              <p className="text-xs mt-0.5" style={{ color: colors.textMuted }}>
                Max size: 2MB. JPG, PNG, WEBP supported.
              </p>
              {/* Show badge when a new file is selected but not yet saved */}
              {logoFile && (
                <span
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full mt-2 inline-block"
                  style={{ backgroundColor: colors.primary + "20", color: colors.primary }}
                >
                  New logo selected — click Save Changes below
                </span>
              )}
            </div>
          </div>
        </Section>

        {/* ── Personal Info ── */}
        <Section title="Personal Information">
          <Field
            label="Your Name" icon={<FiUser size={15} />}
            value={profile.name} onChange={(v) => setProfile((p) => ({ ...p, name: v }))}
            placeholder="e.g. Rahul Sharma"
          />
          {/* Email is read-only */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: colors.textMuted }}>
              Email Address
            </label>
            <div
              className="flex items-center gap-3 rounded-xl px-4 py-3"
              style={{ backgroundColor: colors.cardSoft, border: `1px solid ${colors.border}` }}
            >
              <FiMail size={15} style={{ color: colors.textMuted, flexShrink: 0 }} />
              <span className="flex-1 text-sm font-medium" style={{ color: colors.textMuted }}>
                {profile.email}
              </span>
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                style={{ backgroundColor: colors.border, color: colors.textMuted }}
              >
                Cannot change
              </span>
            </div>
          </div>
        </Section>

        {/* ── Restaurant Info ── */}
        <Section title="Restaurant Information">
          <Field
            label="Restaurant Name" icon={<FiHome size={15} />}
            value={profile.restroname} onChange={(v) => setProfile((p) => ({ ...p, restroname: v }))}
            placeholder="e.g. Max Resotel"
          />
          <Field
            label="City" icon={<FiMapPin size={15} />}
            value={profile.city} onChange={(v) => setProfile((p) => ({ ...p, city: v }))}
            placeholder="e.g. Mumbai"
          />
          <Field
            label="Address" icon={<FiMapPin size={15} />}
            value={profile.address} onChange={(v) => setProfile((p) => ({ ...p, address: v }))}
            placeholder="e.g. 12, MG Road, Andheri West"
          />
          <Field
            label="Phone Number" icon={<FiPhone size={15} />} type="tel"
            value={profile.phone} onChange={(v) => setProfile((p) => ({ ...p, phone: v }))}
            placeholder="e.g. 9876543210"
          />
          <Field
  label="UPI ID (for bill QR)" icon={<FiPhone size={15} />}
  value={profile.upiId} onChange={(v) => setProfile((p) => ({ ...p, upiId: v }))}
  placeholder="e.g. 9876543210@paytm or hotel@okaxis"
/>

          <Button
            variant="primary"
            onClick={handleSaveProfile}
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm"
          >
            <FiSave size={15} />
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </Section>

        {/* ── Change Password ── */}
        <Section title="Change Password">
          <Field
            label="Current Password" icon={<FiLock size={15} />}
            type={showCurrent ? "text" : "password"}
            value={currentPassword} onChange={setCurrentPassword}
            placeholder="Enter current password"
            rightElement={
              <button onClick={() => setShowCurrent((v) => !v)}>
                {showCurrent ? <FiEyeOff size={15} style={{ color: colors.textMuted }} />
                             : <FiEye    size={15} style={{ color: colors.textMuted }} />}
              </button>
            }
          />
          <Field
            label="New Password" icon={<FiLock size={15} />}
            type={showNew ? "text" : "password"}
            value={newPassword} onChange={setNewPassword}
            placeholder="Min. 6 characters"
            rightElement={
              <button onClick={() => setShowNew((v) => !v)}>
                {showNew ? <FiEyeOff size={15} style={{ color: colors.textMuted }} />
                         : <FiEye   size={15} style={{ color: colors.textMuted }} />}
              </button>
            }
          />
          <Field
            label="Confirm New Password" icon={<FiLock size={15} />}
            type={showConfirm ? "text" : "password"}
            value={confirmPassword} onChange={setConfirmPassword}
            placeholder="Repeat new password"
            rightElement={
              <button onClick={() => setShowConfirm((v) => !v)}>
                {showConfirm ? <FiEyeOff size={15} style={{ color: colors.textMuted }} />
                             : <FiEye   size={15} style={{ color: colors.textMuted }} />}
              </button>
            }
          />

          {confirmPassword.length > 0 && (
            <p className="text-xs font-medium flex items-center gap-1.5"
              style={{ color: newPassword === confirmPassword ? "#166534" : "#991B1B" }}>
              {newPassword === confirmPassword
                ? <><FiCheckCircle size={12} /> Passwords match</>
                : <><FiAlertCircle size={12} /> Passwords do not match</>}
            </p>
          )}

          <Button
            variant="primary"
            onClick={handleSavePassword}
            disabled={savingPassword}
            className="w-full flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm"
          >
            <FiLock size={15} />
            {savingPassword ? "Updating…" : "Update Password"}
          </Button>
        </Section>

      </div>
    </div>
  );
}