import React from "react";
import { colors } from "../../common/Colors";

interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
  width?: string | number;
  height?: string | number;
  rounded?: string;
}

export const Skeleton = ({
  className = "",
  style,
  width,
  height,
  rounded = "rounded-xl",
}: SkeletonProps) => (
  <>
    <style>{`
      @keyframes shimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `}</style>
    <div
      className={`${rounded} ${className}`}
      style={{
        width,
        height,
        background: `linear-gradient(90deg, ${colors.border} 25%, ${colors.cardSoft} 50%, ${colors.border} 75%)`,
        backgroundSize: "200% 100%",
        animation: "shimmer 1.4s infinite",
        ...style,
      }}
    />
  </>
);

// ── Pre-built composite skeletons for each page ──────────────────────────────

export const POSSkeleton = () => (
  <div className="flex flex-col xl:flex-row gap-4 xl:h-full xl:overflow-hidden">
    {/* LEFT */}
    <div className="flex-1 min-w-0 flex flex-col gap-4 xl:min-h-0 xl:overflow-hidden">

      {/* Tables card */}
      <div className="rounded-2xl p-3 shrink-0" style={{ backgroundColor: colors.white, border: `1px solid ${colors.border}` }}>
        <div className="flex items-center justify-between mb-3 px-1">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-5 w-5" />
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 xl:flex xl:flex-wrap gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-11 w-[52px]" />
          ))}
        </div>
        <div className="flex gap-4 mt-3 px-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-3 w-14" />
          ))}
        </div>
      </div>

      {/* Search */}
      <Skeleton className="h-12 w-full rounded-2xl" />

      {/* Categories */}
      <div className="rounded-2xl p-3 shrink-0" style={{ backgroundColor: colors.white, border: `1px solid ${colors.border}` }}>
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square rounded-2xl" />
          ))}
        </div>
      </div>

      {/* Menu items */}
      <div className="rounded-2xl p-3" style={{ backgroundColor: colors.white, border: `1px solid ${colors.border}` }}>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden" style={{ border: `1px solid ${colors.border}` }}>
              <Skeleton className="w-full aspect-square rounded-none" />
              <div className="p-3 flex flex-col gap-2" style={{ backgroundColor: colors.cardSoft }}>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-8 w-full mt-1" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* RIGHT CART */}
    <div
      className="flex flex-col rounded-2xl overflow-hidden xl:w-[360px] xl:shrink-0 xl:h-full"
      style={{ backgroundColor: colors.white, border: `1px solid ${colors.border}` }}
    >
      <div
        className="px-4 py-3 flex items-center justify-between shrink-0 rounded-t-2xl"
        style={{ backgroundColor: colors.primary }}
      >
        <Skeleton className="h-4 w-24" style={{ background: "rgba(255,255,255,0.3)" }} />
        <Skeleton className="h-8 w-8" style={{ background: "rgba(255,255,255,0.3)" }} />
      </div>
      <div className="flex flex-col items-center justify-center flex-1 gap-4 py-10 px-4">
        <Skeleton className="w-40 h-40 rounded-full" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-32" />
      </div>
      <div className="px-4 pb-4 pt-2">
        <Skeleton className="h-11 w-full rounded-2xl" />
      </div>
    </div>
  </div>
);

export const TablesSkeleton = () => (
  <div className="space-y-5 pb-8">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-10 w-36" />
    </div>
    <div className="flex gap-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-9 w-28" />
      ))}
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="rounded-2xl p-4" style={{ border: `1px solid ${colors.border}`, backgroundColor: colors.white }}>
          <Skeleton className="h-5 w-16 mb-3" />
          <Skeleton className="h-4 w-24 mb-2" />
          <Skeleton className="h-8 w-full mt-3" />
        </div>
      ))}
    </div>
  </div>
);

export const OrdersSkeleton = () => (
  <div className="space-y-5 pb-8">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <Skeleton className="h-8 w-48" />
      <div className="flex gap-2">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-32" />
      </div>
    </div>
    <Skeleton className="h-11 w-full sm:w-64 rounded-3xl" />
    <div className="rounded-2xl overflow-hidden" style={{ border: `1px solid ${colors.border}` }}>
      <div className="p-4" style={{ backgroundColor: colors.cardSoft }}>
        <div className="grid grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-4" />
          ))}
        </div>
      </div>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="p-4 border-t grid grid-cols-6 gap-4" style={{ borderColor: colors.border }}>
          {Array.from({ length: 6 }).map((_, j) => (
            <Skeleton key={j} className="h-4 mx-auto w-3/4" />
          ))}
        </div>
      ))}
    </div>
  </div>
);

export const MenuSkeleton = () => (
  <div className="space-y-5 pb-8">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-10 w-36" />
    </div>
    <div className="flex gap-3 flex-wrap">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-9 w-28" />
      ))}
    </div>
    <div className="rounded-2xl overflow-hidden" style={{ border: `1px solid ${colors.border}` }}>
      <div className="p-4" style={{ backgroundColor: colors.cardSoft }}>
        <div className="grid grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-4" />
          ))}
        </div>
      </div>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="p-4 border-t grid grid-cols-5 gap-4" style={{ borderColor: colors.border }}>
          {Array.from({ length: 5 }).map((_, j) => (
            <Skeleton key={j} className="h-4 mx-auto w-3/4" />
          ))}
        </div>
      ))}
    </div>
  </div>
);

export const HistorySkeleton = () => (
  <div className="space-y-5 pb-8">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <Skeleton className="h-8 w-48" />
      <div className="flex gap-2 flex-wrap">
        <Skeleton className="h-10 w-36" />
        <Skeleton className="h-10 w-28" />
        <Skeleton className="h-10 w-10" />
      </div>
    </div>
    <Skeleton className="h-11 w-full sm:w-[350px] rounded-3xl" />
    <div className="rounded-2xl overflow-hidden" style={{ border: `1px solid ${colors.border}` }}>
      <div className="p-4" style={{ backgroundColor: colors.cardSoft }}>
        <div className="grid grid-cols-8 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-4" />
          ))}
        </div>
      </div>
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="p-4 border-t grid grid-cols-8 gap-4" style={{ borderColor: colors.border }}>
          {Array.from({ length: 8 }).map((_, j) => (
            <Skeleton key={j} className="h-4 mx-auto w-3/4" />
          ))}
        </div>
      ))}
    </div>
  </div>
);