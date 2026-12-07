/** Brand palette: black and gold. */
export const GOLD = '#d4b46a'

/**
 * The three sections. Each has:
 * - id: 'people' | 'perspective' | 'practice' (also used in the URL, e.g. #/people)
 * - word: the single word shown on the column
 * - headline, intro: the top of its page, optional
 * - contact: false hides the "Talk to our team" box at the end
 * - empty: true shows a "No data" note instead of content
 * - itemsTitle, items: the grid of cards ({ name, text }), optional
 * - stepsTitle, steps: the three numbered steps ({ name, text }), optional
 *   (People and Practice have none of these: they show their own pages)
 */
export const SECTIONS = [
  {
    id: 'people',
    word: 'People',
    contact: false,
  },
  {
    // no content yet: its page shows a "No data" note
    id: 'perspective',
    word: 'Perspective',
    contact: false,
    empty: true,
  },
  {
    // its pages come from the old site: see src/data/practice.js
    id: 'practice',
    word: 'Practice',
    contact: false,
  },
]

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s]))
