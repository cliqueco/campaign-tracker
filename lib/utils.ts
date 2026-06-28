import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { VideoEntry } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function fmt(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M"
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K"
  return n.toLocaleString()
}

export function money(n: number): string {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function pct(n: number): string {
  return n.toFixed(2) + "%"
}

export function sumField(videos: VideoEntry[], key: keyof VideoEntry): number {
  return videos.reduce((acc, v) => acc + (Number(v[key]) || 0), 0)
}

export function convRate(num: number, den: number): number {
  return den === 0 ? 0 : (num / den) * 100
}
