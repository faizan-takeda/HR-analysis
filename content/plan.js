/* The plan: the ask, the first 90 days and the road to 2032. Depth sections live in plan-depth.js. */
window.T2030 = window.T2030 || {};
T2030.plan = {
  ask: {
    title: 'The decision we ask for',
    items: [
      'Back three 90-day proving grounds from January 2027: a launch, a site and a programme the Executive Team already reviews.',
      'Adopt one rule in them. Every piece of work names two results: the business result, and who will be more capable because of it.',
      'Review each at day 90, as FY2027 begins. Scale, refine or stop, on evidence.'
    ],
    not: 'No new platform and no restructuring. Formal pay, rating and promotion rules do not change during the trial. The cost is coaching time and backfill, agreed with Finance before each ground starts.'
  },
  why: {
    title: 'Why start here',
    text: 'A small start would be safe and would teach us little. This one sits on work that will be judged anyway. If the approach helps a launch, a site rollout and a digital programme, we will see it in results leaders already track.'
  },
  rule: {
    name: 'Two results',
    text: 'Every important piece of work should leave Takeda with a stronger business and more capable people. We ask for both at the start and check both at the end.'
  },
  grounds: [
    { id: 'launch', name: 'The launch', where: 'Zasocitinib launch readiness, starting with two of its five markets',
      work: 'Run the four staffing questions on the roles and decisions the launch depends on. Fill each by the best route. Assess every finalist for a leader role on the same case. Open critical assignments to all markets.',
      results: ['Launch readiness milestones met', 'A named second person for each critical decision, coached by ORZEYFUL veterans'],
      owner: 'Launch lead with the HR partner. Finance confirms what stops.', tests: ['choose', 'discover', 'deploy'] },
    { id: 'site', name: 'The site', where: 'One manufacturing site rolling out One Day Batch Release',
      work: 'A deputy leads a real workstream with the expert as coach, inside existing qualification rules. An independent observer confirms what the deputy can do alone. The next site lead is chosen on the same work-based case.',
      results: ['Rollout milestones and release lead time', 'A second person able to lead the next site'],
      owner: 'Site head with site HR. Quality keeps release authority.', tests: ['grow', 'lead'] },
    { id: 'programme', name: 'The programme', where: 'One partner-delivered digital programme with a business unit',
      work: 'Name one accountable business owner and a practitioner from an Innovation Capability Center. Pay milestones on working proof. Record the lesson where the next team can find it.',
      results: ['Milestones accepted on working evidence', 'Tasks our own people can run unaided'],
      owner: 'Business sponsor with Data, Digital & Technology. Procurement owns the contract.', tests: ['stronger', 'recognize'] }
  ],
  across: 'In all three, teams hold the contribution conversation: three questions, confirmed by the team that benefited.',
  first90: [
    { when: 'Days 1–30', title: 'Set the baseline',
      text: 'Each owner records where we stand today: critical roles with a ready successor, time to fill, time to proficiency, partner tasks our people can repeat, and how the teams answer three trust questions. HR confirms fair access and any local consultation. Finance confirms what stops.' },
    { when: 'Days 31–75', title: 'Do the work differently',
      text: 'The launch team staffs by the four questions. The site deputy leads with a coach. The programme shows working proof at each milestone. HR and the owners meet every two weeks to remove obstacles. Any serious quality, safety or privacy concern stops the trial.' },
    { when: 'Days 76–90', title: 'Decide on evidence',
      text: 'An independent observer confirms what people can now do. Owners compare results with the baseline, including workload, cost and anything that got worse. Each proving ground returns to the Executive Team with its own recommendation.' }
  ],
  gates: [
    { id: 'scale', name: 'Scale', text: 'Extend to two similar teams if the business result held, a second person met the standard without help, and time, cost and workload stayed within the limits agreed on day one.' },
    { id: 'refine', name: 'Refine', text: 'Repeat for another 90 days if results were mixed or the evidence is thin. Change one thing and keep the baseline.' },
    { id: 'stop', name: 'Stop', text: 'End it if quality, safety or trust suffered, or the need has gone. Record why, so the next team does not repeat it.' }
  ],
  roadmap: [
    { when: 'January to March 2027', title: 'Prove it on real work',
      points: ['Three proving grounds on a launch, a site and a programme', 'Baselines set in the first 30 days', 'One rule: two results', 'A separate decision for each at day 90'] },
    { when: 'FY2027', title: 'Make it how we staff and review',
      points: ['Extend what worked across functions, including Medical, Regulatory, Plasma-Derived Therapies and Vaccines', 'Build assessor and coach pools from Be a Great Coach alumni', 'Put the four staffing questions before every critical requisition', 'Remove what blocks moves: backfill, release time, local terms'] },
    { when: 'FY2028 to FY2029', title: 'Connect people to the portfolio',
      points: ['Review critical skills, succession and hiring beside the portfolio with Strategy & Portfolio Development', 'Ask the two leadership questions in every senior appointment', 'Apply the contribution principles in performance, once tested and consulted', 'Link each unit’s register so that lessons travel'] },
    { when: 'FY2030 to FY2031', title: 'An organization that anticipates',
      points: ['See skill demand two years ahead of each launch and site change', 'Aim for a proven successor in each critical role', 'Retire requirements that no longer matter', 'Treat capability built as a result in every major review'] },
    { when: '2032', title: 'Leaders we built',
      points: ['Lead in our therapeutic areas with leaders we developed ourselves', 'Each generation of leaders leaves a stronger organization'] }
  ],
  ledger: [
    { id: 'result', name: 'Result', text: 'What we delivered' },
    { id: 'capability', name: 'Capability', text: 'Who can do it next time' },
    { id: 'trust', name: 'Trust', text: 'Whether people believe that helping others counts' }
  ],
  debrief: {
    intro: 'Each call moved three things. This is an illustration of direction, built from the evidence in each chapter. It is not a forecast.',
    profiles: {
      strong: ['Stronger with every launch', 'Your calls delivered and left more people able to deliver next time. This is the organization the plan sets out to build.'],
      fast: ['Fast today, thin tomorrow', 'Your calls protected this year’s results. They also left the same few experts carrying the next launch. The gap shows on the day one of them leaves.'],
      slow: ['Capable, but late', 'You invested in people and paid for it in delivery. Development has to be sized to the deadline.'],
      brittle: ['Efficient and brittle', 'Results held. People also learned that developing talent and helping other teams goes unrewarded. Collaboration fades quietly, then quickly.'],
      mixed: ['A mixed inheritance', 'Some of your calls built capability and others spent it. The pattern is worth a conversation.'],
      none: ['Seven decisions', 'Take the chair in any chapter. Each call moves result, capability and trust, and this page shows what your calls would leave behind.']
    }
  }
};
