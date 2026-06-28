"use client"
import { Client, VideoEntry, PlannerConfig } from "./types"

const CLIENTS_KEY = "ct_clients"
const VIDEOS_KEY = "ct_videos"
const PLANNER_KEY = "ct_planner"

export const DEFAULT_CLIENTS: Client[] = [
  {
    id: "affie",
    name: "Affie",
    niche: "Manifestation / Wellness App",
    platform: "both",
    color: "#8b5cf6",
    funnel: [
      { id: "views", label: "Views", metricKey: "views" },
      { id: "profileVisits", label: "Profile Visits", metricKey: "profileVisits" },
      { id: "clicks", label: "Link Clicks", metricKey: "clicks" },
      { id: "installs", label: "Installs", metricKey: "installs" },
      { id: "trials", label: "Trials", metricKey: "trials" },
      { id: "paid", label: "Paid", metricKey: "paid" },
    ],
  },
  {
    id: "daimon",
    name: "Daimon",
    niche: "Relationship / Slideshow",
    platform: "tiktok",
    color: "#f59e0b",
    funnel: [
      { id: "views", label: "Views", metricKey: "views" },
      { id: "likes", label: "Likes", metricKey: "likes" },
      { id: "comments", label: "Comments", metricKey: "comments" },
      { id: "shares", label: "Shares", metricKey: "shares" },
      { id: "profileVisits", label: "Profile Visits", metricKey: "profileVisits" },
      { id: "paid", label: "Sales", metricKey: "paid" },
    ],
  },
]

export const DEFAULT_PLANNER: PlannerConfig = {
  videosPerMonth: 60,
  costPerVideo: 2,
  expectedViewsPerVideo: 5000,
  clickThroughRate: 2.5,
  installRate: 30,
  trialRate: 80,
  trialConversionRate: 25,
  monthlyPrice: 9.99,
  annualPrice: 49.99,
  annualSplit: 30,
  monthlyChurn: 8,
  months: 12,
  existingMRR: 0,
}

function isBrowser() {
  return typeof window !== "undefined"
}

export function loadClients(): Client[] {
  if (!isBrowser()) return DEFAULT_CLIENTS
  try {
    const raw = localStorage.getItem(CLIENTS_KEY)
    return raw ? JSON.parse(raw) : DEFAULT_CLIENTS
  } catch {
    return DEFAULT_CLIENTS
  }
}

export function saveClients(clients: Client[]) {
  if (!isBrowser()) return
  localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients))
}

export function loadVideos(): VideoEntry[] {
  if (!isBrowser()) return []
  try {
    const raw = localStorage.getItem(VIDEOS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveVideos(videos: VideoEntry[]) {
  if (!isBrowser()) return
  localStorage.setItem(VIDEOS_KEY, JSON.stringify(videos))
}

export function loadPlanner(): PlannerConfig {
  if (!isBrowser()) return DEFAULT_PLANNER
  try {
    const raw = localStorage.getItem(PLANNER_KEY)
    return raw ? { ...DEFAULT_PLANNER, ...JSON.parse(raw) } : DEFAULT_PLANNER
  } catch {
    return DEFAULT_PLANNER
  }
}

export function savePlanner(config: PlannerConfig) {
  if (!isBrowser()) return
  localStorage.setItem(PLANNER_KEY, JSON.stringify(config))
}

export function generateId() {
  return Math.random().toString(36).slice(2, 10)
}
