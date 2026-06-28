"use client"
import { useEffect, useState } from "react"
import { loadPlanner, savePlanner } from "@/lib/store"
import { PlannerConfig } from "@/lib/types"
import { money, fmt } from "@/lib/utils"
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, ReferenceLine,
} from "recharts"

type MonthRow = {
  month: number
  label: string
  newSubs: number
  churnedSubs: number
  netNewSubs: number
  totalSubs: number
  mrr: number
  spend: number
  netRevenue: number
  cumulativeRevenue: number
  cumulativeSpend: number
}

function project(cfg: PlannerConfig): MonthRow[] {
  const rows: MonthRow[] = []
  let totalSubs = 0
  let cumRev = 0
  let cumSpend = 0

  const annualFrac = cfg.annualSplit / 100
  const monthlyFrac = 1 - annualFrac
  const avgMonthlyRevPerSub = monthlyFrac * cfg.monthlyPrice + annualFrac * (cfg.annualPrice / 12)

  const viewsPerMonth = cfg.videosPerMonth * cfg.expectedViewsPerVideo
  const clicks = viewsPerMonth * (cfg.clickThroughRate / 100)
  const installs = clicks * (cfg.installRate / 100)
  const trials = installs * (cfg.trialRate / 100)
  const newPaidPerMonth = trials * (cfg.trialConversionRate / 100)

  if (cfg.existingMRR > 0) {
    totalSubs = Math.round(cfg.existingMRR / avgMonthlyRevPerSub)
  }

  const monthlySpend = cfg.videosPerMonth * cfg.costPerVideo

  for (let m = 1; m <= cfg.months; m++) {
    const churnedSubs = Math.round(totalSubs * (cfg.monthlyChurn / 100))
    const newSubs = Math.round(newPaidPerMonth)
    const netNew = newSubs - churnedSubs
    totalSubs = Math.max(0, totalSubs + netNew)
    const mrr = totalSubs * avgMonthlyRevPerSub
    const spend = monthlySpend
    const netRevenue = mrr - spend
    cumRev += mrr
    cumSpend += spend

    const date = new Date()
    date.setMonth(date.getMonth() + m - 1)
    const label = date.toLocaleString("default", { month: "short", year: "2-digit" })

    rows.push({ month: m, label, newSubs, churnedSubs, netNewSubs: netNew, totalSubs, mrr, spend, netRevenue, cumulativeRevenue: cumRev, cumulativeSpend: cumSpend })
  }
  return rows
}

const MONO_LABEL = {
  fontFamily: "var(--font-mono)",
  fontSize: "9px",
  letterSpacing: "0.12em",
  textTransform: "uppercase" as const,
  color: "#4a4642",
}

const PANEL_SECTION = {
  background: "#0e0e11",
  border: "1px solid rgba(255,255,255,0.07)",
  padding: "22px 22px 18px",
}

type SliderRowProps = {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  format?: (v: number) => string
  onChange: (v: number) => void
}

