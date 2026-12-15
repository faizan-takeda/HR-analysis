/* Decision 1. People and events are fictional. fx = [result, capability, trust], each from -2 to 2.
   ref is optional: add one only when the evidence entry bears directly on the outcome. */
window.T2030 = window.T2030 || {}; T2030.decisions = T2030.decisions || {};
T2030.decisions.choose = {
  id: 'choose', name: 'The launch lead', you: 'You approve this appointment.', room: 'interview',
  board: { kicker: 'Two finalists', title: 'Launch lead, dermatology', lines: ['Daniel · 12 years in dermatology', 'Mei · three launches in lean teams'] },
  brief: 'Zasocitinib would take us into dermatology, where we have never launched. One of our largest markets needs a launch lead nine months ahead. There are two external finalists. The panel loved one of them.',
  cast: [
    { id: 'gm', look: 7, name: 'Rafael', role: 'General Manager' },
    { id: 'hr', look: 2, name: 'Amara', role: 'Talent partner' },
    { id: 'vet', look: 6, name: 'Hana', role: 'Launch lead, ORZEYFUL' }
  ],
  situations: [
    { id: 'base', label: 'As briefed', note: 'Nine months to launch. The panel is unanimous for Daniel. Nobody has seen either finalist do the work.',
      lines: {
        gm: 'Daniel was outstanding. Everyone in the room felt it. I do not want to lose him to a competitor while we run more process.',
        hr: 'Each interviewer asked something different. We have five impressions and no evidence. Give me one week: the same launch case for both, scored separately by two assessors.',
        vet: 'The job is deciding with half the data while a regulator’s clock runs. Nobody has seen either of them do that.' } },
    { id: 'proven', label: 'What if Daniel had done this exact job?', note: 'Daniel led the same launch in a similar market two years ago. Two colleagues we trust worked for him. He has another offer that closes in five days.',
      lines: {
        gm: 'He has done this exact job, and two of our own people saw him do it. And he has five days.',
        hr: 'That changes my answer. A record on the same work, described by people who watched, is the evidence I was asking for. Write down what we expect by day 90.',
        vet: 'I called both of them. They told me what he did when the label changed late. That is better than any case we could set.' } },
    { id: 'inside', label: 'What if someone inside were nearly ready?', note: 'Aiko, deputy launch lead in this market, has launched twice with us. Never in dermatology.',
      lines: {
        gm: 'Aiko is good, but she has never worked in dermatology. Daniel has done nothing else for twelve years.',
        hr: 'Then put Aiko through the same case. If the job needs judgment, let us see who has it. Dermatology knowledge we can add around her.',
        vet: 'Aiko ran my hardest market. What she lacks, a specialist medical lead can supply. What Daniel lacks, we do not yet know.' } }
  ],
  options: [
    { id: 'a', label: 'Offer Daniel today', hint: 'Trust the panel. Move fast.' },
    { id: 'b', label: 'Test the finalists on the work', hint: 'One week. Same case. Two assessors.' },
    { id: 'c', label: 'Hire both', hint: 'Daniel leads, Mei as deputy.' }
  ],
  outcomes: {
    base: {
      a: { verdict: 'mixed', title: 'A coin toss with a signature', fx: [0, -1, 0], ref: 'R1',
        text: 'Daniel may turn out to be excellent. But the panel scored presence, not judgment, and nobody saw him decide under pressure. A year later his results are mixed. We still cannot say what we chose him for, or what the next panel should do differently.' },
      b: { verdict: 'strong', title: 'One week changed the answer', fx: [1, 1, 1], ref: 'R13',
        text: 'In the case, the label changed six weeks before launch. Daniel defended the original plan. Mei cut two activities, protected the medical review and asked who was missing from the room. Two assessors scored separately and agreed. Mei starts in seven weeks, and her scorecard becomes our 90-day check.' },
      c: { verdict: 'costly', title: 'Two salaries for one job', fx: [-1, 0, -1],
        text: 'Daniel and Mei spend the first quarter working out who decides. The market team has gained a layer and lost some speed. The choice we avoided returns at their first real disagreement, and now it is personal.' }
    },
    proven: {
      a: { verdict: 'strong', title: 'The evidence was already there', fx: [1, 1, 1], ref: 'R13',
        text: 'A record on the same job, confirmed by people who watched him do it, is evidence of the work. We offer today and write down what we expect by day 90. Deciding on evidence does not always mean running a test.' },
      b: { verdict: 'mixed', title: 'Process became the point', fx: [-1, 0, 0],
        text: 'The case confirms what two colleagues had already told us, and it costs a week. Daniel takes the other offer on day five. We learned nothing new and lost the candidate we had evidence for.' },
      c: { verdict: 'costly', title: 'A hedge we pay for twice', fx: [-1, 0, -1],
        text: 'The double hire doubles the cost and splits the authority. It also tells Daniel that we did not believe his record.' }
    },
    inside: {
      a: { verdict: 'costly', title: 'We paid more and lost one', fx: [0, -1, -2], ref: 'R2',
        text: 'Daniel joins at a premium. Aiko, passed over without a fair look, starts taking calls from recruiters. In one study of similar jobs, outside hires were paid about 18% more than colleagues promoted from within, and were rated lower for their first two years.' },
      b: { verdict: 'strong', title: 'Judgment from inside, expertise from outside', fx: [1, 2, 2], ref: 'R2',
        text: 'Three people take the same case. Aiko makes the strongest calls. She leads the launch, and we hire a dermatology medical lead to work beside her. The knowledge we lacked now sits inside the team, and the next deputy has seen how the decision was made.' },
      c: { verdict: 'costly', title: 'Three people, one seat', fx: [-1, -1, -2],
        text: 'Daniel leads, Mei deputises and Aiko reports to both. We have added two salaries to avoid one decision, and told our own bench that the way up is to leave and come back.' }
    }
  },
  proposed: { base: ['b'], proven: ['a'], inside: ['b'] },
  insight: 'Choose on evidence of the work, not confidence in the room. Sometimes that evidence is a case. Sometimes it is a record others watched.',
  proposal: {
    move: 'Same work. Same questions. A second pair of eyes.',
    line: 'For every critical role, each finalist does the same piece of the real job, and one assessor comes from outside the hiring team.',
    steps: [
      ['Describe the job as decisions', 'Before a search opens, the hiring lead, a practitioner and the HR partner write down the three decisions this role must get right. They separate what a person must bring on day one from what we can teach. They ask first whether someone inside is ready or nearly ready.'],
      ['Give every finalist the same case', 'One realistic situation, one change of facts and the same follow-up questions, in a format every candidate can access. Two assessors score separately. One comes from outside the hiring team and can say no. A verified record on the same work counts as evidence too. Candidates never do unpaid live work.'],
      ['Check our own judgment', 'At 90 days and at 12 months we compare what the assessors saw with what happened. Hiring managers see their own record. HR retires cases that predicted nothing and looks for groups the process may have disadvantaged.']
    ],
    notes: [
      ['Rigor does not have to be slow', 'A case takes half a day per finalist and can be scored the same evening. In two US government pilots for technical roles, managers given shortlists assessed by practitioners made their first choice in 11 to 16 days, against a 37-day average.']
    ],
    owns: {
      hr: ['The method, the cases and the assessor pool', 'The 90-day and 12-month review of every critical hire', 'Fairness, accessibility and candidate experience'],
      shared: ['Defining the decisions each critical role must get right', 'Releasing practitioners to assess for other teams'],
      fn: ['The hiring decision and the technical bar', 'Local employment law and consultation']
    },
    today: 'Leader development in FY2025 already covered hiring best practices. Be a Great Coach uses AI role plays to practise hard conversations. The same pattern can train assessors.',
    measures: ['M1', 'M2'],
    check: 'At 12 months, did the people we chose do what the evidence suggested they would? Where assessors disagreed, who was right?'
  },
  ask: {
    gm: [['What if Daniel walks away?', 'Then we lose a candidate we never tested. I would rather that than discover in month eight that we hired a presenter. Ask me again after the case.'],
         ['What would convince you?', 'Watching him handle a change he did not expect. If he is as good as he sounded, a week costs us nothing.']],
    hr: [['Is one case enough to judge a senior leader?', 'No single method is. It is one strong signal beside references and track record. The point is that the finalists face the same test, and two people score it without conferring.'],
         ['Who is the outside assessor?', 'A trained colleague from another unit who has done a similar job. They have no stake in filling the seat, and they can say no.']],
    vet: [['What did your launch teach you about hiring?', 'The people who did best were not the most polished. They were the ones who asked who was missing from the room before they decided.'],
          ['What should the case contain?', 'A plan, a deadline and one fact that changes late. Then watch what they protect and what they let go.']]
  }
};
