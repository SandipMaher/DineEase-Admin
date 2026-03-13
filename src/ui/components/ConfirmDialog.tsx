import React from "react";
import { colors } from "../../common/Colors";
import { Button } from "./Button";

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

  // Map type to Button variant — success has no variant so falls back to
  // primary with a colors.success style override
  const confirmVariant = type === "danger" ? "danger" : "primary";
  const confirmStyleOverride =
    type === "success" ? { backgroundColor: colors.success } : undefined;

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
          {/* Cancel: secondary variant, white bg + border override */}
          <Button
            variant="secondary"
            onClick={onCancel}
            className="h-10 px-4"
            style={{
              backgroundColor: colors.white,
              color: colors.textPrimary,
              border: `1px solid ${colors.border}`,
            }}
          >
            {cancelText}
          </Button>

          {/* Confirm: danger or primary variant; success uses primary + style override */}
          <Button
            variant={confirmVariant}
            onClick={onConfirm}
            className="h-10 px-4"
            style={confirmStyleOverride}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}