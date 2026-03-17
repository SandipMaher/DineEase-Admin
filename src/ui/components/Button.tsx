"use client";

import React from "react";
import { colors } from "../../common/Colors";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
};

export const Button = React.forwardRef<HTMLButtonElement, Props>(
  function Button(
    { className = "", style, variant = "primary", disabled, ...props },
    ref
  ) {
    const getVariantStyle = () => {
      switch (variant) {
        case "secondary":
          return {
            backgroundColor: colors.neutral[900],
            color: colors.white,
          };
        case "danger":
          return {
            backgroundColor: colors.danger,
            color: colors.white,
          };
        default:
          return {
            backgroundColor: colors.primary,
            color: colors.white,
          };
      }
    };

    return (
      <button
        {...props}
        ref={ref}
        type={props.type || "button"}
        disabled={disabled}
        className={`inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-extrabold transition 
          focus:outline-none focus:ring-2 focus:ring-offset-2 
          ${variant === "primary"
            ? "focus:ring-blue-500"
            : variant === "danger"
            ? "focus:ring-red-500"
            : "focus:ring-gray-500"}
          ${className}`}
        style={{
          ...getVariantStyle(),
          opacity: disabled ? 0.6 : 1,
          cursor: disabled ? "not-allowed" : "pointer",
          ...style,
        }}
      />
    );
  }
);

Button.displayName = "Button";