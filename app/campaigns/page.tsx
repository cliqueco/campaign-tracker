"use client"
import { useEffect, useState } from "react"
import { loadVideos, loadClients, saveVideos, generateId } from "@/lib/store"
import { VideoEntry, Client } from "@/lib/types"
import { fmt, money, convRate, sumField } from "@/lib/utils"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts"
import { Plus, Trash2, ChevronRight } from "lucide-react"

type SortKey = keyof VideoEntry
type SortDir = "asc" | "desc"

const PANEL = {
  background: "#0e0e11",
  border: "1px solid rgba(255,255,255,0.07)",
}

const MONO_LABEL = {
  fontFamily: "var(--font-mono)",
  fontSize: "9px",
  letterSpacing: "0.12em",
  textTransform: "uppercase" as const,
  color: "#4a4642",
}

export default function Campaigns() {
  const [clients, setClients] = useState<Client[]>([])
  const [videos, setVideos] = useState<VideoEntry[]>([])
  const [activeClient, setActiveClient] = useState<string>("")
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({ key: "views", dir: "desc" })
  const [showForm, setShowForm] = useState(false)
  const [newEntry, setNewEntry] = useState<Partial<VideoEntry>>({})

  useEffect(() => {
    const cls = loadClients()
    setClients(cls)
    setActiveClient(cls[0]?.id ?? "")
    setVideos(loadVideos())
  }, [])

  const client = clients.find((c) => c.id === activeClient)
  const clientVideos = videos.filter((v) => v.clientId === activeClient)

  const sorted = [...clientVideos].sort((a, b) => {
    const av = Number(a[sort.key]) || 0
    const bv = Number(b[sort.key]) || 0
    return sort.dir === "desc" ? bv - av : av - bv
  })

  function toggleSort(key: SortKey) {
    setSort((s) => ({ key, dir: s.key === key && s.dir === "desc" ? "asc" : "desc" }))
  }

  const funnel = client?.funnel ?? []
  const funnelData = funnel.map((stage, i) => {
    const val = sumField(clientVideos, stage.metricKey as keyof VideoEntry)
    const prev = i > 0 ? sumField(clientVideos, funnel[i - 1].metricKey as keyof VideoEntry) : null
    const rate = prev !== null ? convRate(val, prev) : null
    return { stage, val, rate }
  })

  const chartData = [...clientVideos]
    .sort((a, b) => b.views - a.views)
    .slice(0, 8)
    .map((v) => ({ name: v.title.slice(0, 20) + "…", views: v.views, revenue: v.revenue }))

  function handleAdd() {
    if (!newEntry.title || !newEntry.date) return
    const entry: VideoEntry = {
      id: generateId(),
      clientId: activeClient,
      title: newEntry.title ?? "",
      date: newEntry.date ?? "",
      views: Number(newEntry.views ?? 0),
      likes: Number(newEntry.likes ?? 0),
      comments: Number(newEntry.comments ?? 0),
      shares: Number(newEntry.shares ?? 0),
      profileVisits: Number(newEntry.profileVisits ?? 0),
      clicks: Number(newEntry.clicks ?? 0),
      installs: Number(newEntry.installs ?? 0),
      trials: Number(newEntry.trials ?? 0),
      paid: Number(newEntry.paid ?? 0),
      revenue: Number(newEntry.revenue ?? 0),
      videoCost: Number(newEntry.videoCost ?? 0),
      notes: newEntry.notes ?? "",
    }
    const next = [...videos, entry]
    saveVideos(next)
    setVideos(next)
    setNewEntry({})
    setShowForm(false)
  }

  function handleDelete(id: string) {
    const next = videos.filter((v) => v.id !== id)
    saveVideos(next)
    setVideos(next)
  }

  const funnelKeys = funnel.map((s) => s.metricKey)
  type FormField = { key: keyof VideoEntry; label: string; always?: boolean }
  const allFormFields: FormField[] = [
    { key: "title", label: "Title", always: true },
    { key: "date", label: "Date", always: true },
    { key: "videoCost", label: "Video Cost ($)", always: true },
    { key: "views", label: "Views" },
    { key: "likes", label: "Likes" },
    { key: "comments", label: "Comments" },
    { key: "shares", label: "Shares" },
    { key: "profileVisits", label: "Profile Visits" },
    { key: "clicks", label: "Link Clicks" },
    { key: "installs", label: "Installs" },
    { key: "trials", label: "Trials" },
    { key: "paid", label: "Paid Conversions" },
    { key: "revenue", label: "Revenue ($)" },
  ]
  const formFields = allFormFields.filter((f) => f.always || funnelKeys.includes(f.key))

  const inputStyle = {
    width: "100%",
    background: "#0e0e11",
    border: "1px solid rgba(255,255,255,0.1)",
    padding: "7px 10px",
    fontSize: 12,
    color: "#ede9e0",
    fontFamily: "var(--font-mono)",
    outline: "none",
    transition: "border-color 0.15s",
  }

  const tableCols = [
    { key: "title", label: "Title", align: "left" as const },
    { key: "date", label: "Date", align: "right" as const },
    { key: "views", label: "Views", align: "right" as const },
    ...funnel.slice(1).map((s) => ({ key: s.metricKey, label: s.label, align: "right" as const })),
    { key: "revenue", label: "Revenue", align: "right" as const },
    { key: "videoCost", label: "Cost", align: "right" as const },
  ]

  return (
    <div style={{ maxWidth: 1100 }}>
      {/* Header */}
      <div className="anim-1" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 36 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 38, fontWeight: 400, fontStyle: "italic", color: "#ede9e0", lineHeight: 1, letterSpacing: "-0.01em", marginBottom: 6 }}>
            Campaigns
          </h1>
          <p style={{ ...MONO_LABEL }}>Funnel breakdown by client</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: showForm ? "#0e0e11" : "#d4a843",
            color: showForm ? "#d4a843" : "#080809",
            border: "1px solid rgba(212,168,67,0.4)",
            padding: "8px 16px",
            fontSize: 12,
            fontFamily: "var(--font-mono)",
            fontWeight: 500,
            letterSpacing: "0.06em",
            cursor: "pointer",
            transition: "all 0.15s",
          }}
        >
          <Plus size={12} />
          {showForm ? "Cancel" : "Add Video"}
        </button>
      </div>

      {/* Client tabs */}
      <div className="anim-2" style={{ display: "flex", gap: 1, marginBottom: 1, background: "rgba(255,255,255,0.07)" }}>
        {clients.map((c) => {
          const active = activeClient === c.id
          return (
            <button
              key={c.id}
              onClick={() => setActiveClient(c.id)}
              style={{
                padding: "9px 20px",
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.08em",
                fontWeight: 500,
                cursor: "pointer",
                border: "none",
                transition: "all 0.15s",
                background: active ? "#0e0e11" : "transparent",
                color: active ? "#ede9e0" : "#4a4642",
                borderBottom: active ? `2px solid ${c.color}` : "2px solid transparent",
                display: "flex",
                alignItems: "center",
                gap: 7,
              }}
            >
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: active ? c.color : "#4a4642", transition: "background 0.15s" }} />
              {c.name}
            </button>
          )
        })}
      </div>

      {/* Add form */}
      {showForm && (
        <div style={{ ...PANEL, padding: 24, marginBottom: 1 }} className="anim-1">
          <p style={{ ...MONO_LABEL, marginBottom: 16 }}>New Entry — {client?.name}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            {formFields.map(({ key, label }) => (
              <div key={key}>
                <label style={{ ...MONO_LABEL, display: "block", marginBottom: 6 }}>{label}</label>
                <input
                  type={key === "date" ? "date" : key === "title" || key === "notes" ? "text" : "number"}
                  style={inputStyle}
                  value={(newEntry[key] as string | number) ?? ""}
                  onChange={(e) => setNewEntry((p) => ({ ...p, [key]: e.target.value }))}
                  placeholder={key === "title" ? "Video title" : "0"}
                  onFocus={(e) => (e.target.style.borderColor = "rgba(212,168,67,0.5)")}
                  onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
                />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button
              onClick={handleAdd}
              style={{ background: "#d4a843", color: "#080809", border: "none", padding: "8px 18px", fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 500, letterSpacing: "0.08em", cursor: "pointer" }}
            >
              Save Entry
            </button>
            <button
              onClick={() => setShowForm(false)}
              style={{ background: "transparent", color: "#4a4642", border: "1px solid rgba(255,255,255,0.08)", padding: "8px 16px", fontFamily: "var(--font-mono)", fontSize: 11, cursor: "pointer" }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Funnel stages */}
      <div className="anim-3" style={{ ...PANEL, padding: 24, marginBottom: 1 }}>
        <p style={{ ...MONO_LABEL, marginBottom: 20 }}>Funnel — {client?.name}</p>
        <div style={{ display: "flex", alignItems: "center", overflowX: "auto", gap: 0 }}>
          {funnelData.map(({ stage, val, rate }, i) => {
            const pct = funnelData[0].val > 0 ? val / funnelData[0].val : 0
            return (
              <div key={stage.id} style={{ display: "flex", alignItems: "center" }}>
                <div style={{ padding: "16px 20px", borderRight: i < funnelData.length - 1 ? "1px solid rgba(255,255,255,0.07)" : "none", minWidth: 120 }}>
                  <p style={{ ...MONO_LABEL, marginBottom: 8 }}>{stage.label}</p>
                  <p style={{ fontFamily: "var(--font-mono)", fontSize: 22, fontWeight: 500, color: "#ede9e0", lineHeight: 1, marginBottom: 6 }}>
                    {fmt(val)}
                  </p>
                  {rate !== null && (
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: rate > 20 ? "#52d48a" : rate > 5 ? "#d4a843" : "#e86b6b" }}>
                      {rate.toFixed(1)}%
                    </p>
                  )}
                  {/* Progress bar */}
                  <div style={{ marginTop: 10, height: 2, background: "rgba(255,255,255,0.07)" }}>
                    <div style={{ height: 2, width: `${pct * 100}%`, background: "#d4a843", transition: "width 0.6s ease", opacity: 0.7 }} />
                  </div>
                </div>
                {i < funnelData.length - 1 && (
                  <ChevronRight size={12} style={{ color: "#2a2825", flexShrink: 0, margin: "0 4px" }} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Chart */}
      <div className="anim-chart" style={{ ...PANEL, padding: "24px 24px 16px", marginBottom: 1 }}>
        <p style={{ ...MONO_LABEL, marginBottom: 20 }}>Top 8 Videos — Views · Revenue</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} margin={{ left: -4, right: 4, top: 0, bottom: 0 }} barCategoryGap="28%">
            <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#4a4642", fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fontSize: 9, fill: "#4a4642", fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} tickFormatter={fmt} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 9, fill: "#4a4642", fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} tickFormatter={(v) => "$" + v} />
            <Tooltip
              contentStyle={{ background: "#0e0e11", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 2, fontFamily: "var(--font-mono)", fontSize: 11 }}
              formatter={(v, name) => [name === "revenue" ? money(v as number) : fmt(v as number), String(name)]}
              cursor={{ fill: "rgba(255,255,255,0.02)" }}
            />
            <Bar yAxisId="left" dataKey="views" fill="#d4a843" fillOpacity={0.8} radius={0} />
            <Bar yAxisId="right" dataKey="revenue" fill="#52d48a" fillOpacity={0.7} radius={0} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div className="anim-4" style={{ ...PANEL, overflowX: "auto" }}>
        <div style={{ padding: "20px 24px 12px" }}>
          <p style={{ ...MONO_LABEL }}>All Videos ({clientVideos.length})</p>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", whiteSpace: "nowrap" }}>
          <thead>
            <tr style={{ borderTop: "1px solid rgba(255,255,255,0.07)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
              {tableCols.map(({ key, label, align }) => (
                <th
                  key={key}
                  onClick={() => toggleSort(key as SortKey)}
                  style={{
                    ...MONO_LABEL,
                    padding: "9px 14px",
                    textAlign: align,
                    cursor: "pointer",
                    userSelect: "none",
                    transition: "color 0.1s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#8a8480")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#4a4642")}
                >
                  {label} {sort.key === key ? (sort.dir === "desc" ? "↓" : "↑") : ""}
                </th>
              ))}
              <th style={{ width: 32 }} />
            </tr>
          </thead>
          <tbody>
            {sorted.map((v, i) => (
              <tr
                key={v.id}
                style={{ borderBottom: i < sorted.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none", transition: "background 0.1s" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.015)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <td style={{ padding: "9px 14px", fontFamily: "var(--font-sans)", fontSize: 12, color: "#ede9e0", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis" }}>{v.title}</td>
                <td style={{ padding: "9px 14px", textAlign: "right", fontFamily: "var(--font-mono)", fontSize: 10, color: "#4a4642" }}>{v.date}</td>
                <td style={{ padding: "9px 14px", textAlign: "right", fontFamily: "var(--font-mono)", fontSize: 12, color: "#ede9e0" }}>{fmt(v.views)}</td>
                {funnel.slice(1).map((s) => (
                  <td key={s.id} style={{ padding: "9px 14px", textAlign: "right", fontFamily: "var(--font-mono)", fontSize: 12, color: "#8a8480" }}>
                    {fmt(Number(v[s.metricKey as keyof VideoEntry]) || 0)}
                  </td>
                ))}
                <td style={{ padding: "9px 14px", textAlign: "right", fontFamily: "var(--font-mono)", fontSize: 12, color: "#d4a843" }}>{money(v.revenue)}</td>
                <td style={{ padding: "9px 14px", textAlign: "right", fontFamily: "var(--font-mono)", fontSize: 11, color: "#4a4642" }}>{money(v.videoCost)}</td>
                <td style={{ padding: "9px 14px" }}>
                  <button
                    onClick={() => handleDelete(v.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#2a2825", padding: 0, transition: "color 0.1s" }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#e86b6b")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "#2a2825")}
                  >
                    <Trash2 size={12} />
                  </button>
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={20} style={{ padding: "40px 14px", textAlign: "center", fontFamily: "var(--font-mono)", fontSize: 11, color: "#2a2825" }}>
                  No videos yet. Add one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
