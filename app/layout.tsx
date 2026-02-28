import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'UIGen v2 - AI-Powered UI Development Tool',
  description: 'Prototype-driven specification development with AI',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  )
}
