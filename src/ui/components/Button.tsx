"use client";

import React from "react";
import { colors } from "../../common/Colors";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
};

// Use React.forwardRef
export const Button = React.forwardRef<HTMLButtonElement, Props>(
  function Button({
    className = "",
    style,
    variant = "primary",
    disabled,
    ...props
  }, ref) {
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

    // Handle keyboard events
    const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      // Prevent default behavior for Enter and Space to avoid double triggering
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
      }
      
      // Call the original onKeyDown if provided
      if (props.onKeyDown) {
        props.onKeyDown(e);
      }
    };

    // Handle key up for Space (since Space triggers click on keyup)
    const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === ' ' && !disabled) {
        e.preventDefault();
        // Trigger click if it's a Space key
        if (props.onClick) {
          props.onClick(e as any);
        }
      }
      
      // Call the original onKeyUp if provided
      if (props.onKeyUp) {
        props.onKeyUp(e);
      }
    };

    return (
      <button
        {...props}
        ref={ref} // Pass the ref to the button element
        type={props.type || "button"}
        disabled={disabled}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        className={`inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-extrabold transition 
          focus:outline-none focus:ring-2 focus:ring-offset-2 
          ${variant === 'primary' ? 'focus:ring-blue-500' : 
            variant === 'danger' ? 'focus:ring-red-500' : 
            'focus:ring-gray-500'}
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

// Add display name for better debugging
Button.displayName = 'Button';