import Link from "next/link"
import Script from "next/script"
import {
  ogImage,
  siteDescription,
  siteName,
  siteUrl,
  websiteJsonLd,
} from "lib/seo"
import { JsonLd } from "components/elements/json-ld"
import { cssVariables } from "lib/design"
import "./reset.css"
import "./theme.css"

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: [
    "法案",
    "法令",
    "パブリックコメント",
    "政策",
    "国会",
    "官報",
    "e-Gov",
  ],
  authors: [{ name: siteName }],
  creator: siteName,
  publisher: siteName,
  openGraph: {
    title: siteName,
    description: siteDescription,
    url: siteUrl,
    siteName,
    locale: "ja_JP",
    type: "website",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: siteDescription,
    images: [ogImage.url],
  },
  formatDetection: {
    telephone: false,
  },
}

const navLinks = [
  { href: "/", label: "ホーム" },
  { href: "/bills/", label: "法案" },
  { href: "/gantt/", label: "ガントチャート" },
  { href: "/laws/", label: "法令" },
  { href: "/public-comments/", label: "パブリックコメント" },
  { href: "/themes/", label: "テーマ" },
  { href: "/glossary/", label: "用語集" },
  { href: "/search/", label: "検索" },
  { href: "/watchlist/", label: "ウォッチリスト" },
]

const googleAnalyticsId = "G-2G15942RCJ"
const googleAdsenseClient = "ca-pub-6542845006087970"

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="ja">
      <head>
        <style>{cssVariables}</style>
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${googleAdsenseClient}`}
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${googleAnalyticsId}');
          `}
        </Script>
        <JsonLd data={websiteJsonLd()} />
        <header className="site-header">
          <div className="container site-header-inner">
            <Link href="/" className="brand">
              Relaw
            </Link>
            <span className="brand-tagline">
              法案・法令ライフサイクルモニタリング
            </span>
            <nav style={{ marginLeft: "auto" }}>
              <ul className="site-nav">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </header>
        <main className="site-main">
          <div className="container">{children}</div>
        </main>
        <footer className="site-footer">
          <div className="container">
            <p>
              Relaw — 法案・法令ライフサイクルモニタリング。
              データはすべて公的情報源から毎日収集。
            </p>
          </div>
        </footer>
      </body>
    </html>
  )
}
export default RootLayout
