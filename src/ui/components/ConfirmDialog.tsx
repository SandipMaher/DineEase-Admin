import React from "react";
import { colors } from "../../common/Colors";

type ConfirmDialogProps = {
  open: boolean;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  type?: "danger" | "success" | "primary";
};

export default function ConfirmDialog({
  open,
  title = "Confirm Action",
  message = "Are you sure?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  type = "primary",
}: ConfirmDialogProps) {
  if (!open) return null;

  const buttonColor =
    type === "danger"
      ? colors.danger
      : type === "success"
      ? colors.success
      : colors.primary;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div
        className="w-[380px] rounded-3xl p-6 shadow-lg"
        style={{ backgroundColor: colors.white }}
      >
        <h2
          className="text-lg font-extrabold mb-2"
          style={{ color: colors.textPrimary }}
        >
          {title}
        </h2>

        <p className="text-sm mb-5" style={{ color: colors.textMuted }}>
          {message}
        </p>

        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="h-10 px-4 rounded-xl text-sm font-bold border"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.white,
              color: colors.textPrimary,
            }}
          >
            {cancelText}
          </button>

          <button
            onClick={onConfirm}
            className="h-10 px-4 rounded-xl text-sm font-bold"
            style={{
              backgroundColor: buttonColor,
              color: colors.white,
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}