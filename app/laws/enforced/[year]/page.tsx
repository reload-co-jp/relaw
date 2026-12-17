import { FC } from "react"
import { notFound } from "next/navigation"
import { getLawsByEnforcementMonth, getLawsByEnforcementYear } from "lib/data"
import { formatDate, today } from "lib/format"
import { lawTypeLabels } from "lib/labels"
import { pageMetadata } from "lib/seo"
import type { Law } from "lib/types"
import { Breadcrumbs, LinkChips } from "components/elements/breadcrumbs"
import { Section } from "components/elements/section"
import { FaqSection } from "components/elements/faq"
import { InArticleAd } from "components/elements/in-article-ad"
import { LawList, LawsByType } from "components/blocks/law-list"

type Params = Promise<{ year: string }>

export const dynamicParams = false

export const generateStaticParams = () =>
  [...getLawsByEnforcementYear().keys()].map((year) => ({ year }))

const typeBreakdown = (laws: Law[]): string =>
  (Object.keys(lawTypeLabels) as Law["lawType"][])
    .map((type) => [
      lawTypeLabels[type],
      laws.filter((law) => law.lawType === type).length,
    ])
    .filter(([, count]) => count)
    .map(([label, count]) => `${label}${count}件`)
    .join("、")

export const generateMetadata = async ({ params }: { params: Params }) => {
  const { year } = await params
  const laws = getLawsByEnforcementYear().get(year) ?? []
  return pageMetadata({
    title: `${year}年施行の法律・政令・省令一覧｜施行日・施行予定`,
    description: `${year}年に施行される（施行された）法令${laws.length}件（${typeBreakdown(laws)}）の一覧。施行日順に、公布日・法令番号・条文へのリンクを掲載。施行予定の法令も確認できます。`,
    path: `/laws/enforced/${year}/`,
  })
}

const Page: FC<{ params: Params }> = async ({ params }) => {
  const { year } = await params
  const years = getLawsByEnforcementYear()
  const laws = years.get(year)
  if (!laws) notFound()
  const now = today()
  const upcoming = laws.filter((law) => (law.enforcedAt as string) > now)
  const acts = laws.filter((law) => law.lawType === "act")
  const months = [...getLawsByEnforcementMonth().keys()].filter((key) =>
    key.startsWith(`${year}-`)
  )
  const actList = acts
    .slice(0, 5)
    .map((law) => `${law.title}（${formatDate(law.enforcedAt as string)}）`)
    .join("、")
  return (
    <>
      <Breadcrumbs
        items={[
          { name: "法令一覧", path: "/laws/" },
          { name: "施行月別", path: "/laws/enforced/" },
          { name: `${year}年`, path: `/laws/enforced/${year}/` },
        ]}
      />
      <h1 className="detail-title">{year}年施行の法律・政令・省令一覧</h1>
      <p className="status-note">
        {year}年に施行される（施行された）法令は {laws.length} 件（
        {typeBreakdown(laws)}）。
        {upcoming.length > 0 && `うち ${upcoming.length} 件は施行予定です。`}
      </p>
      <LinkChips
        links={[...years.keys()].map((y) => ({
          label: `${y}年施行`,
          href: `/laws/enforced/${y}/`,
        }))}
      />
      {months.length > 0 && (
        <LinkChips
          links={months.map((key) => {
            const [y, m] = key.split("-")
            return {
              label: `${Number(m)}月に施行`,
              href: `/laws/enforced/${y}/${m}/`,
            }
          })}
        />
      )}
      <InArticleAd />
      {upcoming.length > 0 && (
        <Section
          title={`${year}年に施行予定の法令`}
          count={upcoming.length}
          id="upcoming"
        >
          <LawList laws={upcoming} />
        </Section>
      )}
      <LawsByType laws={laws} suffix={`（${year}年施行）`} />
      <FaqSection
        title={`${year}年施行の法令に関するよくある質問`}
        faqs={[
          {
            question: `${year}年に施行される法律は何件ですか？`,
            answer: `Relaw が収集した法令のうち、${year}年に施行される（施行された）ものは${laws.length}件で、内訳は${typeBreakdown(laws)}です。`,
          },
          ...(acts.length > 0
            ? [
                {
                  question: `${year}年に施行される主な法律は？`,
                  answer: `${actList}${acts.length > 5 ? ` など${acts.length}件` : ""}です。`,
                },
              ]
            : []),
          {
            question: "施行日はどうやって決まりますか？",
            answer:
              "法令の附則で定められます。「公布の日から施行する」と定めるもののほか、具体的な日付を定めるものや、後から政令で施行日を定めるものがあります。",
          },
        ]}
      />
    </>
  )
}

export default Page
