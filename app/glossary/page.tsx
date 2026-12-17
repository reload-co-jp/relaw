import { FC } from "react"
import Link from "next/link"
import { glossary } from "lib/glossary"
import { pageMetadata } from "lib/seo"
import { Breadcrumbs } from "components/elements/breadcrumbs"
import { Section } from "components/elements/section"
import { InArticleAd } from "components/elements/in-article-ad"

export const metadata = pageMetadata({
  title: "法令・国会用語集｜公布と施行の違い、閣法、廃案とは",
  description:
    "法案・法令のニュースに出てくる用語をやさしく解説。公布と施行の違い、閣法と議員立法、委員会付託、廃案・継続審査、政令と省令の違いなどを、実際の法案・法令の例とあわせて確認できます。",
  path: "/glossary/",
})

const Page: FC = () => (
  <>
    <Breadcrumbs
      items={[{ name: "用語集", path: "/glossary/" }]}
      description="法案・法令のニュースに出てくる用語の解説"
    />
    <Section title="法令・国会用語集" count={glossary.length} titleAs="h1">
      <p className="status-note">
        法案が提出されてから法律として施行されるまでに出てくる用語を、根拠となる法令とあわせて解説します。
      </p>
      <InArticleAd />
      <dl className="detail-panel">
        {glossary.map((term) => (
          <div key={term.slug} className="faq-item">
            <dt className="faq-question">
              <Link href={`/glossary/${term.slug}/`} className="text-link">
                {term.term}
              </Link>
            </dt>
            <dd className="faq-answer">{term.definition}</dd>
          </div>
        ))}
      </dl>
    </Section>
  </>
)

export default Page
