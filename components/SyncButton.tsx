"use client"
import { useState } from "react"
import { VideoEntry } from "@/lib/types"
import { loadVideos, saveVideos } from "@/lib/store"

type Props = {
  onSync: (videos: VideoEntry[]) => void
}

export function SyncButton({ onSync }: Props) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle")
  const [count, setCount] = useState(0)

  async function handleSync() {
    setState("loading")
    try {
      const res = await fetch("/api/sync/tokportal")
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const { videos: incoming }: { videos: VideoEntry[] } = await res.json()

      const existing = loadVideos()
      const bySourceId = new Map(existing.filter((v) => v.sourceId).map((v) => [v.sourceId!, v]))
      const byId = new Map(existing.map((v) => [v.id, v]))

      const updated: VideoEntry[] = [...existing]
      let newCount = 0

      for (const incoming_v of incoming) {
        const match = incoming_v.sourceId
          ? bySourceId.get(incoming_v.sourceId) ?? byId.get(incoming_v.id)
          : byId.get(incoming_v.id)

        if (match) {
          // Update TikTok metrics only — preserve user-entered conversion data
          const idx = updated.findIndex((v) => v.id === match.id)
          updated[idx] = {
            ...match,
            views: incoming_v.views,
            likes: incoming_v.likes,
            comments: incoming_v.comments,
            shares: incoming_v.shares,
            sourceId: incoming_v.sourceId,
          }
        } else {
          updated.push(incoming_v)
          newCount++
        }
      }

      saveVideos(updated)
      setCount(newCount)
      setState("done")
      onSync(updated)

      setTimeout(() => setState("idle"), 3000)
    } catch {
      setState("error")
      setTimeout(() => setState("idle"), 3000)
    }
  }

  const label =
    state === "loading" ? "Syncing…"
    : state === "done" ? `Synced · ${count > 0 ? `+${count} new` : "up to date"}`
    : state === "error" ? "Sync failed"
    : "Sync TokPortal"

  const color =
    state === "done" ? "#52d48a"
    : state === "error" ? "#e86b6b"
    : "#4a4642"

  return (
    <button
      onClick={handleSync}
      disabled={state === "loading"}
      style={{
        background: "transparent",
        border: "1px solid rgba(255,255,255,0.07)",
        padding: "6px 14px",
        fontFamily: "var(--font-mono)",
        fontSize: "9px",
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        color,
        cursor: state === "loading" ? "default" : "pointer",
        transition: "color 0.2s, border-color 0.2s",
        whiteSpace: "nowrap",
      }}
      onMouseEnter={(e) => {
        if (state === "idle") {
          e.currentTarget.style.color = "#ede9e0"
          e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"
        }
      }}
      onMouseLeave={(e) => {
        if (state === "idle") {
          e.currentTarget.style.color = "#4a4642"
          e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"
        }
      }}
    >
      {state === "loading" && (
        <span style={{ display: "inline-block", marginRight: 6, animation: "spin 1s linear infinite" }}>⟳</span>
      )}
      {label}
    </button>
  )
}
