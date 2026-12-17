import { FC } from "react"
import type { Faq } from "lib/glossary"
import { faqPageJsonLd } from "lib/seo"
import { JsonLd } from "components/elements/json-ld"
import { Section } from "components/elements/section"

/** よくある質問 (表示 + FAQPage JSON-LD) */
export const FaqSection: FC<{ title?: string; faqs: Faq[] }> = ({
  title = "よくある質問",
  faqs,
}) =>
  faqs.length === 0 ? null : (
    <Section title={title} id="faq">
      <JsonLd data={faqPageJsonLd(faqs)} />
      <div className="detail-panel">
        {faqs.map((faq) => (
          <div key={faq.question} className="faq-item">
            <h3 className="faq-question">Q. {faq.question}</h3>
            <p className="faq-answer">{faq.answer}</p>
          </div>
        ))}
      </div>
    </Section>
  )
