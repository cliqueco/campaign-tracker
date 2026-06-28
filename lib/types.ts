export type FunnelStage = {
  id: string
  label: string
  metricKey: string
}

export type Client = {
  id: string
  name: string
  niche: string
  platform: "tiktok" | "instagram" | "both"
  funnel: FunnelStage[]
  color: string
}

export type VideoEntry = {
  id: string
  sourceId?: string  // TikTok video_id — used for TokPortal upsert deduplication
  clientId: string
  title: string
  date: string // ISO date
  views: number
  likes: number
  comments: number
  shares: number
  profileVisits: number
  clicks: number
  installs: number
  trials: number
  paid: number
  revenue: number
  videoCost: number
  notes: string
}

export type PlannerConfig = {
  videosPerMonth: number
  costPerVideo: number
  expectedViewsPerVideo: number
  clickThroughRate: number      // % of views that click
  installRate: number           // % of clicks that install
  trialRate: number             // % of installs that start trial
  trialConversionRate: number   // % of trials that go paid
  monthlyPrice: number
  annualPrice: number
  annualSplit: number           // % who choose annual
  monthlyChurn: number          // % of paid who churn per month
  months: number                // projection horizon
  existingMRR: number
}

export type DashboardStats = {
  totalViews: number
  totalRevenue: number
  totalSpend: number
  totalPaid: number
  roas: number
}
