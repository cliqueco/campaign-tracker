"use client"
import { useCountUp } from "@/lib/useCountUp"

type Props = {
  label: string
  rawValue: number
  format: (n: number) => string
  sub?: string
  trend?: number
  delay?: number
  className?: string
}

export function MetricCard({ label, rawValue, format, sub, trend, delay = 0, className }: Props) {
  const animated = useCountUp(rawValue, 1100, delay)

  return (
    <div
      className={className}
      style={{
        background: "#0e0e11",
        border: "1px solid rgba(255,255,255,0.07)",
        padding: "20px 22px 18px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle top-left corner accent */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 28,
          height: 1,
          background: "linear-gradient(90deg, rgba(212,168,67,0.5), transparent)",
        }}
      />

      <p
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "9px",
          letterSpacing: "0.13em",
          textTransform: "uppercase",
          color: "#4a4642",
          marginBottom: "10px",
        }}
      >
        {label}
      </p>

      <p
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "26px",
          fontWeight: 500,
          color: "#d4a843",
          lineHeight: 1,
          letterSpacing: "-0.02em",
        }}
      >
        {format(animated)}
      </p>

      {(sub || trend !== undefined) && (
        <div style={{ marginTop: "8px", display: "flex", alignItems: "center", gap: "8px" }}>
          {trend !== undefined && (
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "10px",
                color: trend >= 0 ? "#52d48a" : "#e86b6b",
              }}
            >
              {trend >= 0 ? "+" : ""}{trend.toFixed(1)}%
            </span>
          )}
          {sub && (
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "10px",
                color: "#4a4642",
              }}
            >
              {sub}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
