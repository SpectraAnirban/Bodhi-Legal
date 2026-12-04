export type SectionId = 'people' | 'perspective' | 'practice'

/** Brand palette: black and gold. */
export const GOLD = '#d4b46a'

export interface Section {
  id: SectionId
  /** The single word shown on the column */
  word: string
  headline: string
  intro: string
  itemsTitle: string
  items: { name: string; text: string }[]
  stepsTitle: string
  steps: { name: string; text: string }[]
}

export const SECTIONS: Section[] = [
  {
    id: 'people',
    word: 'People',
    headline: 'The people behind your matter.',
    intro:
      'Good advice depends on who gives it. Our lawyers combine deep technical knowledge with the patience to explain it, and every client works directly with a senior adviser from the first meeting.',
    itemsTitle: 'Who you will work with',
    items: [
      { name: 'Partners', text: 'Senior lawyers who lead every matter and stay involved throughout.' },
      { name: 'Senior associates', text: 'Specialists who carry the day-to-day work with care and pace.' },
      { name: 'Trainees & paralegals', text: 'A supporting team that keeps your matter moving and your costs sensible.' },
      { name: 'Client care', text: 'One point of contact for updates, documents and appointments.' },
      { name: 'Specialist network', text: 'Trusted barristers, valuers and advisers when a matter needs them.' },
      { name: 'Our culture', text: 'Discreet, unhurried and accountable: the standard we hold each other to.' },
    ],
    stepsTitle: 'What to expect',
    steps: [
      { name: 'One contact', text: 'A named adviser who knows your matter and answers your calls.' },
      { name: 'Senior attention', text: 'Experienced lawyers on the decisions that matter most.' },
      { name: 'Straight answers', text: 'Plain language, honest odds and no surprises on cost.' },
    ],
  },
  {
    id: 'perspective',
    word: 'Perspective',
    headline: 'How we see the law.',
    intro:
      'The law is a tool for resolving real problems, not an end in itself. We look at the whole picture, your family, your business and your future, before we recommend a course of action.',
    itemsTitle: 'What we believe',
    items: [
      { name: 'Clarity over complexity', text: 'If advice cannot be explained simply, it is not finished.' },
      { name: 'Prevention before dispute', text: 'The best outcome is often the argument that never starts.' },
      { name: 'Costs you can predict', text: 'Clear estimates up front and early warning if anything changes.' },
      { name: 'Discretion', text: 'Your affairs stay private, inside and outside the courtroom.' },
      { name: 'Long relationships', text: 'We advise families and businesses across generations.' },
      { name: 'Judgment first', text: 'Technology helps us work faster; it never replaces judgment.' },
    ],
    stepsTitle: 'Our approach',
    steps: [
      { name: 'Listen', text: 'We start by understanding what you need, not what we sell.' },
      { name: 'Advise', text: 'Your options, likely outcomes and costs, set out in writing.' },
      { name: 'Act', text: 'We take the matter forward and keep you informed at every stage.' },
    ],
  },
  {
    id: 'practice',
    word: 'Practice',
    headline: 'Where we can help.',
    intro:
      'From disputes and property to companies and estates, our practice covers the legal questions individuals, families and private businesses face most often.',
    itemsTitle: 'Practice areas',
    items: [
      { name: 'Dispute resolution', text: 'Negotiation, mediation and litigation for individuals and businesses.' },
      { name: 'Corporate & commercial', text: 'Company formation, transactions, contracts and governance.' },
      { name: 'Property', text: 'Residential and commercial conveyancing, leases and title matters.' },
      { name: 'Family', text: 'Separation, financial settlements and arrangements for children.' },
      { name: 'Wills, trusts & estates', text: 'Succession planning, trusteeship, probate and powers of attorney.' },
      { name: 'Employment', text: 'Contracts, disputes and settlements for employers and employees.' },
    ],
    stepsTitle: 'How a matter runs',
    steps: [
      { name: 'First conversation', text: 'A confidential discussion to understand your situation.' },
      { name: 'Written advice', text: 'A clear plan with options, timescales and fees.' },
      { name: 'Resolution', text: 'We see the matter through to a settled outcome.' },
    ],
  },
]

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s])) as Record<SectionId, Section>
