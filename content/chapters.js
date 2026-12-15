/* The story in nine steps. Edit text here; no code depends on the wording.
   refs point to entries in the three evidence files (T = Takeda, C = organizations, R = research). */
window.T2030 = window.T2030 || {};
T2030.chapters = [
  {
    id: 'people', nav: 'People', kind: 'cover', essential: true,
    eyebrow: 'Takeda 2030',
    title: ['People are', 'our advantage.'],
    intro: 'By 2032 we intend to lead in our therapeutic areas. The medicines are coming. The people who will carry them are being chosen, developed and promoted now.',
    question: 'How do we become exceptional at building exceptional people?',
    premise: 'Seven decisions that reach leaders like us every quarter. Take the chair, make the call and see what it leaves behind.',
    facts: [
      { value: '2 + 1', label: 'Two medicines launched in 2026. A third could follow in the first half of 2027.', ref: 'T1' },
      { value: '80%', label: 'of our processes are being rethought by 2028.', ref: 'T10' },
      { value: '7,200', label: 'people leaders decide who is hired, moved, developed and promoted.', ref: 'T5' }
    ],
    refs: ['T1', 'T3', 'T4', 'T10', 'T5', 'T2']
  },
  {
    id: 'choose', nav: 'Choose', kind: 'decision', decision: 'choose', pillar: 'Hiring',
    title: ['Great organizations begin', 'with the people they choose.'],
    opportunity: 'Every launch, site and lab inherits the quality of our hiring decisions. Many interviews can reward how well a person talks about the work more than how well they do it.',
    why: 'Structured interviews predict performance better than any other common method. Unstructured ones are among the weakest.',
    whyRef: 'R1',
    refs: ['R1', 'C18', 'C6', 'C3', 'R13', 'R12', 'R22', 'R11', 'T5']
  },
  {
    id: 'discover', nav: 'Discover', kind: 'decision', decision: 'discover', pillar: 'Hidden talent',
    title: ['Our next breakthrough', 'may already be here.'],
    opportunity: 'The person we need next is often already with us, in another country, function or grade. Our reviews can end up seeing mostly the people who are already visible.',
    why: 'In one large firm, three in four managers said they held on to talented people. Those people stopped applying.',
    whyRef: 'R3',
    refs: ['R3', 'T6', 'C13', 'C10', 'C12', 'R21', 'C19']
  },
  {
    id: 'deploy', nav: 'Deploy', kind: 'decision', decision: 'deploy', pillar: 'Staffing', essential: true,
    title: ['Bring the right people', 'to the right challenge.'],
    opportunity: 'Two launches, a transformation and a new operating model all want the same scarce experts. Opening a requisition is one answer. It is rarely the first question.',
    why: 'In one firm, outside hires were paid about 18% more than colleagues promoted into the same jobs, and were rated lower for two years.',
    whyRef: 'R2',
    refs: ['R2', 'C12', 'C1', 'C15', 'C16', 'R20', 'T3', 'T2', 'T12']
  },
  {
    id: 'grow', nav: 'Grow', kind: 'decision', decision: 'grow', pillar: 'Development',
    title: ['Let the work', 'grow the person.'],
    opportunity: 'A course prepares someone for a responsibility. Only the work, with a coach beside them, shows they are ready for it. Every important assignment can leave a second person able to do it.',
    why: 'Challenge builds leaders up to a point. Past it, learning falls unless feedback is close at hand.',
    whyRef: 'R6',
    refs: ['R6', 'T11', 'T14', 'C14', 'C11', 'C9', 'R16', 'R19']
  },
  {
    id: 'lead', nav: 'Lead', kind: 'decision', decision: 'lead', pillar: 'Leadership', essential: true,
    title: ['Build leaders', 'who build leaders.'],
    opportunity: 'Our 7,200 people leaders decide most of what this strategy asks for. We tend to promote the person with the best results. The better question is what they leave behind.',
    why: 'Across sales teams in 214 firms, top sellers were promoted even when other signs better predicted who would manage well.',
    whyRef: 'R4',
    refs: ['R4', 'R5', 'C17', 'C5', 'C2', 'T8', 'T7', 'R10']
  },
  {
    id: 'recognize', nav: 'Recognize', kind: 'decision', decision: 'recognize', pillar: 'Performance',
    title: ['Recognize what people', 'make possible.'],
    opportunity: 'People repeat what gets recognized. If only the presenter is seen, ideas and talent stay where they are. If helping another team counts, they travel.',
    why: 'Takeda-ism already asks us to strive for collective success. Our reviews should be able to see it.',
    whyRef: 'T7',
    refs: ['C7', 'R7', 'R8', 'R9', 'C4', 'R10', 'T7', 'T5']
  },
  {
    id: 'stronger', nav: 'Stronger', kind: 'decision', decision: 'stronger', pillar: 'Ownership and memory', essential: true,
    title: ['Leave the organization', 'stronger.'],
    opportunity: 'When a programme slips, can someone inside Takeda show what works, explain the delay and decide what happens next? And when it ends, does what we learned stay with us?',
    why: 'Our digital portfolio already stops work whose value case no longer holds. The same discipline applies to progress and to partners.',
    whyRef: 'T10',
    refs: ['C8', 'R14', 'R15', 'T10', 'T13', 'T9', 'C14', 'R16']
  },
  {
    id: 'plan', nav: 'Our plan', kind: 'plan', essential: true,
    eyebrow: 'The decision we ask for',
    title: ['Start where', 'it matters most.'],
    intro: 'Three proving grounds on work the Executive Team already reviews. Ninety days. One rule. No new platform, headcount or restructuring.',
    refs: ['T1', 'T3', 'T4', 'T10', 'T6', 'T11', 'R17', 'R18']
  }
];
