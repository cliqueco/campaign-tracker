import type { Metadata } from "next"
import { Cormorant_Garamond, DM_Sans, DM_Mono } from "next/font/google"
import "./globals.css"
import { Sidebar } from "@/components/Sidebar"

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
})
const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
})
const mono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "Campaign Tracker",
  description: "TikTok funnel tracker & revenue planner",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${display.variable} ${sans.variable} ${mono.variable} min-h-screen bg-background text-foreground`}>
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 overflow-auto p-7 lg:p-10">{children}</main>
        </div>
      </body>
    </html>
  )
}
