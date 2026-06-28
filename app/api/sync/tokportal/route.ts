import { NextResponse } from "next/server"
import { VideoEntry } from "@/lib/types"

const BASE = "https://app.tokportal.com/api/ext"

const ACCOUNT_MAP: { accountId: string; clientId: string; defaultCost: number }[] = [
  {
    accountId: process.env.TOKPORTAL_AFFIE_ACCOUNT_ID ?? "109ad5d8-00d1-47ec-8c1f-0ffcf293f531",
    clientId: "affie",
    defaultCost: 2,
  },
]

function toIsoDate(raw: string | null | undefined): string {
  if (!raw) return new Date().toISOString().slice(0, 10)
  return raw.slice(0, 10)
}

function deriveTitle(v: TokPortalVideo): string {
  const t = v.analytics_v2?.title
  if (t && t.trim()) return t.trim()
  const desc = v.description ?? v.analytics_v2?.description ?? ""
  const first = desc.split("\n")[0].replace(/#\S+/g, "").trim()
  return first.slice(0, 80) || v.video_id
}

type TokPortalVideo = {
  id: string
  video_id: string
  upload_date: string
  description?: string
  views: number
  likes: number
  comments: number
  shares: number
  analytics_v2?: {
    title?: string
    description?: string
    published_at?: string
  }
}

export async function GET() {
  const apiKey = process.env.TOKPORTAL_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: "TOKPORTAL_API_KEY not set" }, { status: 500 })
  }

  const results: VideoEntry[] = []

  for (const { accountId, clientId, defaultCost } of ACCOUNT_MAP) {
    let page = 1
    let totalPages = 1

    while (page <= totalPages) {
      const res = await fetch(
        `${BASE}/accounts/${accountId}/analytics/videos?per_page=50&page=${page}`,
        { headers: { "X-API-Key": apiKey }, next: { revalidate: 0 } }
      )

      if (!res.ok) {
        return NextResponse.json(
          { error: `TokPortal error ${res.status} for account ${accountId}` },
          { status: 502 }
        )
      }

      const body = await res.json()
      totalPages = body.pagination?.total_pages ?? 1

      const videos: TokPortalVideo[] = body.data ?? []
      for (const v of videos) {
        const entry: VideoEntry = {
          id: `tp_${v.video_id}`,
          sourceId: v.video_id,
          clientId,
          title: deriveTitle(v),
          date: toIsoDate(v.upload_date ?? v.analytics_v2?.published_at),
          views: v.views ?? 0,
          likes: v.likes ?? 0,
          comments: v.comments ?? 0,
          shares: v.shares ?? 0,
          profileVisits: 0,
          clicks: 0,
          installs: 0,
          trials: 0,
          paid: 0,
          revenue: 0,
          videoCost: defaultCost,
          notes: "",
        }
        results.push(entry)
      }

      page++
    }
  }

  return NextResponse.json({ videos: results, synced: results.length })
}
