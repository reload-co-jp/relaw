import type { BillStatus, LawType } from "./types"

export interface Faq {
  question: string
  answer: string
}

/** 用語ページに載せる実例の種類 (lib/data から引く) */
export type GlossaryExample =
  | "recentBills"
  | "cabinetBills"
  | "memberBills"
  | "enactedBills"
  | "committeeBills"
  | "continuedBills"
  | "expiredBills"
  | "rejectedBills"
  | "withdrawnBills"
  | "recentlyPromulgatedLaws"
  | "upcomingLaws"
  | "cabinetOrders"
  | "ministerialOrdinances"
  | "rules"
  | "enforcementOrders"
  | "amendmentLaws"
  | "openPublicComments"
  | "sessions"

export interface GlossaryTerm {
  slug: string
  term: string
  reading: string
  /** 一文の定義 (meta description・DefinedTerm に使う) */
  definition: string
  body: string[]
  faqs: Faq[]
  related: string[]
  example?: { heading: string; kind: GlossaryExample }
}

// 法令の条番号は e-Gov 法令検索の現行法で確認した内容に限る。
// 運用・慣行の説明は「〜が多い」など断定しない書き方にする。
export const glossary: GlossaryTerm[] = [
  {
    slug: "bill",
    term: "法律案（法案）",
    reading: "ほうりつあん（ほうあん）",
    definition:
      "法律案（法案）とは、国会で審議され、可決されると法律になる「法律の案」のことです。",
    body: [
      "法律案は、内閣が提出するもの（閣法）と、国会議員が提出するもの（議員立法）に分かれます。衆議院議員が提出したものを「衆法」、参議院議員が提出したものを「参法」と呼ぶこともあります。",
      "提出された法律案は、まず担当の委員会で審査され（委員会付託）、その後に本会議で採決されます。衆議院と参議院の両方で可決されると法律として成立し、公布・施行を経て効力が生じます。",
      "会期中に議決に至らなかった法律案は、継続審査の手続をとらない限り廃案になります。",
    ],
    faqs: [
      {
        question: "法案と法律の違いは何ですか？",
        answer:
          "法案は国会に提出された「案」の段階のもので、両議院で可決されて成立すると「法律」になります。成立後、公布・施行を経て実際に効力が生じます。",
      },
      {
        question: "法律案は誰が提出できますか？",
        answer:
          "内閣と国会議員が提出できます。国会議員が提出する場合は、国会法により一定数以上の議員の賛成が必要です（衆議院は20人以上、参議院は10人以上。予算を伴う法律案は衆議院50人以上、参議院20人以上）。",
      },
    ],
    related: ["cabinet-bill", "member-bill", "committee-referral", "enactment"],
    example: { heading: "最近の法律案", kind: "recentBills" },
  },
  {
    slug: "cabinet-bill",
    term: "閣法（内閣提出法律案）",
    reading: "かくほう",
    definition:
      "閣法とは、内閣が国会に提出する法律案のことで、正式には「内閣提出法律案」といいます。",
    body: [
      "閣法は、各府省で原案が作られ、内閣法制局による審査や閣議決定を経て国会に提出されます。成立する法律の多くは閣法です。",
      "国会議員が提出する法律案（議員立法）と区別するために「閣法」と呼ばれます。法案の一覧では、提出者が「内閣提出」となっているものが閣法です。",
    ],
    faqs: [
      {
        question: "閣法と議員立法の違いは何ですか？",
        answer:
          "閣法は内閣が提出する法律案、議員立法は国会議員が提出する法律案です。閣法は各府省が立案し閣議決定を経て提出され、議員立法は議員が一定数の賛成者を集めて発議します。",
      },
      {
        question: "閣法はどのような手続で提出されますか？",
        answer:
          "担当府省が原案を作り、関係府省との協議や内閣法制局の審査を経て、閣議決定のうえ内閣総理大臣の名で国会に提出されます。",
      },
    ],
    related: ["member-bill", "bill", "enactment"],
    example: { heading: "最近の閣法（内閣提出法律案）", kind: "cabinetBills" },
  },
  {
    slug: "member-bill",
    term: "議員立法（衆法・参法）",
    reading: "ぎいんりっぽう",
    definition:
      "議員立法とは、国会議員が発議して国会に提出する法律案のことです。衆議院議員提出のものを衆法、参議院議員提出のものを参法と呼びます。",
    body: [
      "国会議員が法律案を発議するには、国会法により衆議院では20人以上、参議院では10人以上の賛成者が必要です。予算を伴う法律案の場合は、衆議院で50人以上、参議院で20人以上の賛成者が必要です。",
      "委員会が所管事項について法律案を提出することもあり、この場合は委員長が提出者になります。",
    ],
    faqs: [
      {
        question: "議員立法はどのくらい成立していますか？",
        answer:
          "国会ごとに異なりますが、成立する法律の多くは内閣提出の閣法で、議員立法は提出数・成立数とも閣法より少ない傾向があります。Relaw の法案一覧では、提出者で絞り込んで確認できます。",
      },
    ],
    related: ["cabinet-bill", "bill"],
    example: { heading: "最近の議員立法", kind: "memberBills" },
  },
  {
    slug: "committee-referral",
    term: "委員会付託",
    reading: "いいんかいふたく",
    definition:
      "委員会付託とは、国会に提出された法律案などの審査を、本会議の前に担当の委員会に任せることです。",
    body: [
      "国会では、法律案は原則として所管の常任委員会または特別委員会に付託され、委員会で趣旨説明・質疑・討論・採決が行われます。その後、委員長が本会議で審査結果を報告し、本会議で採決します。",
      "このように委員会での審査を中心に進める仕組みを「委員会中心主義」と呼びます。",
    ],
    faqs: [
      {
        question: "委員会審議中とはどういう状態ですか？",
        answer:
          "法律案が担当の委員会に付託され、委員会で内容を審査している状態です。委員会で可決されると本会議に送られます。",
      },
    ],
    related: ["plenary-session", "bill", "continued-review"],
    example: { heading: "委員会で審議中の法律案", kind: "committeeBills" },
  },
  {
    slug: "plenary-session",
    term: "本会議",
    reading: "ほんかいぎ",
    definition:
      "本会議とは、衆議院・参議院それぞれの議員全員で構成される会議で、法律案などの最終的な議決を行う場です。",
    body: [
      "委員会で審査を終えた法律案は、委員長の報告を受けて本会議で討論・採決されます。本会議を開いて議決するには、総議員の3分の1以上の出席が必要です（日本国憲法第56条）。",
      "衆議院の本会議で可決された法律案は参議院に送られ、参議院の本会議でも可決されると法律として成立します。",
    ],
    faqs: [
      {
        question: "衆議院通過とは何ですか？",
        answer:
          "衆議院の本会議で法律案が可決され、参議院に送られた状態です。参議院でも可決されると成立します。",
      },
    ],
    related: ["committee-referral", "enactment"],
  },
  {
    slug: "enactment",
    term: "成立",
    reading: "せいりつ",
    definition:
      "法律の成立とは、法律案が衆議院と参議院の両方で可決され、法律になることが決まることです。",
    body: [
      "日本国憲法第59条により、法律案は原則として両議院で可決したときに法律となります。衆議院で可決し参議院で異なる議決をした場合でも、衆議院で出席議員の3分の2以上の多数で再び可決すれば法律となります。",
      "成立しただけでは効力は生じません。成立した法律は公布され、施行日から効力が生じます。",
    ],
    faqs: [
      {
        question: "成立と施行の違いは何ですか？",
        answer:
          "成立は国会で法律になることが決まること、施行は法律の効力が実際に始まることです。成立後に公布され、附則などで定めた施行日に施行されます。",
      },
      {
        question: "成立した法律はいつ公布されますか？",
        answer:
          "国会法により、法律は最後に議決した議院の議長から内閣を経由して天皇に奏上され、奏上の日から30日以内に公布されます。",
      },
    ],
    related: ["promulgation", "enforcement", "plenary-session"],
    example: { heading: "最近成立した法律案", kind: "enactedBills" },
  },
  {
    slug: "promulgation",
    term: "公布",
    reading: "こうふ",
    definition:
      "公布とは、成立した法律や制定された政令・省令などを、官報に掲載して国民に知らせることです。",
    body: [
      "法律の公布は、日本国憲法第7条に定める天皇の国事行為として行われ、官報に掲載されます。公布の際に「令和○年法律第○号」のような法令番号が付けられます。",
      "公布されただけでは効力は生じないことがあります。効力が生じるのは施行日からで、施行日は法令の附則で定められます。",
    ],
    faqs: [
      {
        question: "公布と施行の違いは何ですか？",
        answer:
          "公布は法令を官報に掲載して国民に知らせること、施行は法令の効力が実際に始まることです。公布日に施行される法令もあれば、公布から数か月〜数年後に施行される法令もあります。",
      },
      {
        question: "公布日はどこで確認できますか？",
        answer:
          "官報や e-Gov 法令検索で確認できます。Relaw の各法令ページにも、公布日・施行日・法令番号を掲載しています。",
      },
    ],
    related: ["enforcement", "kanpo", "law-number"],
    example: { heading: "最近公布された法令", kind: "recentlyPromulgatedLaws" },
  },
  {
    slug: "enforcement",
    term: "施行",
    reading: "しこう",
    definition:
      "施行とは、公布された法令の効力が実際に始まることです。施行日は法令の附則で定められます。",
    body: [
      "施行日は、附則で「公布の日から施行する」「令和○年○月○日から施行する」「公布の日から起算して○年を超えない範囲内において政令で定める日から施行する」のように定められます。後者の場合、具体的な日付は後から政令（施行期日政令）で決まります。",
      "附則に定めがない法律は、法の適用に関する通則法第2条により、公布の日から起算して20日を経過した日から施行されます。",
      "一つの法律でも、条文ごとに施行日が異なる「段階施行」になることがあります。",
    ],
    faqs: [
      {
        question: "「施行」の読み方は？",
        answer:
          "「しこう」と読みます。法律の分野では「せこう」と読まれることもありますが、一般的には「しこう」です。",
      },
      {
        question: "施行日はどうやって調べればよいですか？",
        answer:
          "法令の附則に定められています。e-Gov 法令検索で附則を確認するか、Relaw の各法令ページの「施行日」欄、または施行予定の法令一覧で確認できます。",
      },
      {
        question: "公布と施行の違いは何ですか？",
        answer:
          "公布は官報で国民に知らせること、施行は効力が始まることです。公布から施行までの期間は、周知や準備のために設けられます。",
      },
    ],
    related: ["promulgation", "enactment", "enforcement-order"],
    example: { heading: "これから施行される法令", kind: "upcomingLaws" },
  },
  {
    slug: "expired",
    term: "廃案",
    reading: "はいあん",
    definition:
      "廃案とは、国会の会期中に議決に至らなかった法律案が、会期の終了とともに消滅することです。",
    body: [
      "国会法第68条は、会期中に議決に至らなかった案件は後会に継続しないと定めています（会期不継続の原則）。そのため、会期末までに成立しなかった法律案は原則として廃案になります。",
      "ただし、閉会中も委員会で審査を続けることが議決された法律案は、次の国会に引き継がれます（継続審査）。",
      "廃案になった法律案を改めて成立させるには、次の国会で再提出する必要があります。",
    ],
    faqs: [
      {
        question: "廃案と否決の違いは何ですか？",
        answer:
          "否決は採決の結果、反対多数となることです。廃案は採決に至らないまま会期が終わり、法律案が消滅することです。",
      },
      {
        question: "廃案になった法案は再提出できますか？",
        answer:
          "できます。廃案になった法律案と同じ内容、または修正した内容の法律案を、次の国会で改めて提出することができます。",
      },
    ],
    related: ["continued-review", "rejected", "diet-session"],
    example: { heading: "廃案になった法律案", kind: "expiredBills" },
  },
  {
    slug: "continued-review",
    term: "継続審査（閉会中審査）",
    reading: "けいぞくしんさ",
    definition:
      "継続審査とは、会期中に議決に至らなかった法律案について、閉会中も委員会で審査を続け、次の国会に引き継ぐ手続です。",
    body: [
      "国会法第47条により、委員会は各議院の議決で特に付託された案件について、閉会中も審査することができます。この閉会中審査の対象となった法律案は、国会法第68条ただし書により後会に継続します。",
      "継続審査の手続がとられなかった法律案は、会期の終了とともに廃案になります。",
    ],
    faqs: [
      {
        question: "継続審査になった法案はどうなりますか？",
        answer:
          "次の国会でも引き続き審議され、可決されれば成立します。次の国会でも議決に至らず継続審査の手続もとられなければ、その時点で廃案になります。",
      },
    ],
    related: ["expired", "committee-referral", "diet-session"],
    example: {
      heading: "継続審査で次の国会でも審議された法律案",
      kind: "continuedBills",
    },
  },
  {
    slug: "rejected",
    term: "否決",
    reading: "ひけつ",
    definition:
      "否決とは、委員会や本会議での採決の結果、反対が多数となり、法律案などが認められないことです。",
    body: [
      "本会議で否決された法律案は成立しません。ただし、衆議院で可決され参議院で否決された法律案は、衆議院で出席議員の3分の2以上の多数で再可決すれば法律となります（日本国憲法第59条第2項）。",
    ],
    faqs: [
      {
        question: "否決と廃案の違いは何ですか？",
        answer:
          "否決は採決で反対多数になることで、廃案は採決に至らないまま会期が終わって消滅することです。",
      },
    ],
    related: ["expired", "enactment"],
    example: { heading: "否決された法律案", kind: "rejectedBills" },
  },
  {
    slug: "withdrawn",
    term: "撤回",
    reading: "てっかい",
    definition:
      "法律案の撤回とは、提出者（内閣や議員）が提出した法律案を取り下げることです。",
    body: [
      "内閣が提出した法律案の場合、議院の会議や委員会で議題となった後に撤回するには、その議院の承諾が必要です（国会法第59条）。撤回された法律案は審議の対象ではなくなります。",
    ],
    faqs: [
      {
        question: "撤回された法案は成立しますか？",
        answer:
          "成立しません。同じ内容を成立させるには、改めて法律案を提出する必要があります。",
      },
    ],
    related: ["expired", "bill"],
    example: { heading: "撤回された法律案", kind: "withdrawnBills" },
  },
  {
    slug: "cabinet-order",
    term: "政令",
    reading: "せいれい",
    definition:
      "政令とは、内閣が制定する命令のことです。法律を実施するためや、法律から委任された事項を定めるために制定されます。",
    body: [
      "日本国憲法第73条第6号により、内閣は憲法・法律の規定を実施するために政令を制定します。政令には、特に法律の委任がある場合を除いて罰則を設けることができません。",
      "「○○法施行令」という名前の法令の多くは政令です。政令は閣議決定を経て、天皇が公布します。",
    ],
    faqs: [
      {
        question: "政令と省令の違いは何ですか？",
        answer:
          "政令は内閣が制定し、省令は各省の大臣が制定します。効力は政令のほうが上位で、法律→政令（施行令）→省令（施行規則）の順に詳細なルールを定めるのが一般的です。",
      },
      {
        question: "政令と法律の違いは何ですか？",
        answer:
          "法律は国会の議決で成立し、政令は国会の議決を経ずに内閣が制定します。政令は法律の範囲内で、法律を実施するための細かな事項を定めます。",
      },
    ],
    related: ["ministerial-ordinance", "enforcement-order", "rule"],
    example: { heading: "最近の政令", kind: "cabinetOrders" },
  },
  {
    slug: "ministerial-ordinance",
    term: "省令",
    reading: "しょうれい",
    definition:
      "省令とは、各省の大臣が、法律や政令を実施するため、またはその委任に基づいて発する命令のことです。",
    body: [
      "国家行政組織法第12条により、各省大臣は主任の行政事務について、法律・政令を施行するため、または法律・政令の特別の委任に基づいて省令を発することができます。内閣府の場合は「内閣府令」と呼びます。",
      "「○○法施行規則」という名前の法令の多くは省令です。法律や政令よりも細かい手続・様式などを定めます。",
    ],
    faqs: [
      {
        question: "省令と政令の違いは何ですか？",
        answer:
          "政令は内閣が、省令は各省大臣が制定します。政令のほうが上位で、省令は法律・政令の範囲内でより細かい事項を定めます。",
      },
    ],
    related: ["cabinet-order", "enforcement-order", "rule"],
    example: { heading: "最近の省令", kind: "ministerialOrdinances" },
  },
  {
    slug: "rule",
    term: "規則",
    reading: "きそく",
    definition:
      "規則とは、法令の一種で、衆議院・参議院、最高裁判所、会計検査院、人事院、各種の行政委員会などが定めるものです。",
    body: [
      "衆議院規則・参議院規則、最高裁判所規則、会計検査院規則、人事院規則、公正取引委員会規則などがあります。政令・省令と同じく官報で公布されます。",
    ],
    faqs: [
      {
        question: "規則と省令の違いは何ですか？",
        answer:
          "省令は各省の大臣が定めるのに対し、規則は国会の各議院や裁判所、人事院、行政委員会など、大臣以外の機関が定めます。",
      },
    ],
    related: ["cabinet-order", "ministerial-ordinance"],
    example: { heading: "最近の規則", kind: "rules" },
  },
  {
    slug: "enforcement-order",
    term: "施行令・施行規則",
    reading: "しこうれい・しこうきそく",
    definition:
      "施行令は法律を実施するための政令、施行規則は法律や施行令を実施するための省令であることが多い法令です。",
    body: [
      "法律ではおおまかな仕組みを定め、細かい基準や手続は政令や省令に委ねるのが一般的です。たとえば「○○法」の詳細を「○○法施行令」（政令）で、さらに細かい様式などを「○○法施行規則」（省令）で定めます。",
      "Relaw の各法令ページでは、制定文に法令番号が明記されている場合に「この法令に基づく政令・省令」として関連づけて表示しています。",
    ],
    faqs: [
      {
        question: "施行令と施行規則の違いは何ですか？",
        answer:
          "施行令は内閣が定める政令、施行規則は大臣が定める省令であることが多く、施行令のほうが上位です。施行規則はより細かい手続・様式などを定めます。",
      },
    ],
    related: ["cabinet-order", "ministerial-ordinance", "enforcement"],
    example: { heading: "最近の施行令・施行規則", kind: "enforcementOrders" },
  },
  {
    slug: "amendment",
    term: "改正法（一部改正）",
    reading: "かいせいほう",
    definition:
      "改正法とは、既にある法令の内容を改めるための法令で、「○○法の一部を改正する法律」のような名前が付きます。",
    body: [
      "改正法が施行されると、その改正内容が元の法令に反映されます（溶け込み）。e-Gov 法令検索では、改正内容が反映された現行の条文を確認できます。",
      "複数の法律をまとめて改める場合は「○○法等の一部を改正する法律」のような名前になり、「束ね法」と呼ばれることがあります。",
    ],
    faqs: [
      {
        question: "改正法の内容はどこで確認できますか？",
        answer:
          "改正法の本文や新旧対照表で確認できます。新旧対照表は改正前と改正後の条文を並べたもので、所管府省のサイトなどで公開されます。Relaw の各法令ページでは改正履歴を一覧で確認できます。",
      },
    ],
    related: ["enforcement", "promulgation"],
    example: { heading: "最近公布された改正法令", kind: "amendmentLaws" },
  },
  {
    slug: "law-number",
    term: "法令番号",
    reading: "ほうれいばんごう",
    definition:
      "法令番号とは、法令が公布されるときに付けられる番号で、「令和七年法律第五十号」のように年・種類・番号で表されます。",
    body: [
      "法令番号は、公布された年と法令の種類（法律・政令・府省令など）ごとに通し番号で付けられます。同じ名前の法令（毎年制定される省令など）を区別するときにも使われます。",
    ],
    faqs: [
      {
        question: "法令番号の読み方は？",
        answer:
          "「令和七年法律第五十号」であれば、令和7年に公布された50番目の法律という意味です。",
      },
    ],
    related: ["promulgation", "kanpo"],
  },
  {
    slug: "kanpo",
    term: "官報",
    reading: "かんぽう",
    definition:
      "官報とは、国が発行する機関紙で、法令の公布や国の告示などが掲載されます。",
    body: [
      "法律・政令・省令などの公布は、官報への掲載によって行われます。官報の発行に関する法律（令和5年法律第85号）の施行により、2025年4月からインターネットで公開される官報が正式なものとなりました。",
    ],
    faqs: [
      {
        question: "官報はどこで見られますか？",
        answer:
          "国立印刷局の官報サイトで閲覧できます。Relaw の法令ページでは公布日を掲載し、関連資料として官報へのリンクを掲載している場合があります。",
      },
    ],
    related: ["promulgation", "law-number"],
  },
  {
    slug: "public-comment",
    term: "パブリックコメント（意見公募手続）",
    reading: "ぱぶりっくこめんと",
    definition:
      "パブリックコメントとは、行政機関が政令・省令などを定める前に案を公表し、国民から広く意見を募集する手続です。",
    body: [
      "行政手続法に定める意見公募手続で、命令等（政令・省令・審査基準など）を定めようとするときに行われます。意見提出期間は原則として30日以上です（行政手続法第39条第3項）。",
      "寄せられた意見と、それに対する行政機関の考え方は、結果として公示されます。法律案そのものは行政手続法上の対象ではありませんが、任意で意見募集が行われることもあります。",
    ],
    faqs: [
      {
        question: "パブリックコメントは誰でも提出できますか？",
        answer:
          "できます。年齢や国籍などの制限はなく、e-Gov のパブリック・コメントのページなどから提出できます。",
      },
      {
        question: "意見募集の期間はどのくらいですか？",
        answer:
          "行政手続法により原則30日以上です。やむを得ない理由がある場合は、理由を示したうえで短くすることができます。",
      },
    ],
    related: ["ministerial-ordinance", "cabinet-order"],
    example: {
      heading: "意見募集中のパブリックコメント",
      kind: "openPublicComments",
    },
  },
  {
    slug: "diet-session",
    term: "国会の会期（通常国会・臨時国会・特別国会）",
    reading: "こっかいのかいき",
    definition:
      "国会の会期とは、国会が活動する期間のことで、通常国会（常会）・臨時国会（臨時会）・特別国会（特別会）があります。",
    body: [
      "通常国会は毎年1回、1月に召集され、会期は150日間です（延長は1回まで）。臨時国会は必要に応じて召集され、特別国会は衆議院の解散・総選挙の後に召集されます。",
      "国会には召集された順に「第○回国会」という回次が付きます。会期が終わると、議決に至らなかった法律案は継続審査の手続をとらない限り廃案になります。",
    ],
    faqs: [
      {
        question: "通常国会はいつからいつまでですか？",
        answer:
          "毎年1月に召集され、会期は150日間です。延長されなければ6月頃に閉会します。",
      },
    ],
    related: ["expired", "continued-review", "bill"],
    example: { heading: "国会回次ごとの法案一覧", kind: "sessions" },
  },
]

export const getGlossaryTerm = (slug: string): GlossaryTerm | undefined =>
  glossary.find((term) => term.slug === slug)

export const lawTypeTermSlugs: Partial<Record<LawType, string>> = {
  cabinet_order: "cabinet-order",
  ministerial_ordinance: "ministerial-ordinance",
  rule: "rule",
}

export const billStatusTermSlugs: Partial<Record<BillStatus, string>> = {
  committee_review: "committee-referral",
  passed_lower_house: "plenary-session",
  passed_upper_house: "plenary-session",
  passed_diet: "enactment",
  promulgated: "promulgation",
  enforced: "enforcement",
  withdrawn: "withdrawn",
  rejected: "rejected",
  expired: "expired",
}

/** 詳細ページの「用語解説」リンク用 */
export const termLinks = (slugs: (string | undefined)[]) =>
  [...new Set(slugs.filter((slug): slug is string => Boolean(slug)))]
    .map(getGlossaryTerm)
    .filter((term): term is GlossaryTerm => Boolean(term))
    .map((term) => ({
      label: `用語: ${term.term}`,
      href: `/glossary/${term.slug}/`,
    }))
