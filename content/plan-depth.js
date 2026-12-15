/* Depth sections for the plan: pipelines, capabilities, the next five years, hard questions, value logic. */
window.T2030 = window.T2030 || {};
T2030.planDepth = {
  pipelines: {
    title: 'The people pipeline behind the product pipeline',
    intro: 'We move medicines through evidence gates. We can treat readiness the same way: shown in the work, witnessed by qualified colleagues, one responsibility at a time.',
    stages: [
      ['Signal', 'Shows the skill on a bounded task, observed by a practitioner.'],
      ['Proof', 'Delivers part of a real assignment with a coach.'],
      ['Independent', 'Delivers alone to the standard, confirmed by someone other than the coach.'],
      ['Multiplier', 'Teaches others and leaves a successor.']
    ],
    rows: [
      ['Hiring', ['The same case for every finalist', 'First 90 days against the scorecard', 'Twelve-month review of the hire', 'Assesses and onboards the next hire']],
      ['Internal talent', ['A real task on Career Navigator', 'A part-time or short assignment', 'A move with backfill and a date', 'Sponsors the next mover']],
      ['Critical skills', ['Supervised practice in a safe setting', 'A workstream with a coach', 'Qualified cover for the decision', 'Coaches the next learner']],
      ['Leadership', ['Leads a decision with a coach', 'Leads a team and a result', 'Leads leaders, with a successor ready now', 'Their people lead elsewhere in Takeda']]
    ],
    note: 'A stage describes readiness for one responsibility. It is not a rating of the person, and no system assigns it.'
  },
  capabilities: {
    title: 'What we build, buy, borrow and keep',
    rows: [
      { route: 'Build internally', why: 'These decide our results, and they take years to grow.',
        items: ['Launch leadership in our three therapeutic areas', 'Scientists who work with data and AI and can challenge a model', 'Quality and regulatory judgment, including release decisions', 'People leadership and coaching', 'Business ownership of digital work'] },
      { route: 'Recruit externally', why: 'Hire for what we cannot build in time, and pair every hire with a colleague.',
        items: ['Expertise new to Takeda, such as dermatology market knowledge', 'Deep AI and data engineering where our bench is thin', 'Leaders who bring a capability, chosen on work-based evidence'] },
      { route: 'Develop with partners', why: 'Partners extend us fastest when the knowledge ends up inside.',
        items: ['Frontier AI methods with specialist companies', 'Biomanufacturing training with universities and colleges', 'Surge capacity, with an internal owner and an exit date'] },
      { route: 'Strengthen with technology', why: 'Technology widens access and saves time. It does not judge people.',
        items: ['Finding expertise and past decisions across units', 'Practice at scale: AI role plays for interviews and coaching', 'Guidance in the flow of work through Performance Pal and myAibou', 'Routine drafting and analysis, with a qualified person accountable'] },
      { route: 'Preserve as institutional knowledge', why: 'A competitor cannot hire this. It leaves with people unless we capture it.',
        items: ['Plasma and biologics manufacturing know-how', 'Regulatory history and the reasoning behind decisions', 'Lessons from quality investigations', 'Launch playbooks from ORZEYFUL and MIMRYLO', 'How we apply Patient, Trust, Reputation, Business'] }
    ]
  },
  shifts: {
    title: 'The next five years of work',
    intro: 'Five shifts we should plan for. Each rests on published evidence, with its limits stated in the library.',
    rows: [
      { title: 'Plan the work, then the workforce', ref: 'C15',
        text: 'AI changes tasks before it changes jobs. For each function we ask which tasks a person must own, which a person does with AI, and which can be automated under a named owner. Roles follow from the answer.' },
      { title: 'Smaller teams, wider skills', ref: 'R20',
        text: 'In one field experiment, individuals working with AI matched two-person teams without it, and proposed ideas outside their own specialty. Teams will get smaller. Judgment, integration and fluency across functions will matter more.' },
      { title: 'Newcomers learn faster, if we design for it', ref: 'R19',
        text: 'In a study of 5,000 support agents, AI assistance helped the least experienced most. It can also remove the routine work that used to teach people the job. Apprenticeship now has to be designed: real decisions, a coach and time.' },
      { title: 'Human judgment stays accountable', ref: 'T10',
        text: 'Scientific, ethical and regulated decisions keep a qualified person in charge. We need more people who can question a model’s answer and explain their own decision in the lab, in the plant and in front of a regulator.' },
      { title: 'Learning speed is the advantage', ref: 'T5',
        text: 'Tools will keep changing. The lasting edge is how quickly our people become good at new work. That is why the plan measures time to demonstrated proficiency.' }
    ]
  },
  questions: {
    title: 'The hard questions',
    intro: 'What we would ask in your seat, and our answer today.',
    rows: [
      { lens: 'CEO', q: 'We are in the middle of a transformation and three launches. Why add this now?',
        a: 'It adds nothing new to run. It changes how we staff, develop and review work that is already under way. The launches and the transformation are the reason: both depend on moving and growing people faster than we do today.' },
      { lens: 'CEO', q: 'How is this different from programmes we have run before?',
        a: 'It is tied to results the Executive Team already reviews. It is tested for 90 days before anything is scaled, and each proving ground can be stopped. A leadership programme asks people to learn. This asks the work to teach.' },
      { lens: 'CFO', q: 'What is the return?',
        a: 'We will not quote a number we cannot support. In the first 30 days we set Takeda baselines for external hiring in critical roles, time to proficiency, regretted losses and partner rework. At day 90 we report movement against them, with the cost of coaching and backfill included.' },
      { lens: 'CFO', q: 'Does developing people slow delivery?',
        a: 'Sometimes it should not be attempted. With eight weeks to a launch, we lend an expert or use a partner. The four staffing questions exist to make that call. Where time allows, the cost is coaching hours and backfill, agreed with Finance in advance.' },
      { lens: 'Technology', q: 'Do we need a new skills or knowledge platform?',
        a: 'No. Career Navigator, Bloom, Performance Pal and the workspaces we already have are enough to start. We would invest in search across units only after teams show they reuse what they find.' },
      { lens: 'Technology', q: 'Will proof at every milestone slow our partners down?',
        a: 'It replaces a status report with a working demonstration, which is quicker to judge. Partners know what earns payment. Our own people learn to run what we buy.' },
      { lens: 'International', q: 'Will global priorities strip my markets of their best people?',
        a: 'Not without cover. A move needs a backfill plan and a date, and a market can delay it for delivery reasons. What changes is that releasing talent counts for the General Manager, and smaller markets get the same access to global work.' },
      { lens: 'International', q: 'Does one method fit eighty countries?',
        a: 'The principles are common. Employment law, consultation and reward rules stay local, and each affiliate adapts the practice. The first proving ground includes two International markets so that we learn this early.' },
      { lens: 'HR', q: 'What does HR actually control here?',
        a: 'The methods: how we assess, post work, review contribution and verify readiness. The decisions stay with business leaders, and technical standards with the functions. Every chapter separates the three.' },
      { lens: 'HR', q: 'Could contribution records become surveillance, or a new ranking?',
        a: 'They are designed not to. No individual scores, no leaderboard of who is named, no automated judgment. Confirmed contributions are counted only as team-level totals. The team that benefited confirms a contribution in conversation, and employees can see and correct what is recorded.' }
    ]
  },
  value: {
    title: 'Where the value comes from',
    intro: 'Four levers. We state the logic and the published evidence. Takeda’s own figures are set as baselines in the first 30 days.',
    rows: [
      { lever: 'Fewer, better external hires in critical roles', refs: ['R2', 'R1'], measures: ['M12', 'M1'],
        logic: 'An outside hire usually costs more and starts slower. Filling more critical roles from proven successors reduces both. Where we do hire, selecting on the work reduces expensive mistakes.' },
      { lever: 'Faster readiness for launches and sites', refs: ['R6', 'T5'], measures: ['M2', 'M6'],
        logic: 'A launch or a site that depends on one expert waits for that expert. A second qualified person shortens the queue and removes a single point of failure.' },
      { lever: 'Keeping the people we most need', refs: ['R21', 'R5'], measures: ['M4'],
        logic: 'Transformations raise voluntary turnover unless people see fairness and a future. Leaders who develop people keep them.' },
      { lever: 'Less rework and less dependence on partners', refs: ['C8', 'T13'], measures: ['M9'],
        logic: 'Paying for working proof, and being able to run what we buy, reduces second phases and long support contracts.' }
    ]
  }
};
