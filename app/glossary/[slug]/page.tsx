import { FC } from "react"
import { notFound } from "next/navigation"
import Link from "next/link"
import {
  getBillEvents,
  getBills,
  getLaws,
  getPublicComments,
  getSessions,
  getUpcomingLaws,
} from "lib/data"
import { getGlossaryTerm, glossary, GlossaryExample } from "lib/glossary"
import { definedTermJsonLd, pageMetadata } from "lib/seo"
import type { Bill, Law } from "lib/types"
import { JsonLd } from "components/elements/json-ld"
import { Breadcrumbs, LinkChips } from "components/elements/breadcrumbs"
import { EmptyMessage, Section } from "components/elements/section"
import { FaqSection } from "components/elements/faq"
import { InArticleAd } from "components/elements/in-article-ad"
import { BillList } from "components/blocks/bill-list"
import { LawList } from "components/blocks/law-list"
import { PublicCommentList } from "components/blocks/public-comment-list"

type Params = Promise<{ slug: string }>

const EXAMPLE_LIMIT = 5

export const dynamicParams = false

export const generateStaticParams = () =>
  glossary.map((term) => ({ slug: term.slug }))

export const generateMetadata = async ({ params }: { params: Params }) => {
  const term = getGlossaryTerm((await params).slug)
  if (!term)
    return pageMetadata({
      title: "用語集",
      description: "指定された用語は見つかりません。",
      path: "/glossary/",
    })
  return pageMetadata({
    title: `${term.term}とは？意味をわかりやすく解説`,
    description: term.definition,
    path: `/glossary/${term.slug}/`,
  })
}

const byPromulgated = (a: Law, b: Law) =>
  (b.promulgatedAt ?? "").localeCompare(a.promulgatedAt ?? "")
const bySubmitted = (a: Bill, b: Bill) =>
  (b.submittedAt ?? "").localeCompare(a.submittedAt ?? "")
const billsWhere = (predicate: (bill: Bill) => boolean) =>
  getBills().filter(predicate).sort(bySubmitted)
const lawsWhere = (predicate: (law: Law) => boolean) =>
  getLaws().filter(predicate).sort(byPromulgated)

const Example: FC<{ kind: GlossaryExample }> = ({ kind }) => {
  switch (kind) {
    case "sessions":
      return (
        <LinkChips
          links={getSessions().map((session) => ({
            label: `第${session}回国会`,
            href: `/bills/${session}/`,
          }))}
        />
      )
    case "openPublicComments":
      return (
        <PublicCommentList
          comments={getPublicComments()
            .filter((comment) => comment.status === "open")
            .slice(0, EXAMPLE_LIMIT)}
        />
      )
    case "upcomingLaws":
      return <LawList laws={getUpcomingLaws().slice(0, EXAMPLE_LIMIT)} />
  }
  const laws: Partial<Record<GlossaryExample, () => Law[]>> = {
    recentlyPromulgatedLaws: () => lawsWhere((law) => !!law.promulgatedAt),
    cabinetOrders: () => lawsWhere((law) => law.lawType === "cabinet_order"),
    ministerialOrdinances: () =>
      lawsWhere((law) => law.lawType === "ministerial_ordinance"),
    rules: () => lawsWhere((law) => law.lawType === "rule"),
    enforcementOrders: () =>
      lawsWhere((law) => /施行(令|規則)$/.test(law.title)),
    amendmentLaws: () => lawsWhere((law) => law.title.includes("を改正する")),
  }
  const bills: Partial<Record<GlossaryExample, () => Bill[]>> = {
    recentBills: () => billsWhere(() => true),
    cabinetBills: () => billsWhere((bill) => bill.proposerType === "cabinet"),
    memberBills: () =>
      billsWhere(
        (bill) =>
          bill.proposerType === "representative" ||
          bill.proposerType === "councillor"
      ),
    enactedBills: () =>
      billsWhere((bill) => !!bill.enactedAt).sort((a, b) =>
        (b.enactedAt ?? "").localeCompare(a.enactedAt ?? "")
      ),
    committeeBills: () =>
      billsWhere((bill) => bill.status === "committee_review"),
    continuedBills: () =>
      billsWhere((bill) =>
        getBillEvents(bill.id).some((event) => event.type === "continued")
      ),
    expiredBills: () => billsWhere((bill) => bill.status === "expired"),
    rejectedBills: () => billsWhere((bill) => bill.status === "rejected"),
    withdrawnBills: () => billsWhere((bill) => bill.status === "withdrawn"),
  }
  const lawItems = laws[kind]?.().slice(0, EXAMPLE_LIMIT)
  if (lawItems?.length) return <LawList laws={lawItems} />
  const billItems = bills[kind]?.().slice(0, EXAMPLE_LIMIT)
  if (billItems?.length) return <BillList bills={billItems} />
  return (
    <EmptyMessage>現在、収集データ上で該当するものはありません</EmptyMessage>
  )
}

const Page: FC<{ params: Params }> = async ({ params }) => {
  const term = getGlossaryTerm((await params).slug)
  if (!term) notFound()
  const path = `/glossary/${term.slug}/`
  const related = term.related
    .map(getGlossaryTerm)
    .filter((item) => item !== undefined)
  return (
    <>
      <JsonLd
        data={definedTermJsonLd({
          name: term.term,
          description: term.definition,
          path,
        })}
      />
      <Breadcrumbs
        description={term.definition}
        items={[
          { name: "用語集", path: "/glossary/" },
          { name: term.term, path },
        ]}
      />
      <div className="detail-header">
        <h1 className="detail-title">{term.term}とは</h1>
        <p className="status-note">読み: {term.reading}</p>
      </div>
      <Section title="意味" id="definition">
        <div className="detail-panel glossary-body">
          <p className="glossary-definition">{term.definition}</p>
          {term.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Section>
      <InArticleAd />
      <FaqSection title={`${term.term}に関するよくある質問`} faqs={term.faqs} />
      {term.example && (
        <Section title={term.example.heading} id="examples">
          <Example kind={term.example.kind} />
        </Section>
      )}
      {related.length > 0 && (
        <Section title="関連する用語" id="related">
          <dl className="detail-panel">
            {related.map((item) => (
              <div key={item.slug} className="faq-item">
                <dt className="faq-question">
                  <Link href={`/glossary/${item.slug}/`} className="text-link">
                    {item.term}
                  </Link>
                </dt>
                <dd className="faq-answer">{item.definition}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
      <p className="status-note">
        解説は一般的な説明であり、個別の事案についての法的な判断を示すものではありません。
        <Link href="/glossary/" className="text-link">
          用語集の一覧へ
        </Link>
      </p>
    </>
  )
}

export default Page
