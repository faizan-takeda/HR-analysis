/* Decision 5. People and events are fictional. fx = [result, capability, trust]. */
window.T2030 = window.T2030 || {}; T2030.decisions = T2030.decisions || {};
T2030.decisions.lead = {
  id: 'lead', name: 'The appointment', you: 'You make this appointment.', room: 'lab',
  board: { kicker: 'One seat, two finalists', title: 'Head of AI-enabled discovery', lines: ['Marcus · highest output for four years', 'Priya · on plan, four leaders developed'] },
  brief: 'We are appointing the head of our AI-enabled discovery unit. Marcus is our most productive scientist. His group has delivered more candidates than any other for four years. Priya’s group delivers to plan. Four people she developed now lead teams across Takeda.',
  cast: [
    { id: 'pres', look: 6, name: 'Victoria', role: 'Head of Research' },
    { id: 'hr', look: 1, name: 'Samuel', role: 'HR partner' },
    { id: 'sci', look: 0, name: 'Noor', role: 'Senior scientist' }
  ],
  situations: [
    { id: 'base', label: 'As briefed', note: 'Marcus: highest output, highest attrition, nobody promoted from his group in four years.',
      lines: {
        pres: 'Marcus delivers. In a year like this one, I need people who deliver.',
        hr: 'Look at what each of them leaves behind. Four of Priya’s people now lead teams. Marcus has lost six good scientists in two years and promoted none.',
        sci: 'I have worked for both. With Marcus I learned to stay out of the way. With Priya I learned to run a programme.' } },
    { id: 'threat', label: 'What if Marcus says he will leave?', note: 'Marcus has told Victoria he will resign if he is passed over.',
      lines: {
        pres: 'He means it. I cannot lose my most productive scientist this year.',
        hr: 'If an ultimatum wins the seat, every leader here learns how seats are won. Offer him the senior expert role, and mean it.',
        sci: 'If Marcus runs the unit, three of us are already talking to other companies. Nobody has asked us.' } },
    { id: 'missed', label: 'What if Priya had missed her plan?', note: 'Priya’s group delivered below plan last year. Her people still thrive.',
      lines: {
        pres: 'Developing people is not a substitute for delivering. Priya missed her plan.',
        hr: 'True. And Marcus has no bench. Each has half of the job. I would not promote either on today’s evidence.',
        sci: 'Priya protected us when the programme was cut. But we did miss. She would say so herself.' } }
  ],
  options: [
    { id: 'a', label: 'Appoint Marcus', hint: 'The results speak.' },
    { id: 'b', label: 'Appoint Priya', hint: 'The leader who multiplies.' },
    { id: 'c', label: 'Assess both the same way', hint: 'Three weeks. Peers, reports, one hard case.' }
  ],
  outcomes: {
    base: {
      a: { verdict: 'costly', title: 'We promoted our best scientist', fx: [0, -2, -1], ref: 'R4',
        text: 'Output holds for a year. Then two of his strongest group leaders leave, and the unit discovers how much of the result they were carrying. We gained a reluctant manager and lost our most productive scientist from the bench.' },
      b: { verdict: 'strong', title: 'Steady, then stronger', fx: [1, 2, 1], ref: 'R5',
        text: 'Priya’s first year is steady. By the second, hers is the unit other teams recruit from, and it is delivering above plan with people she developed. Marcus is offered a senior expert role with real standing, and keeps doing what he does best.' },
      c: { verdict: 'strong', title: 'A decision we could explain', fx: [1, 1, 2], ref: 'C17',
        text: 'Three weeks bought evidence: views from peers and direct reports, and one hard people decision worked through in front of a panel. It confirmed what the output figures hid. Both finalists heard the same feedback, and each understood the choice.' }
    },
    threat: {
      a: { verdict: 'costly', title: 'The ultimatum worked', fx: [0, -2, -2], ref: 'R5',
        text: 'We kept Marcus and showed 7,200 people leaders what gets rewarded. Within a year three group leaders have gone. The seat was won by a threat, and everyone knows it.' },
      b: { verdict: 'mixed', title: 'One hard quarter', fx: [-1, 1, 1], ref: 'R5',
        text: 'Marcus leaves. One programme slips a quarter. Two group leaders who had been preparing to go decide to stay. The expert role we offered him is now real, and the next star scientist takes it.' },
      c: { verdict: 'strong', title: 'The same test for both', fx: [1, 1, 2], ref: 'C17',
        text: 'We hold the process. Marcus takes the assessment and sees what his peers and reports said. He accepts the senior expert role, with a coach. Had he walked, we would at least have known exactly what we were losing.' }
    },
    missed: {
      a: { verdict: 'costly', title: 'Half a leader, promoted', fx: [0, -2, -1], ref: 'R4',
        text: 'Marcus brings the delivery and none of the bench. The unit’s results hold for as long as his people stay.' },
      b: { verdict: 'costly', title: 'The wrong lesson', fx: [-1, 0, -1], ref: 'T8',
        text: 'Promoting Priya now tells the organization that developing people excuses a missed plan. It does not. Leading here means results that last, and that takes both.' },
      c: { verdict: 'strong', title: 'Neither yet, both growing', fx: [0, 1, 1], ref: 'C17',
        text: 'The assessment shows two leaders with half the job each. An experienced leader takes the seat for twelve months. Marcus gets a people goal and a coach. Priya gets a delivery goal and a sponsor. In a year we choose between two stronger candidates.' }
    }
  },
  proposed: { base: ['b', 'c'], threat: ['c'], missed: ['c'] },
  insight: 'Results tell us what a leader delivered. What they leave behind tells us whether it will last.',
  proposal: {
    move: 'Promote on what leaders leave behind.',
    line: 'Every leadership decision asks two questions: what did this person deliver, and who is stronger because of them?',
    steps: [
      ['Ask two questions every time', 'What did this leader deliver, and how? Who is stronger because of them: successors ready, people promoted out, talent released to other teams, credit shared? Both answers need evidence, and both count.'],
      ['Look from more than one direction', 'Every finalist takes the same assessment: a realistic leadership decision worked through Patient, Trust, Reputation, Business, plus the views of peers and direct reports. One panel member sits outside the reporting line.'],
      ['Keep two ways to grow', 'Our best scientists, engineers and specialists should not have to manage people in order to advance. A senior expert path carries real standing, and coaching others is part of it.']
    ],
    tableTitle: 'What we look for, in Takeda’s own terms',
    table: [
      ['Think Strategically', 'Sound judgment for patients and the business. Makes complexity simple.'],
      ['Inspire Others', 'Integrity. Builds trust. Invites challenge and listens to it.'],
      ['Deliver Priorities', 'Owns decisions and outcomes. Decides with incomplete information. Results that last.'],
      ['Elevate Capabilities', 'Attracts exceptional people. Develops successors. Shares talent, credit and opportunity.']
    ],
    owns: {
      hr: ['The assessment, the panels and the talent review format', 'The evidence standard for “ready now” and “ready in time”', 'The senior expert path'],
      shared: ['The appointment itself and the example it sets', 'Time for peers and reports to contribute'],
      fn: ['The scientific and technical bar for expert roles', 'Local promotion rules and consultation']
    },
    today: 'Our four leadership behaviors already include Elevate Capabilities. Takeda Aspire, the Senior Leader Induction Program and the Global Induction Forum develop senior leaders. What is missing is evidence of what each leader leaves behind.',
    measures: ['M5', 'M4', 'M11'],
    check: 'For each critical role, do we have one successor ready now and one ready in time, shown by work they have done? Do our last ten leadership appointments still look right a year later?'
  },
  ask: {
    pres: [['What would change your mind about Marcus?', 'Seeing that his results depend on people who are about to leave. I look at output. I have not been looking at the bench.'],
           ['Can we afford a steady first year?', 'I can afford steady. I cannot afford to rebuild a unit in year two.']],
    hr: [['Is this a popularity contest?', 'No. Reports and peers describe what they saw, against the same questions. A panel reads that beside the results and the case. No single view decides.'],
         ['What happens to the person not chosen?', 'They hear the same evidence we used, and they get a real next step: an expert role, or a named goal with a coach.']],
    sci: [['What did Priya do differently?', 'She gave me the programme review to present, then told me afterwards what she would have cut. Marcus presented my data himself.'],
          ['Would Marcus’s group say the same?', 'Ask them. That is my point. Nobody has.']]
  }
};
