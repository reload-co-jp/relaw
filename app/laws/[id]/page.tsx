import { FC } from "react"
import { InArticleAd } from "components/elements/in-article-ad"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  getBillEvents,
  getLaw,
  getLawDocuments,
  getLaws,
  getLawText,
  getLawVersions,
  today,
} from "lib/data"
import {
  billEventTypeLabels,
  billStatusLabels,
  documentTypeLabels,
  lawStatusColors,
  lawStatusDescriptions,
  lawStatusLabels,
  lawTypeColor,
  lawTypeLabels,
} from "lib/labels"
import { formatDate } from "lib/format"
import { tones } from "lib/design"
import { lawDescription, lawOverview } from "lib/overview"
import {
  getEnactmentClause,
  getIssuingBody,
  getLawRelations,
  getPurposeArticle,
} from "lib/relations"
import { matchThemes } from "lib/themes"
import { lawTypeTermSlugs, termLinks } from "lib/glossary"
import { lawFaqs } from "lib/faq"
import { FaqSection } from "components/elements/faq"
import { compactText, legislationJsonLd, pageMetadata } from "lib/seo"
import { JsonLd } from "components/elements/json-ld"
import { Badge } from "components/elements/badge"
import { Breadcrumbs, LinkChips } from "components/elements/breadcrumbs"
import { EmptyMessage, Section } from "components/elements/section"
import { lawNode } from "components/blocks/law-list"
import { Timeline } from "components/elements/timeline"
import { ChangeHistory } from "components/elements/change-history"
import { RelationGraph } from "components/elements/relation-graph"
import { WatchButton } from "components/elements/watch-button"
import { lawTimeline, nextStep, sourceOf, TimelineItem } from "lib/lifecycle"
import { PublicCommentList } from "components/blocks/public-comment-list"

export const generateStaticParams = () =>
  getLaws().map((law) => ({ id: law.id }))

// 同名の法令 (毎年出る同題の省令など) はタイトルが重複するため法令番号で区別する
const duplicateTitles = (): Set<string> => {
  const seen = new Set<string>()
  const duplicates = new Set<string>()
  for (const law of getLaws()) {
    if (seen.has(law.title)) duplicates.add(law.title)
    seen.add(law.title)
  }
  return duplicates
}

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ id: string }>
}) => {
  const law = getLaw((await params).id)
  if (!law)
    return pageMetadata({
      title: "法令",
      description: "指定された法令は見つかりません。",
      path: "/laws/",
    })
  return pageMetadata({
    title: `${law.title}${
      law.lawNumber && duplicateTitles().has(law.title)
        ? `（${law.lawNumber}）`
        : ""
    }とは？公布日・施行日・条文・改正履歴`,
    description: compactText(lawDescription(law)),
    path: `/laws/${law.id}/`,
  })
}

