import type { GuideContent } from './types';

/*
 * English. Headline, subhead and CTA are the handoff's; everything else was
 * drafted by Claude: REVIEW for Michael. Anything regulatory or lender-specific
 * is VERIFY (listed, with what to check, in ./index.ts) and written neutrally:
 * no eligibility rule is stated as fact.
 */
export const en: GuideContent = {
  lang: 'en',
  path: '/green-card-acquisition-guide',
  meta: {
    title: 'Buying a US Business as a Green Card Holder — Kingdom Impact Business Advisors',
    description: 'How acquisition financing works for permanent residents: what lenders look for, the documents you’ll need, and the mistakes to avoid.'
  },
  landing: {
    eyebrow: 'Free guide for green card holders',
    headline: 'Buying a US business as a green card holder? Here’s how financing works.',
    subhead: 'What lenders look for, the documents you’ll need, and the mistakes to avoid — explained clearly.',
    bullets: [
      'How the down payment, the loan and a seller note fit together',
      'What lenders typically review, and a document checklist to start on',
      'The pitfalls that slow green card buyers down, and how to avoid them'
    ],
    start: 'Get the Free Guide',
    heroAlt: 'An advisor and a business owner going through options together over a laptop',
    toolHeading: 'Buying a US Business as a Green Card Holder',
    toolIntro: 'The first chapter is open. Get the full guide, with a PDF to keep, with your name and email.',
    toolNote: 'No credit pull.'
  },
  sections: [
    {
      id: 'possible',
      title: 'Yes, it’s possible',
      blocks: [
        'If you hold a green card, buying an established US business with financing is a realistic goal. KIBA arranges acquisition term loans for non-US-citizen green card holders.',
        'What makes your path different is usually not whether you can borrow. It’s how you show a lender the things a lifelong US resident’s file shows by default: a credit history built here, where your down payment came from, and how your experience fits the business you want to buy.',
        'This guide explains how the financing usually fits together, what lenders tend to look at, which documents to start gathering, and the mistakes that most often slow a deal down. Every lender sets its own rules, so use it as a map for the conversation, not the final word.'
      ]
    },
    {
      id: 'financing',
      title: 'How acquisition financing works',
      blocks: [
        {
          lead: 'Most business purchases are paid for with a combination of three pieces:',
          list: [
            'Your down payment. Cash you put into the deal yourself. Each lender sets how much it needs and which sources of money it accepts.',
            'The acquisition loan. Usually the largest piece, repaid over a set term from the business’s cash flow. Many acquisitions use SBA-backed loans; others use conventional bank loans.',
            'A seller note, sometimes. The seller agrees to receive part of the price over time. Some lenders let part of a seller note count toward the down payment, on conditions they set.'
          ]
        },
        'The lender’s central question is whether the business’s cash flow can cover the new loan payment and a reasonable salary for you, with room to spare. That is why the seller’s numbers matter as much as yours.'
      ]
    },
    {
      id: 'lenders',
      title: 'What lenders typically look for',
      blocks: [
        {
          lead: 'Requirements vary by lender and change over time. These are the areas lenders commonly review; ask early how each one applies to you.',
          list: [
            'Residency documentation. Proof of your permanent resident status. Ask whether the lender also looks at how long you have held it, or at its expiration date.',
            'Credit history. Your US credit report and score. If your US history is short, ask how the lender treats that and what other evidence of on-time payment it will consider.',
            'Industry or management experience. Lenders want to see that you can run this business. Experience gained outside the US can count; be ready to document it.',
            'Down payment source. Where your cash came from, shown with statements. Money moved from abroad usually needs a clear paper trail.',
            'The business itself. Its tax returns, its cash flow and why the owner is selling.'
          ]
        }
      ]
    },
    {
      id: 'documents',
      title: 'Documents to start gathering',
      blocks: [
        'Your lender will give you its exact list. Gathering these early means you can move quickly once you find the right business.',
        {
          lead: 'About you:',
          list: [
            'Permanent resident card (front and back) and passport',
            'Personal tax returns for the last few years',
            'A personal financial statement (what you own and what you owe)',
            'Bank and investment statements showing your down payment funds',
            'Records for any money transferred from abroad: transfer confirmations and where the funds came from',
            'A résumé showing your management or industry experience'
          ]
        },
        {
          lead: 'About the business:',
          list: [
            'The business’s tax returns for the last few years',
            'A current profit and loss statement and balance sheet',
            'The letter of intent or purchase agreement',
            'A list of the business’s debts'
          ]
        }
      ]
    },
    {
      id: 'pitfalls',
      title: 'Common pitfalls',
      blocks: [
        {
          list: [
            'A thin US credit history. Start building it now with an account you use lightly and pay on time, every time. A few months of clean history helps more than people expect.',
            'Down payment funds you can’t trace. Money that arrived recently, especially from abroad, without records can hold up a file or be left out of the down payment. Keep every transfer record, and avoid moving money between accounts in the months before you apply.',
            'Trusting the seller’s numbers without checking them. The price should be supported by the business’s tax returns, not an asking price or an adjusted spreadsheet. If the returns don’t support the cash flow, the lender won’t either.',
            'Signing a letter of intent before testing the deal. Once you’ve agreed to a price and terms, they are much harder to change.',
            'Assuming every lender treats green card holders the same way. They don’t. A no from one lender is not a no from all of them.'
          ]
        }
      ]
    },
    {
      id: 'stress-test',
      title: 'Stress-test the deal before the LOI',
      blocks: [
        'Before you sign a letter of intent, check whether the business’s cash flow can carry the new debt with room to spare, and what happens if revenue dips or the rate comes in higher than you expected. It takes a few minutes and uses the seller’s own numbers.'
      ],
      link: { label: 'Run the Deal Stress Test', href: '/deal-stress-test' }
    },
    {
      id: 'kiba',
      title: 'How KIBA helps',
      blocks: [
        'KIBA is an advisory firm, not a lender. We help you prepare your file, structure the request and match you with lenders who finance acquisitions for green card holders, then stay with you through closing.',
        'If you’re already looking at a business, a short call before the letter of intent can save weeks later.'
      ]
    }
  ],
  gate: {
    preview: 'Preview: chapter 1 of 7',
    locked: 'In the full guide',
    heading: 'Get the full guide',
    body: 'All seven chapters, the document checklist and a PDF to keep. Free.',
    submit: 'Get the Free Guide',
    phoneHint: 'Looking at a business already? Add your number and Michael can walk you through it.',
    lookingLegend: 'Are you currently looking at a business to buy?',
    looking: { specific: 'Yes, a specific business', searching: 'Still searching', learning: 'Just learning' }
  },
  unlocked: {
    eyebrow: 'Your guide',
    pdfButton: 'Download the guide (PDF)',
    note: 'Buying a business here is very doable as a green card holder. What slows people down is usually a paper trail or a credit file that wasn’t ready when the lender asked. If you’re looking at a business, let’s talk before you sign anything.',
    bookLabel: 'Talk through your purchase with Michael',
    secondary: { label: 'How acquisition loans work', href: '/capital-solutions/business-acquisition-loans' }
  },
  pdf: {
    magnetName: 'Green Card Acquisition Guide',
    headline: 'Buying a US business as a green card holder',
    summary: 'How acquisition financing works for permanent residents: what lenders look for, the documents you’ll need, and the mistakes to avoid.'
  },
  disclaimer:
    'General information only. Not legal, immigration or tax advice, and not a loan offer, approval or commitment. Lender and SBA requirements vary and change; confirm them with your lender. For questions about your immigration status, speak with an immigration attorney. KIBA does not originate loans or make credit decisions.'
};
