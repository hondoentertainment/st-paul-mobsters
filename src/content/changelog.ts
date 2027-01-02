export type ChangelogEntry = {
  date: string
  title: string
  items: string[]
}

/** Substantive revisions to claims structure or bibliography. Editorial typos may be omitted. */
export const changelog: ChangelogEntry[] = [
  {
    date: '2027-01-02',
    title: 'Walk the tour with your phone',
    items: [
      'Added a walking mode for the tour that shows the distance to the next stop, reads each story aloud, and keeps your place.',
      'The site is now saved on your device after the first visit, so the tour works without a signal.',
    ],
  },
  {
    date: '2026-12-29',
    title: 'Date corrections and a self-guided tour',
    items: [
      'Correction: the Edward Bremer kidnapping took place on January 17, 1934. Earlier versions of this site said 1932 on several pages, including the example newspaper search, which looked in the wrong year.',
      'Correction: Dillinger was freed from the Lima, Ohio jail on October 12, 1933, and escaped from Crown Point, Indiana, on March 3, 1934. The timeline had described a spring 1933 escape from an Ohio jail.',
      'Correction: the Wabasha Street Caves are on the south side of the river at 215 Wabasha Street South, not beneath West Seventh Street.',
      'Correction: Isadore “Kid Cann” Blumenfeld’s surname was misspelled, and Homer Van Meter’s birth year is now 1905.',
      'Added the Hamm kidnapping, the Hogan bombing, the Lincoln Court shootout, and Van Meter’s death to the timeline, with sources linked on each entry.',
      'Rebuilt Places as a self-guided tour of eight cited stops with a sketch map, directions links, and a note on what is still standing.',
      'Fixed links to bibliography entries, which opened the page without moving to the entry.',
      'Added ten article-level sources to the bibliography and automated tests for dates and citations.',
    ],
  },
  {
    date: '2026-04-18',
    title: 'Research-grade reference pass',
    items: [
      'Introduced stable citation registry (CitationId) and inline footnotes on Prohibition and Mobsters narrative pages.',
      'Added strength-of-evidence labels (contemporary press, memoir, scholarly consensus, disputed, local legend, mixed evidence).',
      'Added Research hub: Methodology, Historiography, Glossary, Primary sources, Changelog, License.',
      'Added Open Graph / meta descriptions via react-helmet-async; optional VITE_SITE_URL for canonical URLs.',
      'Added print-friendly CSS and master bibliography aligned to citation keys.',
      'Replaced informal book placeholder with Paul Maccabee’s John Dillinger Slept Here in the bibliography.',
      'Added /library: full books-and-films reference list with relevance tags (nonfiction, fiction, features, documentary & TV).',
      'Expanded /timeline with era dividers, many more dated events, optional bullet notes, and corrected 1881 capitol-fire context.',
      'Added Midwest outlaw context: footnoted Mobsters section, new citation IDs (Burrough, interstate banditry), glossary entries, historiography section, Nelson timeline + figure, Nickel & Helmer in /library.',
      'Expanded /figures to 26 profiles (20 new): Olson, Hoover, Purvis, Liggett, Gleckman, Kid Cann, Dillinger circle associates, Kellys, Floyd, Barkers, and others.',
      'Added /editorial and /cite pages; figure filter chips; table-of-contents navigation on long reference pages; self-hosted fonts; Open Graph image and WebPage JSON-LD; footer content-review stamp; example archive deep links on Primary sources.',
      'Amateur-historian pass: bibliography “Finding detail” notes; repository workflows + topic paths on Primary sources; timeline evidence tones; figure evidence-basis lines; historiography reading order + falsification notes; methodology hedging language; MiniSearch site search at /search; CI citation-ID verification script.',
      'Research tooling: /lookup?id=CitationId redirect to bibliography anchors; registry rows in search index; GitHub “Content correction” issue form; expanded CI to fail on orphan registry keys; Mobsters pilot claim→evidence table; exemplar workflows at /exemplars; copy CitationId / note / BibTeX on bibliography rows; edition notes on selected books.',
    ],
  },
]
