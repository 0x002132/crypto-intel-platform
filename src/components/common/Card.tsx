"use client";

import { cn } from "@/lib/utils/format";

interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  headerAction?: React.ReactNode;
}

export function Card({ title, subtitle, children, className, headerAction }: CardProps) {
  return (
    <div className={cn("bg-gray-900 border border-gray-800 rounded-xl p-4", className)}>
      {(title || headerAction) && (
        <div className="flex items-center justify-between mb-3">
          <div>
            {title && <h3 className="text-sm font-semibold text-gray-200">{title}</h3>}
            {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          {headerAction}
        </div>
      )}
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  change,
  icon,
  className,
}: {
  label: string;
  value: string;
  change?: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  const isPositive = change?.startsWith("+");
  const isNegative = change?.startsWith("-");

  return (
    <div className={cn("bg-gray-900 border border-gray-800 rounded-xl p-4", className)}>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500 uppercase tracking-wide">{label}</span>
        {icon}
      </div>
      <div className="mt-2">
        <span className="text-xl font-bold text-white">{value}</span>
      </div>
      {change && (
        <span
          className={cn(
            "text-xs font-medium mt-1 inline-block",
            isPositive && "text-green-400",
            isNegative && "text-red-400",
            !isPositive && !isNegative && "text-gray-400"
          )}
        >
          {change}
        </span>
      )}
    </div>
  );
}
