import type { Metadata, Viewport } from "next"
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "sonner"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["400", "500", "600", "700"],
})

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
})

export const metadata: Metadata = {
  title: "NEET-LAB — Your Personal NEET Lab",
  description:
    "AI-powered NEET 2026 prep: full syllabus tracking, PYQ intelligence, adaptive quizzes, and a smart timetable that adjusts to you.",
  generator: "v0.app",
  applicationName: "NEET-LAB",
  keywords: [
    "NEET 2026",
    "NEET prep",
    "AI study planner",
    "PYQ practice",
    "NCERT",
    "medical entrance",
  ],
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#030712",
  colorScheme: "dark",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrains.variable} bg-background`}
    >
      <body className="font-sans antialiased min-h-svh text-foreground">
        <div className="lab-bg" aria-hidden="true" />
        {children}
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--glass-strong)",
              border: "1px solid var(--border-strong)",
              color: "var(--foreground)",
              backdropFilter: "blur(16px)",
            },
          }}
        />
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
