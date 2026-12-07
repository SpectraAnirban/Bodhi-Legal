/**
 * The Practice section and its inner pages, carried over from the old site.
 * Each inner page opens inside the section panel at #/practice/<slug>.
 */

/** Title of the Practice landing page. */
export const ABOUT_FIRM = {
  title: 'Matters of',
  subtitle: 'Counsel',
}

/**
 * The inner pages, in the order of the landing page's cards.
 * - slug: the URL part (#/practice/<slug>)
 * - card: the landing card's title
 * - title: the inner page's heading; intro: optional line under it
 */
export const PRACTICE_PAGES = [
  {
    slug: 'institutional-clients',
    card: 'Institutional Clients',
    title: 'Institutional Clients',
    body: 'Listed companies, brokers, funds and rating agencies.',
  },
  {
    slug: 'individuals',
    card: 'Counsel To Individuals',
    title: 'Counsel To Individuals',
    body: 'Founders, financiers and public figures.',
  },
  {
    slug: 'reported-matters',
    card: 'Reported Matters',
    title: 'Reported Matters',
    
    body: 'Proceedings before SEBI, the SAT and the courts.',
  },
]

export const PRACTICE_PAGE_BY_SLUG = Object.fromEntries(PRACTICE_PAGES.map((p) => [p.slug, p]))

/** Reported Matters: each card shows `title` on two lines; `summary` opens in full on click. */
export const JUDGMENTS = [
  {
    slug: 'nse-co-location',
    title: ['Trading Error', 'Proceedings'],
    tag: 'Market Infrastructure',
    summary: [
      'In June 2022, an erroneous entry of a large trade by the broker Vardhaman Global led to the sale of 25,000 lots of Nifty 14,500 call options at prices as low as ₹0.15, when the market price was around ₹2,100. The error, commonly called a “fat finger” error, resulted in an estimated loss of about ₹250 crore, the largest trading error of its kind in India.',
      'The event led to multiple audits, notices, examinations and investigations of Vardhaman Global Private Limited by the regulators and other parties. We appeared for Vardhaman Global before the regulators and in the other forums. The regulators disposed of the enforcement proceedings with a symbolic censure.',
    ],
  },
  {
    slug: 'fat-finger',
    title: ['Exchange', 'Co-location'],
    tag: 'Trading Errors',
    summary: [
      'In January 2023, in the proceedings arising from the alleged co-location matter at the National Stock Exchange of India, the Securities Appellate Tribunal directed SEBI to reconsider the charge of collusion and connivance between brokers (market intermediaries) and key officials of the Exchange.',
      'In those proceedings we appeared for Mr. Ravi Narain, who was Managing Director and CEO of the NSE for over a decade, before the Whole Time Member of SEBI. After considering the issues, the Whole Time Member held that the charge of collusion and connivance could not be proved, and disposed of the proceedings without adverse directions.',
      
    ],
  },
  {
    slug: 'open-offer-takeover',
    title: ['Open Offer &', 'Takeover'],
    tag: 'Takeover Regulations',
    summary: [
      'SEBI passed an order directing Ferryden International to make an open offer of approximately ₹1,000 million. We appeared for Ferryden International before the Securities Appellate Tribunal, which set aside the direction to make the open offer.',
    ],
  },
  {
    slug: 'exchange-regulation',
    title: ['Exchange', 'Penalties'],
    tag: 'Regulatory Change',
    summary: [
      'A stock exchange imposed penalties on intermediaries for alleged violation of certain circulars. We appeared for a stock broker in an appeal before the Securities Appellate Tribunal, which allowed the appeal and set aside the monetary penalty imposed on the trading member.',
      'The Tribunal also held that the exchange did not have a proper process for imposing penalties, and directed it to frame rules and a procedure for the imposition of penalties on trading members and brokers.',
    ],
  },
]

/**
 * Individuals represented. Portraits live in /public/images/individuals.
 * Cards with a `bio` open on hover / focus / tap. `frame`: how the slim strip frames the
 * portrait (picture height and face position, %), so every head matches.
 */
