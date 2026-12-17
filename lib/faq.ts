import type { Bill, Law } from "./types"
import type { Faq } from "./glossary"
import {
  billStatusDescriptions,
  billStatusLabels,
  lawStatusDescriptions,
  lawStatusLabels,
  proposerTypeLabels,
} from "./labels"
import { formatDate, today } from "./format"

/** 「○○はいつから施行？」など、法令名と組み合わせて検索される質問への回答 */
export const lawFaqs = (law: Law, now = today()): Faq[] => {
  const faqs: Faq[] = []
  faqs.push({
    question: `${law.title}はいつから施行されますか？`,
    answer: !law.enforcedAt
      ? "公的データ上で施行日を確認できていません。施行日は法令の附則で定められるため、e-Gov 法令検索で附則をご確認ください。"
      : law.enforcedAt > now
        ? `${formatDate(law.enforcedAt)}に施行される予定です。それまでは公布済み・未施行の状態です。`
        : `${formatDate(law.enforcedAt)}から施行されています。`,
  })
  if (law.promulgatedAt)
    faqs.push({
      question: `${law.title}はいつ公布されましたか？`,
      answer: `${formatDate(law.promulgatedAt)}に公布されました。${
        law.lawNumber ? `法令番号は「${law.lawNumber}」です。` : ""
      }`,
    })
  faqs.push({
    question: `${law.title}は現在有効ですか？`,
    answer: `現在の状態は「${lawStatusLabels[law.status]}」です。${lawStatusDescriptions[law.status]}。`,
  })
  return faqs
}

const enactmentAnswer = (bill: Bill): string => {
  const label = billStatusLabels[bill.status]
  switch (bill.status) {
    case "passed_diet":
    case "promulgated":
    case "enforced":
      return `成立しました${
        bill.enactedAt ? `（${formatDate(bill.enactedAt)}）` : ""
      }。${bill.promulgatedAt ? `${formatDate(bill.promulgatedAt)}に公布されています。` : ""}`
    case "expired":
      return "成立していません。会期中に議決に至らず、廃案になりました。"
    case "rejected":
      return "成立していません。採決で反対多数となり、否決されました。"
    case "withdrawn":
      return "成立していません。提出者により撤回されました。"
    default:
      return `まだ成立していません。現在の状態は「${label}」で、${billStatusDescriptions[bill.status]}。`
  }
}

/** 「○○法案は成立した？」「いつから施行？」など法案名と組み合わせて検索される質問への回答 */
export const billFaqs = (bill: Bill, enforcementText?: string): Faq[] => {
  const faqs: Faq[] = [
    {
      question: `${bill.title}は成立しましたか？`,
      answer: enactmentAnswer(bill),
    },
  ]
  if (bill.submittedAt)
    faqs.push({
      question: `${bill.title}はいつ提出されましたか？`,
      answer: `${formatDate(bill.submittedAt)}に${
        bill.submittedSession ? `第${bill.submittedSession}回国会に` : ""
      }提出されました。${
        bill.proposerType && bill.proposerType !== "unknown"
          ? `提出者の区分は「${proposerTypeLabels[bill.proposerType]}」です。`
          : ""
      }`,
    })
  if (
    bill.promulgatedAt &&
    enforcementText &&
    !enforcementText.startsWith("未確認")
  )
    faqs.push({
      question: `${bill.title.replace(/案$/, "")}はいつから施行されますか？`,
      answer: `施行日は${enforcementText}です。`,
    })
  return faqs
}
