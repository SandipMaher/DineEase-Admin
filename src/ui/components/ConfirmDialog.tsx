import React, { useEffect, useRef } from "react";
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
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  // Focus the confirm button when modal opens
  useEffect(() => {
    if (open) {
      // Small delay to ensure modal is rendered
      setTimeout(() => {
        confirmButtonRef.current?.focus();
      }, 100);
    }
  }, [open]);

  // Handle Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (open && e.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [open, onCancel]);

  if (!open) return null;

  // Map type to Button variant — success has no variant so falls back to
  // primary with a colors.success style override
  const confirmVariant = type === "danger" ? "danger" : "primary";
  const confirmStyleOverride =
    type === "success" ? { backgroundColor: colors.success } : undefined;

  return (
    <div 
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      onClick={(e) => {
        // Close when clicking the backdrop
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
      onKeyDown={(e) => {
        // Additional Escape handling (backup)
        if (e.key === 'Escape') {
          onCancel();
        }
      }}
    >
      <div
        className="w-[380px] rounded-3xl p-6 shadow-lg"
        style={{ backgroundColor: colors.white }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <h2
          id="confirm-dialog-title"
          className="text-lg font-extrabold mb-2"
          style={{ color: colors.textPrimary }}
        >
          {title}
        </h2>

        <p className="text-sm mb-5" style={{ color: colors.textMuted }}>
          {message}
        </p>

        <form onSubmit={(e) => {
          e.preventDefault();
          onConfirm();
        }}>
          <div className="flex justify-end gap-3">
            {/* Cancel: secondary variant, white bg + border override */}
            <Button
              ref={cancelButtonRef}
              variant="secondary"
              onClick={onCancel}
              type="button" // Important: prevent form submission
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
              ref={confirmButtonRef}
              variant={confirmVariant}
              onClick={onConfirm}
              type="submit"
              className="h-10 px-4"
              style={confirmStyleOverride}
            >
              {confirmText}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}