/* Decision 3. People and events are fictional. fx = [result, capability, trust]. */
window.T2030 = window.T2030 || {}; T2030.decisions = T2030.decisions || {};
T2030.decisions.deploy = {
  id: 'deploy', name: 'The launch wave', you: 'You sponsor both launches.', room: 'launch',
  board: { kicker: 'One capability, two launches', title: 'Launch insights team', lines: ['ORZEYFUL · next-wave markets', 'Zasocitinib · five markets in six months'] },
  brief: 'Zasocitinib is six months from launch in five markets. It needs a team that turns patient and prescriber data into weekly launch decisions. The eight people who built that for ORZEYFUL are busy taking it to new markets. More launches are coming.',
  cast: [
    { id: 'lead', look: 6, name: 'Elena', role: 'Launch lead, zasocitinib' },
    { id: 'vet', look: 7, name: 'Kofi', role: 'Insights lead, ORZEYFUL' },
    { id: 'fin', look: 1, name: 'Mark', role: 'Finance partner' },
    { id: 'suc', look: 2, name: 'Sana', role: 'Analyst, Innovation Capability Center' }
  ],
  situations: [
    { id: 'base', label: 'As briefed', note: 'Six months to launch. The expertise exists inside. The need will last.',
      lines: {
        lead: 'I need this working before launch. I do not mind where the people come from. I mind that someone owns it.',
        vet: 'I built this once. I cannot leave ORZEYFUL’s expansion. I could coach four people one day a week.',
        fin: 'Six hires are a permanent answer. Is this a permanent need? And what stops when this starts?',
        suc: 'I have supported this work for a year. Give me the hard part and a coach, and I will be ready by the summer.' } },
    { id: 'fast', label: 'What if launch were eight weeks away?', note: 'Approval came early. Launch is in eight weeks, not six months.',
      lines: {
        lead: 'Eight weeks. I need people who have done this before, on Monday.',
        vet: 'Learning this takes twelve weeks. You have eight. Take two of us for the peak, with a return date, and let Sana shadow.',
        fin: 'A short loan with cover I can support. Or a partner for eight weeks with an end date. Not six permanent roles.',
        suc: 'I will not be ready to lead it in eight weeks. I can shadow every decision, so that next time I am.' } },
    { id: 'newskill', label: 'What if nobody inside had done this?', note: 'Dermatology payer analytics is new to us. Nobody at Takeda has built it.',
      lines: {
        lead: 'This part is new. Dermatology payers do not behave like any market we know.',
        vet: 'I cannot coach what I have never done. Hire for it, and put one of ours beside each hire.',
        fin: 'This is the case for hiring. Two people for what we cannot teach. Not six.',
        suc: 'Pair me with whoever you bring in. In a year I will be the one teaching the next team.' } }
  ],
  options: [
    { id: 'a', label: 'Open six requisitions', hint: 'Hire the capability.' },
    { id: 'b', label: 'Move the ORZEYFUL team', hint: 'Our best people, on the next launch.' },
    { id: 'c', label: 'Pair veterans with successors', hint: 'Coach one day a week. Check at weeks 6 and 12.' },
    { id: 'd', label: 'Bring in a partner', hint: 'Buy the capability for now.' }
  ],
  outcomes: {
    base: {
      a: { verdict: 'costly', title: 'The launch arrives first', fx: [-1, 0, -1], ref: 'R2',
        text: 'Offers go out in month three. The new team becomes productive after the launch has happened. The veterans carry it on evenings and weekends. We paid the outside premium and still borrowed our own experts.' },
      b: { verdict: 'mixed', title: 'One launch won, one exposed', fx: [0, -1, 0],
        text: 'Zasocitinib gets the best team we have. ORZEYFUL’s next markets lose theirs. Two launches now depend on the same eight people, and none of them has a successor.' },
      c: { verdict: 'strong', title: 'Twelve people where there were eight', fx: [1, 2, 1], ref: 'R6',
        text: 'Kofi and one colleague coach a day a week. Four people from analytics, medical and the Innovation Capability Center take the work, with readiness checks at week 6 and week 12. Zasocitinib launches with its own team. A lower-priority reporting project was stopped to make the time.' },
      d: { verdict: 'mixed', title: 'On time, and on the hook', fx: [1, -1, 0], ref: 'R14',
        text: 'The partner delivers a working engine by launch. A year later we still pay them to run it, and nobody inside can explain how it decides. The capability we needed most is the one we rented.' }
    },
    fast: {
      a: { verdict: 'costly', title: 'Hiring cannot beat the calendar', fx: [-2, 0, -1], ref: 'R2',
        text: 'No requisition is filled and productive in eight weeks. The launch runs without the capability, and the new roles arrive when the peak has passed.' },
      b: { verdict: 'strong', title: 'A loan with a return date', fx: [1, 1, 1],
        text: 'Two veterans move across for the peak, with a return date and named cover on ORZEYFUL. Sana shadows every decision. The launch holds, and this is the last time we have no choice.' },
      c: { verdict: 'mixed', title: 'Too slow for this deadline', fx: [-1, 1, 0], ref: 'R6',
        text: 'Twelve weeks of learning does not fit into eight. The successors are not ready at launch, and the veterans do the work anyway while still coaching. It was the right method on the wrong timeline.' },
      d: { verdict: 'strong', title: 'Cover for the peak, with an exit', fx: [1, 1, 0], ref: 'C8',
        text: 'A partner covers eight weeks under an internal owner. The final payment depends on one of our analysts repeating every task unaided. We bought time and kept the knowledge.' }
    },
    newskill: {
      a: { verdict: 'strong', title: 'This time, hire', fx: [1, 1, 1], ref: 'R2',
        text: 'Nobody inside has done it, so we recruit two specialists, chosen on the same work-based assessment, and pair each with a colleague. By the next launch the knowledge is ours. The other four roles are filled from inside.' },
      b: { verdict: 'costly', title: 'Moving the gap', fx: [-1, 0, -1],
        text: 'The ORZEYFUL veterans are excellent at something else. Moving people who have never done this work leaves a gap in both teams.' },
      c: { verdict: 'costly', title: 'No one to learn from', fx: [-1, -1, 0], ref: 'R6',
        text: 'Coaching needs someone who knows. The team learns by trial, at the launch’s expense.' },
      d: { verdict: 'mixed', title: 'Right for the first months', fx: [1, 0, 0], ref: 'C8',
        text: 'A specialist partner covers the opening months while the hires arrive, with an internal owner and an end date. If the end date slips, this becomes the dependency we were trying to avoid.' }
    }
  },
  proposed: { base: ['c'], fast: ['b', 'd'], newskill: ['a'] },
  insight: 'There is no best route. There is the best route for this deadline, this expertise and this length of need.',
  proposal: {
    move: 'Decide the route before the requisition.',
    line: 'Four questions point to move, develop, hire, partner or stop. Every assignment then names two results.',
    steps: [
      ['Start from the work', 'For each priority the owner states the outcome, the decisions it needs, the date and how long the need will last. Finance and HR confirm what stops to make room. Strategy & Portfolio Development sees competing demands for the same people.'],
      ['Ask four questions', 'Is someone ready now, with real cover for their current work? Could someone be ready in time with a coach? Is this a peak or a lasting need? Does the expertise exist anywhere in Takeda? The answers point to the route.'],
      ['Name two results', 'Every assignment states the business result and who will be able to do this work next time. People on loan return on an agreed date, or the releasing team gets a backfill.']
    ],
    routesTitle: 'Eight routes and when to use each',
    routes: [
      ['Use the existing team', 'The work fits its remit and capacity.', 'Quiet overload.'],
      ['Form a cross-functional team', 'No single unit holds the skills.', 'Name one accountable owner.'],
      ['Lend an expert', 'A peak of weeks or months, and cover is real.', 'Agree the return date first.'],
      ['Transfer', 'The need lasts and the person wants the move.', 'Backfill the home team.'],
      ['Develop into the role', 'Time to learn fits the deadline and a coach exists.', 'Verify readiness. Do not assume it.'],
      ['Recruit externally', 'A lasting need for expertise we cannot build in time.', 'Assess on the work. Pair for transfer.'],
      ['Engage a partner', 'Short, specialised or surge work.', 'Internal owner, working proof, exit date.'],
      ['Consolidate or stop', 'Similar work exists, or it is worth less than what it displaces.', 'Decide openly. Credit both teams.']
    ],
    owns: {
      hr: ['The four questions and a view of who is really available', 'Fair terms for loans, transfers and returns', 'A record of why each external search was opened'],
      shared: ['Priority, what stops and the final route', 'Budget for backfill and coaching time'],
      fn: ['Qualification and sign-off', 'Headcount within the approved plan']
    },
    today: 'Strategy & Portfolio Development links strategy to portfolio decisions. The Innovation Capability Centers tripled our digital workforce by bringing outsourced work inside. Career Navigator shows who is interested.',
    measures: ['M6', 'M12', 'M8'],
    check: 'For each critical launch role: who is ready now, who will be ready in time, and where must we recruit?'
  },
  ask: {
    lead: [['What do you need most?', 'One person who owns the answer every week. Six brilliant people with no owner are worse than three with one.'],
           ['Would you accept less scope?', 'Yes. Three markets done properly beat five done badly. Tell me early which three.']],
    vet: [['Why not simply move across?', 'Because ORZEYFUL’s next markets would then be where zasocitinib is today. I would rather build four people who can do what I do.'],
          ['What does coaching cost you?', 'One day a week for twelve weeks. Someone has to agree what I stop doing on that day.']],
    fin: [['What do six hires really cost?', 'Salaries are the small part. Add the months before they are useful and the premium we pay to bring people in. I would spend a fraction of that on backfill and coaching time.'],
          ['When would you fund external hires?', 'When the need is lasting and nobody inside can be ready in time. Then hire properly, and for exactly that.']],
    suc: [['Are you ready for this?', 'For the analysis, yes. For telling a launch lead her favourite market is underperforming, I need Kofi beside me the first few times.'],
          ['What happens to your current work?', 'Two reports I produce could stop tomorrow. Nobody has asked whether anyone reads them.']]
  }
};
