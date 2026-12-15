/* Decision 6. People and events are fictional. fx = [result, capability, trust]. ref is optional. */
window.T2030 = window.T2030 || {}; T2030.decisions = T2030.decisions || {};
T2030.decisions.recognize = {
  id: 'recognize', name: 'The year-end review', you: 'You sign off the year-end reviews.', room: 'yard',
  board: { kicker: 'One result, four contributions', title: 'A submission filed a month early', lines: ['Lena led it · Tomás built the check', 'Yuki taught two teams · Omar lent Tomás'] },
  brief: 'A major submission went in a month early. Lena led the programme and presented the result. Tomás, an engineer on loan, built the check that caught a data error three weeks before filing. Yuki taught two other teams the new drafting workflow. Omar lent Tomás for four months and covered his work.',
  cast: [
    { id: 'head', look: 7, name: 'Henrik', role: 'Programme head' },
    { id: 'rew', look: 6, name: 'Naoko', role: 'Rewards partner' },
    { id: 'omar', look: 1, name: 'Omar', role: 'Engineering manager' }
  ],
  situations: [
    { id: 'base', label: 'As briefed', note: 'Our review asks one question: what did you deliver?',
      lines: {
        head: 'Lena carried this for a year. If the lead does not get the top rating, who does?',
        rew: 'The form asks what each person delivered. It has nowhere to record what someone made possible for others.',
        omar: 'I gave up my best engineer for four months. My own numbers dipped. What exactly did I get for that?' } },
    { id: 'joint', label: 'What if nobody could separate who did what?', note: 'The four worked as one team from the first day. Nobody, including them, can say whose idea the check was.',
      lines: {
        head: 'They did everything together. I could not tell you whose idea the check was. Neither could they.',
        rew: 'Then the evidence says this was a team result. Recognizing the team is still a distinction: this team, above teams that delivered less.',
        omar: 'Tomás says the same. He does not want to be singled out for something four people did.' } },
    { id: 'credit', label: 'What if Lena presented the check as her own idea?', note: 'In the leadership update, Lena described the data check as her initiative.',
      lines: {
        head: 'She presented it as her idea. Maybe it was. I was not in those meetings.',
        rew: 'We do not need a confrontation. Ask the team that used the check who proposed it, who built it and who tested it. Make that routine.',
        omar: 'Tomás told me about that check in March. He has said nothing since. He will not make a fuss. He will just stop offering.' } }
  ],
  options: [
    { id: 'a', label: 'Top rating for Lena', hint: 'She led it.' },
    { id: 'b', label: 'The same good rating for all', hint: 'Nobody is left out.' },
    { id: 'c', label: 'Ask who made the difference', hint: 'The teams that used the work confirm it.' }
  ],
  outcomes: {
    base: {
      a: { verdict: 'costly', title: 'Rewarded, rightly, and alone', fx: [0, -1, -2],
        text: 'Lena deserves recognition and gets it. Tomás learns that the check nobody asked for counts for nothing. Omar learns not to lend his best engineer again. Next year the same request gets a different answer.' },
      b: { verdict: 'costly', title: 'Nobody upset, nobody seen', fx: [0, -1, -1],
        text: 'Everyone receives the same good rating. The people who did something exceptional hear the same message as everyone else. The strongest begin to wonder who notices.' },
      c: { verdict: 'strong', title: 'One more conversation', fx: [1, 1, 2], ref: 'C7',
        text: 'The three teams that used the work said what changed and who did it. Lena was recognized for leading, Tomás for the check that saved the filing, Yuki for teaching two teams, and Omar, in his own review, for releasing talent. The result was counted once. Next quarter three managers offered people before being asked.' }
    },
    joint: {
      a: { verdict: 'costly', title: 'One name on a shared result', fx: [0, -1, -2],
        text: 'Singling out the lead for work four people did together tells the other three that their year was support. The team that worked as one will think twice before doing so again.' },
      b: { verdict: 'strong', title: 'Here, equal is accurate', fx: [1, 1, 1],
        text: 'The team is recognized as a team, above teams that delivered less. Each review records the same joint result. Omar is credited for the loan in his own review. Differentiating on evidence sometimes means saying that the evidence is shared.' },
      c: { verdict: 'mixed', title: 'The right question, asked too hard', fx: [0, 0, 0],
        text: 'The teams that used the work confirm the result. They cannot separate the contributions either. Pressing for names turns one team into four claimants. The question was fair. The answer was “together”, and we should have taken it.' }
    },
    credit: {
      a: { verdict: 'costly', title: 'We rewarded the presentation', fx: [0, -1, -2], ref: 'R8',
        text: 'Lena receives the top rating for work that included someone else’s idea. Tomás says nothing and updates his CV. The people who saw it happen draw their own conclusions about what we value.' },
      b: { verdict: 'costly', title: 'The record stays wrong', fx: [0, -1, -1],
        text: 'Equal ratings avoid the question. The story that Lena built the check becomes the official one, because nobody asked.' },
      c: { verdict: 'strong', title: 'Corrected without a scene', fx: [1, 1, 2], ref: 'R9',
        text: 'The receiving team’s account settled it: who proposed, who built, who tested. Lena was still recognized for leading, and coached on sharing credit. It worked because confirming contributions is routine here. It was never an accusation.' }
    }
  },
  proposed: { base: ['c'], joint: ['b'], credit: ['c'] },
  insight: 'People repeat what gets recognized. When only the presenter is seen, only presenting grows.',
  proposal: {
    move: 'Count what people deliver and what they make possible.',
    line: 'Three questions in every check-in. The team that benefited confirms the contribution. No quotas.',
    steps: [
      ['Ask three questions', 'What did you deliver? Whose work did you build on? Who is more capable because of you? Performance Pal can prompt them, so the conversation needs no extra form.'],
      ['Let the receiving team confirm', 'A contribution to another team counts when that team says what changed. The business result is counted once. The originator, the builder, the coach and the manager who released them are each credited. Corrections are routine and private.'],
      ['Differentiate on evidence, not quotas', 'Exceptional contribution is recognized where it happened, for a person or for a team. Persistent underperformance is addressed directly, after asking whether it is a skill gap, the wrong role or a problem in how the work is set up.']
    ],
    tableTitle: 'The contribution conversation',
    table: [
      ['Business impact', 'What meaningful outcome did you help deliver?'],
      ['Quality of execution', 'How well and how responsibly was the work done?'],
      ['Ownership', 'Which decisions and outcomes did you take responsibility for?'],
      ['Judgment', 'Which risk did you raise, weigh or resolve?'],
      ['Collaboration', 'Who outside your team succeeded because of you?'],
      ['People development', 'Who became more capable through your work?'],
      ['Innovation', 'What did you improve, simplify or make possible?'],
      ['Organizational contribution', 'What lasting knowledge or capability did you leave?'],
      ['Values and integrity', 'How did Patient, Trust, Reputation, Business guide a hard call?']
    ],
    notes: [
      ['Why no quota', 'A fixed share of top ratings turns different contributions into a contest. In one laboratory study, forced ranking raised output on tasks people did alone. Results like this submission come from people helping each other, which that study did not test.'],
      ['When results fall short', 'Ask three things before acting. Is it a skill the person can build with coaching and a deadline? Is it the wrong role for a capable person? Or is it the set-up: unclear priorities, missing tools, too much work? Each has a different remedy. If none applies, address it directly and promptly.'],
      ['Test before changing policy', 'We would start in coaching conversations inside the trials. Formal pay, rating and promotion rules stay unchanged. Nobody is scored on how often they are named.']
    ],
    owns: {
      hr: ['The three questions, guidance and calibration method', 'A private route to correct the record', 'Checks for visibility bias and unequal access'],
      shared: ['Holding the conversation and confirming contributions', 'Leaders sharing credit in public'],
      fn: ['Local reward rules and consultation', 'Any change to pay or rating policy']
    },
    today: 'Takeda-ism asks us to strive for collective success. Leader development in FY2025 focused on excellence in performance reviews. Performance Pal already guides employees on performance management.',
    measures: ['M10', 'M11', 'M4'],
    check: 'How many contributions were confirmed by the team that benefited? Did the managers who released people gain or lose by it?'
  },
  ask: {
    head: [['Does recognizing four people dilute Lena’s reward?', 'I thought so. But she led it, and nobody disputes that. Recognizing the check does not shrink what she did. It shows what leading is for.'],
           ['What would you do differently?', 'Ask the receiving teams before I write a single rating. I only ever asked the person presenting.']],
    rew: [['Does this change pay?', 'Not in the trial. We start with the conversation and watch what it changes. Policy follows evidence, not the other way round.'],
          ['How do we stop people trading favours?', 'Only the team that received the help can confirm it, and they say what changed. We count the business result once.']],
    omar: [['Would you lend Tomás again?', 'If my review said that lending him counted, and I got cover, yes. As things stand, I would be a fool to.'],
           ['What did the loan cost your team?', 'One delayed release and a lot of evenings. Nobody outside my team knows that.']]
  }
};
