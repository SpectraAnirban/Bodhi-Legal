/**
 * The attorneys shown on the People page (carried over from the old site).
 * Portraits live in /public/images/attorneys as transparent cut-outs: `photo`
 * is the path without extension (a .webp and a .png of each are served).
 * Contact details are placeholders: replace with each attorney's real links.
 */
export const ATTORNEYS = [
  {
    slug: 'robin-shah',
    name: 'Robin Shah',
    practice: ['Securities Laws', 'Disputes Resolution'],
    photo: '/images/attorneys/robin',
    linkedin: 'https://www.linkedin.com/',
    email: 'robin@bodhilegal.com',
    phone: '+912200000001',
    bio: [
      'Robin’s practice is centred on securities law and complex dispute resolution, and he brings analytical rigour and litigation experience to the matters he handles. He advises clients in regulatory investigations, shareholder disputes and high-stakes commercial disputes. His approach pairs legal precision with strategies that are practical and aligned to the client’s business. He acts for listed companies, promoters, institutions and high-growth startups.',
    ],
  },
  {
    slug: 'bharat-redij',
    name: 'Bharat Redij',
    practice: ['White-Collar Investigations', 'Regulatory Defence'],
    photo: '/images/attorneys/bharat',
    linkedin: 'https://www.linkedin.com/',
    email: 'bharat@bodhilegal.com',
    phone: '+912200000002',
    bio: [
      'Bharat has over a decade of experience in white-collar matters, at both the preventive and the prosecution stages. He acts for clients in investigations by government agencies, including the Serious Fraud Investigation Office, the Central Bureau of Investigation, the Enforcement Directorate and the Economic Offences Wing, and before Special Courts. These matters involve allegations of corporate fraud, insider trading, securities law violations, money laundering and other offences.',
    ],
  },
  {
    slug: 'udaysingh-kashid',
    name: 'Udaysingh Kashid',
    practice: ['Bankruptcy', 'Structured Finance', 'Disputes'],
    photo: '/images/attorneys/uday',
    linkedin: 'https://www.linkedin.com/',
    email: 'udaysingh@bodhilegal.com',
    phone: '+912200000003',
    bio: [
      'Udaysingh practises in insolvency, debt restructuring and high-value commercial litigation. He has appeared before the National Company Law Tribunal, the High Courts and other forums, acting for financial institutions, distressed asset buyers and corporate debtors.',
    ],
  },
]
