"use client"
import { useEffect, useState } from "react"
import { loadVideos, loadClients, saveVideos } from "@/lib/store"
import { generateSeedVideos } from "@/lib/seed"
import { VideoEntry, Client } from "@/lib/types"
import { MetricCard } from "@/components/MetricCard"
import { SyncButton } from "@/components/SyncButton"
import { fmt, money, sumField } from "@/lib/utils"
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts"

const SECTION = {
  borderTop: "1px solid rgba(255,255,255,0.07)",
  paddingTop: "32px",
}

const PANEL = {
  background: "#0e0e11",
  border: "1px solid rgba(255,255,255,0.07)",
  padding: "24px",
}

const TH = {
  fontFamily: "var(--font-mono)",
  fontSize: "9px",
  letterSpacing: "0.12em",
  textTransform: "uppercase" as const,
  color: "#4a4642",
  padding: "10px 16px",
  fontWeight: 500,
  borderBottom: "1px solid rgba(255,255,255,0.07)",
}

export default function Dashboard() {
  const [videos, setVideos] = useState<VideoEntry[]>([])
  const [clients, setClients] = useState<Client[]>([])

  useEffect(() => {
    const cls = loadClients()
    setClients(cls)
    let vids = loadVideos()
    if (vids.length === 0) {
      vids = generateSeedVideos()
      saveVideos(vids)
    }
    setVideos(vids)
  }, [])

  const totalViews = sumField(videos, "views")
  const totalRevenue = sumField(videos, "revenue")
  const totalSpend = sumField(videos, "videoCost")
  const totalPaid = sumField(videos, "paid")
  const roas = totalSpend > 0 ? totalRevenue / totalSpend : 0
  const cac = totalPaid > 0 ? totalSpend / totalPaid : 0

  const dailyMap: Record<string, number> = {}
  videos.forEach((v) => {
    if (!dailyMap[v.date]) dailyMap[v.date] = 0
    dailyMap[v.date] += v.revenue
  })
  const chartData = Object.entries(dailyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-30)
    .map(([date, revenue]) => ({ date: date.slice(5), revenue }))

  const clientStats = clients.map((c) => {
    const cv = videos.filter((v) => v.clientId === c.id)
    return {
      client: c,
      views: sumField(cv, "views"),
      revenue: sumField(cv, "revenue"),
      paid: sumField(cv, "paid"),
      spend: sumField(cv, "videoCost"),
      videos: cv.length,
    }
  })

  const topVideos = [...videos].sort((a, b) => b.views - a.views).slice(0, 5)

  return (
    <div style={{ maxWidth: 960 }}>
      {/* Header */}
      <div className="anim-1" style={{ marginBottom: 36, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "38px",
              fontWeight: 400,
              fontStyle: "italic",
              color: "#ede9e0",
              lineHeight: 1,
              letterSpacing: "-0.01em",
              marginBottom: 6,
            }}
          >
            Dashboard
          </h1>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: "10px", letterSpacing: "0.1em", color: "#4a4642", textTransform: "uppercase" }}>
            All campaigns · All time
          </p>
        </div>
        <SyncButton onSync={(updated) => setVideos(updated)} />
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-px anim-2" style={{ background: "rgba(255,255,255,0.07)", marginBottom: 2 }}>
        <MetricCard label="Total Views"     rawValue={totalViews}    format={fmt}              delay={0}   />
        <MetricCard label="Revenue"         rawValue={totalRevenue}  format={money}            delay={60}  />
        <MetricCard label="Spend"           rawValue={totalSpend}    format={money} sub="production" delay={120} />
        <MetricCard label="Paid Customers"  rawValue={totalPaid}     format={fmt}              delay={180} />
        <MetricCard label="ROAS"            rawValue={roas}          format={(n) => n.toFixed(1) + "x"} sub={"CAC " + money(cac)} delay={240} />
      </div>

      {/* Revenue chart */}
      <div className="anim-chart" style={{ ...PANEL, marginTop: "1px", marginBottom: 40 }}>
        <p style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.12em", textTransform: "uppercase", color: "#4a4642", marginBottom: 20 }}>
          Revenue · Daily · Last 30 days
        </p>
        <ResponsiveContainer width="100%" height={190}>
          <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="revGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d4a843" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#d4a843" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 9, fill: "#4a4642", fontFamily: "var(--font-mono)" }}
              axisLine={false}
              tickLine={false}
              tickMargin={8}
            />
            <YAxis
              tick={{ fontSize: 9, fill: "#4a4642", fontFamily: "var(--font-mono)" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => "$" + v}
              tickMargin={4}
            />
            <Tooltip
              contentStyle={{
                background: "#0e0e11",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 2,
                boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
                fontFamily: "var(--font-mono)",
                fontSize: 11,
              }}
              labelStyle={{ color: "#8a8480", marginBottom: 4 }}
              formatter={(v) => [money(v as number), "Revenue"]}
              cursor={{ stroke: "rgba(212,168,67,0.3)", strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#d4a843"
              strokeWidth={1.5}
              fill="url(#revGold)"
              dot={false}
              activeDot={{ r: 3, fill: "#d4a843", strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* By client */}
      <div style={SECTION}>
        <p style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.12em", textTransform: "uppercase", color: "#4a4642", marginBottom: 16 }}>
          By Client
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, background: "rgba(255,255,255,0.07)" }}>
          {clientStats.map(({ client, views, revenue, paid, spend, videos: vcount }) => (
            <div key={client.id} style={{ background: "#0e0e11", padding: "22px 24px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: client.color, flexShrink: 0 }} />
                <span style={{ fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 500, color: "#ede9e0" }}>{client.name}</span>
                <span style={{ marginLeft: "auto", fontFamily: "var(--font-mono)", fontSize: 9, color: "#4a4642", letterSpacing: "0.06em" }}>{client.niche}</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px 8px" }}>
                {[
                  ["Views", fmt(views)],
                  ["Revenue", money(revenue)],
                  ["Paid", fmt(paid)],
                  ["Spend", money(spend)],
                  ["ROAS", spend > 0 ? (revenue / spend).toFixed(1) + "x" : "—"],
                  ["Videos", String(vcount)],
                ].map(([lbl, val]) => (
                  <div key={String(lbl)}>
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: "#4a4642", marginBottom: 4 }}>{lbl}</p>
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 500, color: "#ede9e0" }}>{val}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top videos */}
      <div style={{ ...SECTION, marginTop: 40 }}>
        <p style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.12em", textTransform: "uppercase", color: "#4a4642", marginBottom: 16 }}>
          Top Videos · By Views
        </p>
        <div style={{ border: "1px solid rgba(255,255,255,0.07)", background: "#0e0e11", overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {[["Title", "left"], ["Client", "left"], ["Views", "right"], ["Revenue", "right"], ["Date", "right"]].map(([h, align]) => (
                  <th key={h} style={{ ...TH, textAlign: align as "left" | "right" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topVideos.map((v, i) => {
                const c = clients.find((cl) => cl.id === v.clientId)
                return (
                  <tr
                    key={v.id}
                    style={{
                      borderBottom: i < topVideos.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
                      transition: "background 0.1s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.02)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <td style={{ padding: "11px 16px", fontFamily: "var(--font-sans)", fontSize: 12, color: "#ede9e0", maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.title}</td>
                    <td style={{ padding: "11px 16px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <span style={{ width: 5, height: 5, borderRadius: "50%", background: c?.color }} />
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "#8a8480" }}>{c?.name}</span>
                      </span>
                    </td>
                    <td style={{ padding: "11px 16px", textAlign: "right", fontFamily: "var(--font-mono)", fontSize: 12, color: "#ede9e0" }}>{fmt(v.views)}</td>
                    <td style={{ padding: "11px 16px", textAlign: "right", fontFamily: "var(--font-mono)", fontSize: 12, color: "#d4a843" }}>{money(v.revenue)}</td>
                    <td style={{ padding: "11px 16px", textAlign: "right", fontFamily: "var(--font-mono)", fontSize: 10, color: "#4a4642" }}>{v.date}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
