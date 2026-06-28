import { VideoEntry } from "./types"
import { generateId } from "./store"

// Generates realistic-looking seed data so the app isn't empty on first load
export function generateSeedVideos(): VideoEntry[] {
  const entries: VideoEntry[] = []

  const affieVideos = [
    "She manifested her dream job in 3 days",
    "What nobody tells you about the 369 method",
    "POV: your subconscious is working overnight",
    "I did this every morning for 30 days",
    "Affirmations that actually hit different",
    "Why your manifestations aren't working",
    "This changed my morning routine forever",
    "The law of assumption explained simply",
  ]

  const daimonVideos = [
    "Signs he's thinking about you right now",
    "If they left, read this",
    "What your silence is doing to him",
    "Feminine energy that makes him chase",
    "This is why he pulled away",
    "She stopped chasing and this happened",
    "The text that makes him miss you",
    "High value woman traits he can't ignore",
  ]

  const now = new Date()

  affieVideos.forEach((title, i) => {
    const date = new Date(now)
    date.setDate(date.getDate() - i * 2 - 1)
    const views = Math.floor(3000 + Math.random() * 80000)
    const profileVisits = Math.floor(views * (0.04 + Math.random() * 0.06))
    const clicks = Math.floor(profileVisits * (0.15 + Math.random() * 0.2))
    const installs = Math.floor(clicks * (0.25 + Math.random() * 0.25))
    const trials = Math.floor(installs * (0.6 + Math.random() * 0.25))
    const paid = Math.floor(trials * (0.18 + Math.random() * 0.15))
    const videoCost = 2 + Math.floor(Math.random() * 3)

    entries.push({
      id: generateId(),
      clientId: "affie",
      title,
      date: date.toISOString().slice(0, 10),
      views,
      likes: Math.floor(views * (0.04 + Math.random() * 0.06)),
      comments: Math.floor(views * (0.005 + Math.random() * 0.01)),
      shares: Math.floor(views * (0.008 + Math.random() * 0.015)),
      profileVisits,
      clicks,
      installs,
      trials,
      paid,
      revenue: paid * 9.99,
      videoCost,
      notes: "",
    })
  })

  daimonVideos.forEach((title, i) => {
    const date = new Date(now)
    date.setDate(date.getDate() - i * 1 - 1)
    const views = Math.floor(5000 + Math.random() * 200000)
    const likes = Math.floor(views * (0.05 + Math.random() * 0.08))
    const comments = Math.floor(views * (0.008 + Math.random() * 0.015))
    const shares = Math.floor(views * (0.01 + Math.random() * 0.02))
    const profileVisits = Math.floor(views * (0.02 + Math.random() * 0.04))
    const paid = Math.floor(profileVisits * 0.005 * Math.random())
    const videoCost = 1

    entries.push({
      id: generateId(),
      clientId: "daimon",
      title,
      date: date.toISOString().slice(0, 10),
      views,
      likes,
      comments,
      shares,
      profileVisits,
      clicks: 0,
      installs: 0,
      trials: 0,
      paid,
      revenue: paid * 27,
      videoCost,
      notes: "",
    })
  })

  return entries
}