export const INDIVIDUALS = [
  { name: 'Kunal Sanghavi',
    role: 'CXO : HDFC Securities',
    bio: [
      'Mr. Kunal Sanghavi is CXO of HDFC Securities. Prior to joining HDFC, he was the CFO of Metropolitan Stock Exchange of India.',
      'Bodhi Legal represented Mr. Sanghavi in a settlement process before the Securities and Exchange Board of India which led to closure of the impending notice, without admission or denial of any guilt.'
    ],
    photo: '/images/individuals/Kunal_Sanghavi.webp',
    frame: { scale: 0.75, x: 39 }, // strip framing: picture height and face position (%), so every head matches
  },
  { name: 'Ravi Narain', 
    role: 'Ex-MD : National Stock Exchange of India',
    bio: [
      'National Stock Exchange of India Mr. Ravi Narain is one of the founding fathers of National Stock Exchange of India. He has a degree in Economics from St. Stephens College, Delhi University and Cambridge University, UK and a Masters in Business Administration from Wharton School, USA. He led NSE from November-2000 for more than a decade. He served on the Board of prestigious companies like HDFC Standard Life Insurance, Indostar Capital Finance, Crompton Greaves Consumer Electricals.',
      'Mr. Robin Shah represented Mr. Narain in a quasi-judicial proceedings before the Whole Time Member of the Securities and Exchange Board of India. Vide its Order; SEBI exonerated and issued a clean chit to Mr. Narain in the said proceedings.'
    ],
    photo: '/images/individuals/Ravi_Narain.webp',
    frame: { scale: 0.75, x: 39 }, // strip framing: picture height and face position (%), so every head matches

  },
  { name: 'Subhash Chandra Goenka',
    role: 'Zee Founder',
    bio: [
      'Mr. Subhash Chandra Goenka is an Indian media baron. He is the Chairman Emeritus of ZEE and Chairman of the Essel Group, an Indian media conglomerate and founded ZEE TV in 1992. He was elected to the Upper House of the Indian Parliament (Rajya Sabha) in 2016.',
      'Bodhi Legal represented Mr. Geonka in an Appeal filed before Hon’ble Securities Appellate Tribunal against an ex-parte ad-Interim Order passed by SEBI.'
    ],
    photo: '/images/individuals/Subhash_Chandra_Goenka.webp',
    frame: { scale: 0.72, x: 44 }, // strip framing: picture height and face position (%), so every head matches

  },
  { name: 'Rana Kapoor',
    role: 'Ex-MD : Yes Bank',
    bio: [
      'Mr. Rana Kapoor is the founder, former MD & CEO of Yes Bank. He was appointed as a president of ASSOCHAM in July-2013.', 
      'Bodhi Legal is representing Mr. Kapoor in a quasi-judicial proceedings pertaining to the AT1 Bonds issue under Section 11 of the Securities and Exchange Board of India Act, 1992.'
    ],
    photo: '/images/individuals/Rana_Kapoor.webp',
    frame: { scale: 0.85, x: 38 }, // strip framing: picture height and face position (%), so every head matches
  },
  {
    name: 'Rakesh Jhunjhunwala',
    role: 'Ace Investor',
    photo: '/images/individuals/Rakesh_Jhunjhunwala.webp',
    frame: { scale: 0.7, x: 56 }, // strip framing: picture height and face position (%), so every head matches
    bio: [
      'Mr. Rakesh Jhunjhunwala was an Indian billionaire, ace investor, stock trader and Chartered Accountant. He was a partner of his own asset management firm RARE Enterprise.',
      'Mr. Robin Shah along-with Mr. Ravichandra Hegde (both while being part of Pariman Law Associates) represented Mr. Jhunjhunwala before the appropriate Committee of the Securities and Exchange Board of India which led to closure of the matter (vide Settlement Order of July-2021).',
    ],
  },
  { name: 'Kiran Jadhav',
    role: 'Guest Expert, Zee Business',
    bio: [
      'Dr. Kiran Jadhav is a Technical Analyst, Author, Commentator and Trainer and a SEBI Registered Research Analyst. He facilitates investors to identify healthy stocks by looking for positive deviations in the Stock Market, using technical analysis. As a Technical Analyst, his rich experience includes the Bull rallies of 1991-1992, 1999-2000, 2003-2007, and the recent 2009, 2012, 2014 and 2020.',
      'BL successfully represented him in a settlement proceedings quasi-judicial proceedings before Securities and Exchange Board of Indial.'
    ],
    photo: '/images/individuals/Kiran_Jadhav.webp',
    frame: { scale: 1, x: 49 }, // strip framing: picture height and face position (%), so every head matches
  },
  { name: 'Ravindra Bharti',
    role: 'You-Tuber and Influencer',
    bio: [
      'Mr. Ravindra Bharti is a prominent You-Tuber and Influencer who has a following of more than 10 million on various social media platforms. He educates people on personal growth, entrepreneurship, finance and business.',
      'BL represented him in a quasi-judicial proceedings before Securities and Exchange Board of India.'
    ],
    photo: '/images/individuals/Ravindra_Bharti.webp',
    frame: { scale: 0.93, x: 55 }, // strip framing: picture height and face position (%), so every head matches
  },
]

/** Companies represented, as marquee rows (the second row runs the other way). Names must be unique. */
export const CORPORATIONS = [
  ['Motilal Oswal AMC', 'Kotak Securities', 'Hikal LTD', 'GEOJIT', 'Choice International'],
  ['Infomeric Ratings and Valuations PVT LTD', 'SBI SG Global Services LTD', 'Vardhamn Global Sharecom PVT LTD', 'A K Capital Services LTD'],
]