const DetailGrid: FC<{ rows: [string, string | undefined][] }> = ({ rows }) => (
  <dl className="detail-grid">
    {rows
      .filter(([, value]) => value)
      .map(([label, value]) => (
        <div key={label} style={{ display: "contents" }}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
  </dl>
)

const Page: FC<{ params: Promise<{ id: string }> }> = async ({ params }) => {
  const law = getLaw((await params).id)
  if (!law) notFound()
  const path = `/laws/${law.id}/`
  const versions = getLawVersions(law.id)
  const documents = getLawDocuments(law.id)
  const lawText = getLawText(law.id)
  const relations = getLawRelations(law.id)
  const purpose = getPurposeArticle(law.id)
  const enactmentClause = getEnactmentClause(law.id)
  const description = compactText(lawDescription(law))
  const year = law.promulgatedAt?.slice(0, 4)

  const lifecycle: TimelineItem[] = [
    ...relations.bills.flatMap((bill) =>
      getBillEvents(bill.id)
        .filter((event) =>
          [
            "submitted",
            "passed_lower_house",
            "passed_upper_house",
            "passed_diet",
          ].includes(event.type)
        )
        .map((event): TimelineItem => ({
          key: event.id,
          date: event.date,
          label: `法案${billEventTypeLabels[event.type]}`,
          note: bill.title,
          state: "done",
          source: sourceOf(event.sourceUrl),
        }))
    ),
    ...lawTimeline(law),
    ...relations.amendedBy.flatMap(({ version }): TimelineItem[] =>
      version.promulgatedAt
        ? [
            {
              key: `amended-${version.id}`,
              date: version.promulgatedAt,
              label: "改正法令の公布",
              note: version.amendmentLawTitle ?? version.amendmentLawNumber,
              state: "done",
              source: sourceOf(version.sourceUrl),
            },
          ]
        : []
    ),
  ].sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999"))
  const next = nextStep(lifecycle)

  const hasRelated =
    relations.basis.length +
      relations.delegated.length +
      relations.amends.length +
      relations.bills.length >
    0

  return (
    <>
      <JsonLd
        data={legislationJsonLd({
          name: law.title,
          path,
          description,
          identifier: law.lawNumber,
          datePublished: law.promulgatedAt,
          legislationDate: law.promulgatedAt,
          legislationType: lawTypeLabels[law.lawType],
          sourceUrl: law.sourceUrl,
        })}
      />
      <Breadcrumbs
        description={description}
        items={[
          { name: "法令一覧", path: "/laws/" },
          ...(year
            ? [{ name: `${year}年公布`, path: `/laws/enacted/${year}/` }]
            : []),
          { name: law.title, path },
        ]}
      />
      <div className="detail-header">
        <div className="detail-badges">
          <Badge label={lawTypeLabels[law.lawType]} color={lawTypeColor} />
          <Badge
            label={lawStatusLabels[law.status]}
            color={lawStatusColors[law.status]}
            title={lawStatusDescriptions[law.status]}
          />
          <WatchButton
            item={{ id: law.id, kind: "law", title: law.title, href: path }}
          />
        </div>
        <h1 className="detail-title">{law.title}</h1>
        <p className="status-note">{lawStatusDescriptions[law.status]}</p>
      </div>
      <LinkChips
        links={[
          ...matchThemes(law.title).map((theme) => ({
            label: `テーマ: ${theme.name}`,
            href: `/themes/${theme.slug}/`,
          })),
          ...termLinks([
            lawTypeTermSlugs[law.lawType],
            "promulgation",
            "enforcement",
            law.title.includes("を改正する") ? "amendment" : undefined,
          ]),
        ]}
      />
      <Section title="現在の状況" id="status">
        <div className="detail-panel">
          <dl className="detail-grid">
            <dt>ステータス</dt>
            <dd>{lawStatusLabels[law.status]}</dd>
            <dt>次の手続き</dt>
            <dd>
              {next
                ? `${next.label} ${formatDate(next.date as string)}`
                : "公的データ上で日程が確定した予定はありません"}
            </dd>
            <dt>データ更新日</dt>
            <dd>
              {formatDate(today(Date.parse(law.updatedAt)))}
              （Relaw が出典から取得した内容に変化があった日）
            </dd>
          </dl>
        </div>
      </Section>
      <Section title={`${law.title}とは`} id="overview">
        <div className="detail-panel">
          <h3 className="related-heading">Relaw による整理</h3>
          <p className="detail-summary">{lawOverview(law).join("")}</p>
          <p className="status-note">
            公的データの値を組み合わせて自動作成した文章です。法的な解釈や判断を示すものではありません。
          </p>
          {(purpose || enactmentClause) && (
            <h3 className="related-heading">
              条文からの引用（原文・e-Gov 法令検索）
            </h3>
          )}
          {purpose && (
            <blockquote className="detail-quote">
              第一条（目的）: {purpose}
            </blockquote>
          )}
          {enactmentClause && (
            <blockquote className="detail-quote">
              制定文: {enactmentClause}
            </blockquote>
          )}
          <div style={{ marginTop: "1.25rem" }}>
            <DetailGrid
              rows={[
                ["法令名", law.title],
                ["公布日", law.promulgatedAt && formatDate(law.promulgatedAt)],
                [
                  "施行日",
                  law.enforcedAt ? formatDate(law.enforcedAt) : "未確認",
                ],
                ["法令番号", law.lawNumber],
                ["所管", getIssuingBody(law)],
                ["現在の状態", lawStatusLabels[law.status]],
              ]}
            />
          </div>
        </div>
      </Section>
      <InArticleAd />
      <Section title="基本情報" id="info">
        <div className="detail-panel">
          <DetailGrid
            rows={[
              ["法令種別", lawTypeLabels[law.lawType]],
              ["読み", law.titleKana],
              ["廃止日", law.repealedAt && formatDate(law.repealedAt)],
              ["e-Gov 法令ID", law.egovLawId],
            ]}
          />
          {law.sourceUrl && (
            <p className="detail-links">
              <a
                href={law.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              >
                e-Gov 法令検索で見る ↗
              </a>
            </p>
          )}
        </div>
      </Section>
      <Section title="経過・今後の予定" id="lifecycle">
        <Timeline items={lifecycle} />
      </Section>
      <FaqSection faqs={lawFaqs(law)} />
      <Section title={`${law.title}の改正履歴`} id="history">
        {versions.length === 0 ? (
          <EmptyMessage>改正履歴なし</EmptyMessage>
        ) : (
          <ol className="timeline">
            {versions.map((version) => {
              const amending = relations.amendedBy.find(
                (item) => item.version.id === version.id
              )?.law
              return (
                <li key={version.id}>
                  <time dateTime={version.promulgatedAt}>
                    {version.promulgatedAt ?? "—"}
                  </time>
                  <span className="timeline-label">{version.versionLabel}</span>
                  {version.current && (
                    <span style={{ marginLeft: ".75rem" }}>
                      <Badge label="現行" color={tones.success} />
                    </span>
                  )}
                  <p className="timeline-description">
                    {amending ? (
                      <Link
                        href={`/laws/${amending.id}/`}
                        className="text-link"
                      >
                        {amending.title}
                      </Link>
                    ) : (
                      version.amendmentLawTitle
                    )}
                    {version.enforcedAt &&
                      `${version.amendmentLawTitle ? " · " : ""}施行 ${version.enforcedAt}`}
                  </p>
                </li>
              )
            })}
          </ol>
        )}
      </Section>
      <Section title="関連法令・関連法案" id="related">
        {!hasRelated ? (
          <EmptyMessage>公的データ上で確認できる関連法令なし</EmptyMessage>
        ) : (
          <div className="detail-panel">
            <RelationGraph
              center={{ label: law.title, kind: lawTypeLabels[law.lawType] }}
              groups={[
                {
                  relation: "成立前の法案",
                  basis: "法案名（「案」を除く）または改正法令名と公布日が一致",
                  side: "in",
                  nodes: relations.bills.map((bill) => ({
                    id: bill.id,
                    title: bill.title,
                    href: `/bills/${bill.id}/`,
                    note: [bill.billNumber, billStatusLabels[bill.status]]
                      .filter(Boolean)
                      .join(" / "),
                  })),
                },
                {
                  relation: "根拠法令",
                  basis: "制定文に法令番号が明記",
                  side: "in",
                  nodes: relations.basis.map(lawNode),
                },
                {
                  relation: "この法令に基づく政令・省令（施行令・施行規則等）",
                  basis: "政令・省令の制定文に法令番号が明記",
                  side: "out",
                  nodes: relations.delegated.map(lawNode),
                },
                {
                  relation: "この法令が改正した法令",
                  basis: "e-Gov 改正履歴の改正法令番号が一致",
                  side: "out",
                  nodes: relations.amends.map(lawNode),
                },
              ]}
            />
          </div>
        )}
      </Section>
      {relations.publicComments.length > 0 && (
        <Section title="関連パブリックコメント" id="public-comments">
          <PublicCommentList comments={relations.publicComments} />
        </Section>
      )}
      {documents.length > 0 && (
        <Section title="関連資料" id="documents">
          <ul className="document-list">
            {documents.map((doc) => (
              <li key={doc.id}>
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                >
                  {doc.title} ↗
                </a>
                <span className="document-note">
                  {documentTypeLabels[doc.type]} / {doc.source}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section title="変更履歴" id="changes">
        <ChangeHistory entityId={law.id} />
      </Section>
      <Section title="条文" id="text">
        {!lawText || lawText.blocks.length === 0 ? (
          <EmptyMessage>条文データなし</EmptyMessage>
        ) : (
          <div className="detail-panel law-text">
            {lawText.blocks.map((block, index) => {
              if (block.type === "heading")
                return (
                  <h4
                    key={index}
                    className={`law-text-heading law-text-heading-${block.level ?? 1}`}
                  >
                    {block.text}
                  </h4>
                )
              if (block.type === "caption")
                return (
                  <p key={index} className="law-text-caption">
                    {block.text}
                  </p>
                )
              if (block.type === "item")
                return (
                  <p
                    key={index}
                    className="law-text-item"
                    style={{ paddingLeft: `${(block.level ?? 1) * 1.25}rem` }}
                  >
                    {block.text}
                  </p>
                )
              return (
                <p key={index} className="law-text-paragraph">
                  {block.text}
                </p>
              )
            })}
          </div>
        )}
      </Section>
    </>
  )
}

export default Page
