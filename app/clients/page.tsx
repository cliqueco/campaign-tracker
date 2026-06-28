"use client"
import { useEffect, useState } from "react"
import { loadClients, saveClients, generateId, DEFAULT_CLIENTS } from "@/lib/store"
import { Client } from "@/lib/types"
import { Plus, RotateCcw } from "lucide-react"

const COLORS = ["#8b5cf6", "#f59e0b", "#10b981", "#3b82f6", "#ef4444", "#ec4899"]

const PRESET_FUNNELS = {
  app: [
    { id: "views", label: "Views", metricKey: "views" },
    { id: "profileVisits", label: "Profile Visits", metricKey: "profileVisits" },
    { id: "clicks", label: "Link Clicks", metricKey: "clicks" },
    { id: "installs", label: "Installs", metricKey: "installs" },
    { id: "trials", label: "Trials", metricKey: "trials" },
    { id: "paid", label: "Paid", metricKey: "paid" },
  ],
  organic: [
    { id: "views", label: "Views", metricKey: "views" },
    { id: "likes", label: "Likes", metricKey: "likes" },
    { id: "comments", label: "Comments", metricKey: "comments" },
    { id: "shares", label: "Shares", metricKey: "shares" },
    { id: "profileVisits", label: "Profile Visits", metricKey: "profileVisits" },
    { id: "paid", label: "Sales", metricKey: "paid" },
  ],
  ecom: [
    { id: "views", label: "Views", metricKey: "views" },
    { id: "clicks", label: "Link Clicks", metricKey: "clicks" },
    { id: "paid", label: "Purchases", metricKey: "paid" },
  ],
}

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([])
  const [editing, setEditing] = useState<string | null>(null)
  const [newName, setNewName] = useState("")
  const [newNiche, setNewNiche] = useState("")
  const [newFunnel, setNewFunnel] = useState<"app" | "organic" | "ecom">("app")
  const [newColor, setNewColor] = useState(COLORS[0])

  useEffect(() => {
    setClients(loadClients())
  }, [])

  function addClient() {
    if (!newName) return
    const c: Client = {
      id: newName.toLowerCase().replace(/\s+/g, "-"),
      name: newName,
      niche: newNiche,
      platform: "tiktok",
      color: newColor,
      funnel: PRESET_FUNNELS[newFunnel].map((s) => ({ ...s, id: generateId() })),
    }
    const next = [...clients, c]
    saveClients(next)
    setClients(next)
    setNewName("")
    setNewNiche("")
  }

  function resetToDefaults() {
    saveClients(DEFAULT_CLIENTS)
    setClients(DEFAULT_CLIENTS)
  }

  const inputCls = "rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-violet-500"

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Clients</h1>
        <p className="text-sm text-zinc-500 mt-1">Manage client profiles and funnel definitions.</p>
      </div>

      {/* Existing clients */}
      <div className="space-y-3">
        {clients.map((c) => (
          <div key={c.id} className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full shrink-0" style={{ background: c.color }} />
              <div className="flex-1">
                <p className="font-semibold text-white">{c.name}</p>
                <p className="text-xs text-zinc-500">{c.niche}</p>
              </div>
              <span className="text-xs text-zinc-600 capitalize">{c.platform}</span>
            </div>
            <div className="mt-3 flex gap-1.5 flex-wrap">
              {c.funnel.map((s, i) => (
                <span key={s.id} className="text-xs rounded-full px-2 py-0.5 bg-zinc-800 text-zinc-400">
                  {i + 1}. {s.label}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Add client */}
      <div className="rounded-xl border border-zinc-700 border-dashed bg-zinc-900/50 p-5 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-300">Add Client</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Name</label>
            <input className={inputCls + " w-full"} placeholder="Brand name" value={newName} onChange={(e) => setNewName(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Niche</label>
            <input className={inputCls + " w-full"} placeholder="e.g. Health supplements" value={newNiche} onChange={(e) => setNewNiche(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Funnel type</label>
            <select
              className={inputCls + " w-full"}
              value={newFunnel}
              onChange={(e) => setNewFunnel(e.target.value as typeof newFunnel)}
            >
              <option value="app">App (Views → Install → Trial → Paid)</option>
              <option value="organic">Organic (Views → Engagement → Sales)</option>
              <option value="ecom">Ecom (Views → Click → Purchase)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Color</label>
            <div className="flex gap-2 mt-1">
              {COLORS.map((col) => (
                <button
                  key={col}
                  onClick={() => setNewColor(col)}
                  className="w-6 h-6 rounded-full transition-transform"
                  style={{
                    background: col,
                    transform: newColor === col ? "scale(1.25)" : "scale(1)",
                    outline: newColor === col ? "2px solid white" : "none",
                    outlineOffset: 2,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={addClient} className="flex items-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-500 px-4 py-2 text-sm font-medium text-white transition-colors">
            <Plus size={14} /> Add Client
          </button>
          <button onClick={resetToDefaults} className="flex items-center gap-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors">
            <RotateCcw size={13} /> Reset to Defaults
          </button>
        </div>
      </div>

      <p className="text-xs text-zinc-700">
        TokPortal integration ready — analytics pull will map to these client IDs when wired.
      </p>
    </div>
  )
}