function SliderRow({ label, value, min, max, step = 1, unit = "", format, onChange }: SliderRowProps) {
  const display = format ? format(value) : `${value}${unit}`
  return (
    <div style={{ paddingBottom: 14, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
        <span style={{ ...MONO_LABEL }}>{label}</span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 500, color: "#d4a843" }}>{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

function KpiBox({ label: lbl, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div style={{ background: "#0e0e11", border: "1px solid rgba(255,255,255,0.07)", padding: "18px 20px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: 0, width: 24, height: 1, background: "linear-gradient(90deg, rgba(212,168,67,0.5), transparent)" }} />
      <p style={{ ...MONO_LABEL, marginBottom: 10 }}>{lbl}</p>
      <p style={{ fontFamily: "var(--font-mono)", fontSize: 22, fontWeight: 500, color: "#d4a843", lineHeight: 1 }}>{value}</p>
      {sub && <p style={{ ...MONO_LABEL, marginTop: 6, color: "#2a2825" }}>{sub}</p>}
    </div>
  )
}

const chartStyle = {
  contentStyle: { background: "#0e0e11", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 2, fontFamily: "var(--font-mono)", fontSize: 11 },
  tickStyle: { fontSize: 9, fill: "#4a4642", fontFamily: "var(--font-mono)" },
}

export default function Planner() {
  const [cfg, setCfg] = useState<PlannerConfig | null>(null)

  useEffect(() => { setCfg(loadPlanner()) }, [])
  if (!cfg) return null

  function update(key: keyof PlannerConfig, val: number) {
    setCfg((prev) => {
      if (!prev) return prev
      const next = { ...prev, [key]: val }
      savePlanner(next)
      return next
    })
  }

  const rows = project(cfg)
  const breakEven = rows.find((r) => r.cumulativeRevenue >= r.cumulativeSpend)
  const finalRow = rows[rows.length - 1]

  const annualFrac = cfg.annualSplit / 100
  const avgMonthlyRevPerSub = (1 - annualFrac) * cfg.monthlyPrice + annualFrac * (cfg.annualPrice / 12)
  const ltv = avgMonthlyRevPerSub / (cfg.monthlyChurn / 100)
  const cac = (cfg.videosPerMonth * cfg.costPerVideo) / Math.max(1, rows[0]?.newSubs ?? 1)

  const chartData = rows.map((r) => ({
    month: r.label,
    MRR: Math.round(r.mrr),
    Spend: Math.round(r.spend),
    Net: Math.round(r.netRevenue),
  }))

  const subChartData = rows.map((r) => ({
    month: r.label,
    Subs: r.totalSubs,
    New: r.newSubs,
    Churn: r.churnedSubs,
  }))

  return (
    <div style={{ maxWidth: 1100 }}>
      {/* Header */}
      <div className="anim-1" style={{ marginBottom: 36 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 38, fontWeight: 400, fontStyle: "italic", color: "#ede9e0", lineHeight: 1, letterSpacing: "-0.01em", marginBottom: 6 }}>
          Revenue Planner
        </h1>
        <p style={{ ...MONO_LABEL }}>Tweak inputs · Projections update live</p>
      </div>

      {/* KPI row */}
      <div className="anim-2" style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 1, background: "rgba(255,255,255,0.07)", marginBottom: 32 }}>
        <KpiBox label={`Mo. ${cfg.months} MRR`} value={money(finalRow?.mrr ?? 0)} />
        <KpiBox label="Total Subscribers" value={fmt(finalRow?.totalSubs ?? 0)} />
        <KpiBox label="LTV" value={money(ltv)} sub="avg rev / churn" />
        <KpiBox label="CAC · Mo. 1" value={money(cac)} sub="spend / new subs" />
        <KpiBox label="Break-Even" value={breakEven ? `Mo. ${breakEven.month}` : "—"} sub="cum. rev ≥ cum. spend" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 1, background: "rgba(255,255,255,0.07)", alignItems: "start" }}>
        {/* Left: sliders */}
        <div style={{ background: "#0e0e11", display: "flex", flexDirection: "column" }}>
          {/* Content */}
          <div style={{ padding: "20px 22px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
            <p style={{ ...MONO_LABEL, marginBottom: 18 }}>Content</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <SliderRow label="Videos / month" value={cfg.videosPerMonth} min={1} max={200} onChange={(v) => update("videosPerMonth", v)} />
              <SliderRow label="Cost per video" value={cfg.costPerVideo} min={0.5} max={50} step={0.5} format={money} onChange={(v) => update("costPerVideo", v)} />
              <SliderRow label="Views per video" value={cfg.expectedViewsPerVideo} min={500} max={500000} step={500} format={fmt} onChange={(v) => update("expectedViewsPerVideo", v)} />
            </div>
          </div>

          {/* Funnel */}
          <div style={{ padding: "20px 22px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
            <p style={{ ...MONO_LABEL, marginBottom: 18 }}>Funnel Rates</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <SliderRow label="Click-through rate" value={cfg.clickThroughRate} min={0.1} max={20} step={0.1} unit="%" onChange={(v) => update("clickThroughRate", v)} />
              <SliderRow label="Install rate" value={cfg.installRate} min={1} max={80} unit="%" onChange={(v) => update("installRate", v)} />
              <SliderRow label="Trial start rate" value={cfg.trialRate} min={1} max={100} unit="%" onChange={(v) => update("trialRate", v)} />
              <SliderRow label="Trial → Paid" value={cfg.trialConversionRate} min={1} max={80} unit="%" onChange={(v) => update("trialConversionRate", v)} />
            </div>
          </div>

          {/* Pricing */}
          <div style={{ padding: "20px 22px" }}>
            <p style={{ ...MONO_LABEL, marginBottom: 18 }}>Pricing & Churn</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <SliderRow label="Monthly price" value={cfg.monthlyPrice} min={1} max={99} step={0.5} format={money} onChange={(v) => update("monthlyPrice", v)} />
              <SliderRow label="Annual price" value={cfg.annualPrice} min={9} max={499} step={1} format={money} onChange={(v) => update("annualPrice", v)} />
              <SliderRow label="Annual plan split" value={cfg.annualSplit} min={0} max={100} unit="%" onChange={(v) => update("annualSplit", v)} />
              <SliderRow label="Monthly churn" value={cfg.monthlyChurn} min={0.5} max={30} step={0.5} unit="%" onChange={(v) => update("monthlyChurn", v)} />
              <SliderRow label="Existing MRR" value={cfg.existingMRR} min={0} max={50000} step={100} format={money} onChange={(v) => update("existingMRR", v)} />
              <SliderRow label="Projection months" value={cfg.months} min={3} max={36} onChange={(v) => update("months", v)} />
            </div>
          </div>
        </div>

        {/* Right: charts + table */}
        <div style={{ background: "#0e0e11", display: "flex", flexDirection: "column" }}>
          {/* MRR chart */}
          <div style={{ padding: "22px 24px 16px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
            <p style={{ ...MONO_LABEL, marginBottom: 18 }}>MRR vs Monthly Spend</p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData} margin={{ left: -8, right: 4, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="month" tick={chartStyle.tickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={chartStyle.tickStyle} axisLine={false} tickLine={false} tickFormatter={(v) => "$" + (v >= 1000 ? (v / 1000).toFixed(0) + "K" : v)} />
                <Tooltip contentStyle={chartStyle.contentStyle} formatter={(v, name) => [money(v as number), String(name)]} cursor={{ stroke: "rgba(212,168,67,0.2)", strokeWidth: 1 }} />
                <Legend wrapperStyle={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.08em", color: "#4a4642" }} />
                {breakEven && <ReferenceLine x={breakEven.label} stroke="rgba(82,212,138,0.4)" strokeDasharray="4 3" label={{ value: "⬩", fill: "#52d48a", fontSize: 10 }} />}
                <Line type="monotone" dataKey="MRR" stroke="#d4a843" strokeWidth={1.5} dot={false} activeDot={{ r: 3, fill: "#d4a843", strokeWidth: 0 }} />
                <Line type="monotone" dataKey="Spend" stroke="rgba(212,168,67,0.3)" strokeWidth={1} dot={false} strokeDasharray="4 3" />
                <Line type="monotone" dataKey="Net" stroke="#52d48a" strokeWidth={1.5} dot={false} activeDot={{ r: 3, fill: "#52d48a", strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Sub chart */}
          <div style={{ padding: "22px 24px 16px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
            <p style={{ ...MONO_LABEL, marginBottom: 18 }}>Subscriber Growth</p>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={subChartData} margin={{ left: -8, right: 4, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="month" tick={chartStyle.tickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={chartStyle.tickStyle} axisLine={false} tickLine={false} tickFormatter={fmt} />
                <Tooltip contentStyle={chartStyle.contentStyle} formatter={(v, name) => [fmt(v as number), String(name)]} cursor={{ stroke: "rgba(212,168,67,0.2)", strokeWidth: 1 }} />
                <Legend wrapperStyle={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.08em", color: "#4a4642" }} />
                <Line type="monotone" dataKey="Subs" stroke="#d4a843" strokeWidth={1.5} dot={false} />
                <Line type="monotone" dataKey="New" stroke="#52d48a" strokeWidth={1} dot={false} />
                <Line type="monotone" dataKey="Churn" stroke="#e86b6b" strokeWidth={1} dot={false} strokeDasharray="4 3" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Month table */}
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", whiteSpace: "nowrap" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                  {["Mo.", "New", "Churn", "Total", "MRR", "Spend", "Net"].map((h) => (
                    <th key={h} style={{ ...MONO_LABEL, padding: "9px 14px", textAlign: "left" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const isBreak = r.month === breakEven?.month
                  return (
                    <tr
                      key={r.month}
                      style={{
                        borderBottom: i < rows.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                        background: isBreak ? "rgba(82,212,138,0.04)" : "transparent",
                        transition: "background 0.1s",
                      }}
                      onMouseEnter={(e) => { if (!isBreak) e.currentTarget.style.background = "rgba(255,255,255,0.015)" }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = isBreak ? "rgba(82,212,138,0.04)" : "transparent" }}
                    >
                      <td style={{ padding: "8px 14px", fontFamily: "var(--font-mono)", fontSize: 10, color: isBreak ? "#52d48a" : "#8a8480" }}>{r.label}</td>
                      <td style={{ padding: "8px 14px", fontFamily: "var(--font-mono)", fontSize: 10, color: "#52d48a" }}>+{fmt(r.newSubs)}</td>
                      <td style={{ padding: "8px 14px", fontFamily: "var(--font-mono)", fontSize: 10, color: "#e86b6b" }}>-{fmt(r.churnedSubs)}</td>
                      <td style={{ padding: "8px 14px", fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 500, color: "#ede9e0" }}>{fmt(r.totalSubs)}</td>
                      <td style={{ padding: "8px 14px", fontFamily: "var(--font-mono)", fontSize: 11, color: "#d4a843" }}>{money(r.mrr)}</td>
                      <td style={{ padding: "8px 14px", fontFamily: "var(--font-mono)", fontSize: 10, color: "#4a4642" }}>{money(r.spend)}</td>
                      <td style={{ padding: "8px 14px", fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 500, color: r.netRevenue >= 0 ? "#52d48a" : "#e86b6b" }}>
                        {r.netRevenue >= 0 ? "+" : ""}{money(r.netRevenue)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
