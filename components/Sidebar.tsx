"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, TrendingUp, Calculator, Users } from "lucide-react"
import { cn } from "@/lib/utils"

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/campaigns", label: "Campaigns", icon: TrendingUp },
  { href: "/planner", label: "Planner", icon: Calculator },
  { href: "/clients", label: "Clients", icon: Users },
]

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside
      className="w-52 shrink-0 flex flex-col"
      style={{
        background: "#0a0a0d",
        borderRight: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* Wordmark */}
      <div className="px-6 pt-7 pb-6" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <span
          className="block text-[15px] font-medium tracking-[0.01em]"
          style={{ color: "#ede9e0", fontFamily: "var(--font-sans)" }}
        >
          Campaign Tracker
        </span>
        <span
          className="block text-[10px] mt-0.5 tracking-[0.12em] uppercase"
          style={{ color: "#4a4642", fontFamily: "var(--font-mono)" }}
        >
          TikTok · Funnel · Revenue
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 flex flex-col gap-0.5">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group relative flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium transition-all duration-150",
                active ? "" : "hover:bg-white/[0.025]"
              )}
              style={{
                color: active ? "#d4a843" : "#6b6662",
                borderLeft: active ? "1.5px solid #d4a843" : "1.5px solid transparent",
                borderRadius: "2px",
              }}
            >
              <Icon
                size={13}
                style={{ color: active ? "#d4a843" : "#4a4642", transition: "color 0.15s" }}
                className={active ? "" : "group-hover:text-[#8a8480]"}
              />
              <span style={{ transition: "color 0.15s" }} className={active ? "" : "group-hover:text-[#ede9e0]/60"}>
                {label}
              </span>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div
        className="px-6 py-4"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
      >
        <span
          className="block text-[10px] tracking-[0.08em] uppercase leading-relaxed"
          style={{ color: "#2e2c2a", fontFamily: "var(--font-mono)" }}
        >
          Local storage
          <br />
          TokPortal ready
        </span>
      </div>
    </aside>
  )
}
