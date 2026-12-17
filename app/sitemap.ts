import type { MetadataRoute } from "next"
import {
  getBills,
  getDataUpdatedAt,
  getLaws,
  getLawsByEnforcementMonth,
  getLawsByEnforcementYear,
  getLawsByPromulgationYear,
  getSessions,
} from "lib/data"
import { themes } from "lib/themes"
import { glossary } from "lib/glossary"
import { absoluteUrl } from "lib/seo"

export const dynamic = "force-static"

const staticRoutes = [
  "/",
  "/bills/",
  "/gantt/",
  "/glossary/",
  "/laws/",
  "/laws/enacted/",
  "/laws/enforced/",
  "/laws/upcoming/",
  "/public-comments/",
  "/themes/",
]

const listRoutes = (): string[] => [
  ...getSessions().map((session) => `/bills/${session}/`),
  ...themes.map((theme) => `/themes/${theme.slug}/`),
  ...[...getLawsByPromulgationYear().keys()].map(
    (year) => `/laws/enacted/${year}/`
  ),
  ...glossary.map((term) => `/glossary/${term.slug}/`),
  ...[...getLawsByEnforcementYear().keys()].map(
    (year) => `/laws/enforced/${year}/`
  ),
  ...[...getLawsByEnforcementMonth().keys()].map(
    (key) => `/laws/enforced/${key.replace("-", "/")}/`
  ),
]

// 一覧ページの更新日時は収集データの最終更新日時とする (ビルド時刻にしない)
// ponytail: 単一ファイル。URL が 50,000 件に近づいたら generateSitemaps で分割する
const sitemap = (): MetadataRoute.Sitemap => {
  const dataUpdatedAt = new Date(getDataUpdatedAt())
  return [
    ...staticRoutes.map((route) => ({
      url: absoluteUrl(route),
      lastModified: dataUpdatedAt,
      changeFrequency: "daily" as const,
      priority: route === "/" ? 1 : 0.8,
    })),
    ...listRoutes().map((route) => ({
      url: absoluteUrl(route),
      lastModified: dataUpdatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...getBills().map((bill) => ({
      url: absoluteUrl(`/bills/${bill.id}/`),
      lastModified: new Date(bill.updatedAt),
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...getLaws().map((law) => ({
      url: absoluteUrl(`/laws/${law.id}/`),
      lastModified: new Date(law.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ]
}

export default sitemap
