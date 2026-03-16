import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "TrustCircle - Verified Playdates",
  description: "Connect with verified parents in your community and create safe, trusted playdates for your children.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-50 text-gray-900">
        {children}
      </body>
    </html>
  )
}
