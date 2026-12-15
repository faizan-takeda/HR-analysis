/* Decision 2. People and events are fictional. fx = [result, capability, trust]. ref is optional. */
window.T2030 = window.T2030 || {}; T2030.decisions = T2030.decisions || {};
T2030.decisions.discover = {
  id: 'discover', name: 'The name that is not on the list', you: 'You chair the International talent review.', room: 'review',
  board: { kicker: 'The slate', title: 'Patient access lead, next-wave markets', lines: ['Three nominees, all from regional hubs', 'Not listed: Camila, Brazil'] },
  brief: 'ORZEYFUL is moving into its next wave of markets. We need someone to lead how those markets find and reach undiagnosed patients. The slate has three names from regional hubs. One name is missing. Camila, in our Brazil affiliate, built the approach three other markets copied.',
  cast: [
    { id: 'gm', look: 1, name: 'Paulo', role: 'Country General Manager' },
    { id: 'hr', look: 6, name: 'Ingrid', role: 'HR partner' },
    { id: 'peer', look: 2, name: 'Lucía', role: 'GM, neighbouring market' }
  ],
  situations: [
    { id: 'base', label: 'As briefed', note: 'Camila has been rated “solid” for three years. She has not applied for anything in two.',
      lines: {
        gm: 'Camila is essential here. If she goes, my own launch slips. And honestly, she is not ready for a global role.',
        hr: 'Her rating says solid. Her work says more: three markets copied it. She has applied for nothing in two years. People stop applying when they expect the answer to be no.',
        peer: 'We used Camila’s approach in my market. It worked. I would take her tomorrow.' } },
    { id: 'pattern', label: 'What if he had blocked three moves before?', note: 'Paulo has refused every move from his team for three years. Two of those people have since left Takeda.',
      lines: {
        gm: 'Every time, I had a good reason. This time I have a launch. There is always a launch.',
        hr: 'Three refusals in three years, and two of those people are gone. A delay for delivery reasons is fair. A fourth refusal is a pattern, and it is yours to decide.',
        peer: 'I lost one of those two to a competitor after Paulo said no. I would have taken her. Nobody asked me.' } },
    { id: 'incentive', label: 'What if her GM is measured only on his market?', note: 'Paulo’s review counts one thing: Brazil’s results.',
      lines: {
        gm: 'I am measured on Brazil and nothing else. Tell me why I should hand over my best person.',
        hr: 'He has a point. We ask him to share talent and reward him for keeping it. Opening the role will not be enough if nothing changes for him.',
        peer: 'Every one of us does the same sums. I have kept people too long myself.' } }
  ],
  options: [
    { id: 'a', label: 'Appoint from the slate', hint: 'The names we know.' },
    { id: 'b', label: 'Open the work to everyone', hint: 'A real task. A release plan for her GM.' },
    { id: 'c', label: 'Overrule and move Camila', hint: 'The right person, now.' }
  ],
  outcomes: {
    base: {
      a: { verdict: 'costly', title: 'A safe choice and a quiet signal', fx: [0, -1, -1], ref: 'R3',
        text: 'The role goes to a capable hub candidate. Camila hears about it afterwards. Eight months later she joins a competitor, so her GM loses her anyway. The review never learns what it missed, because nothing in the process could show it.' },
      b: { verdict: 'strong', title: 'The work spoke for itself', fx: [1, 2, 2], ref: 'T6',
        text: 'Six colleagues from five countries took the same two-week task. The launch team adopted Camila’s. Her GM got a backfill plan, a 90-day handover and credit in his own review for developing her. Two more markets then put forward people the review had never seen.' },
      c: { verdict: 'mixed', title: 'Right person, wrong way', fx: [0, 1, -2], ref: 'R3',
        text: 'Camila gets the role. Her affiliate’s launch stumbles without cover. Her GM, who had a fair reason and no warning, tells his peers what happens when you develop someone visible. Next year the nominations are more cautious.' }
    },
    pattern: {
      a: { verdict: 'costly', title: 'The fourth refusal stands', fx: [0, -1, -2], ref: 'R3',
        text: 'We appoint from the slate, and the block works again. Camila draws the conclusion two colleagues drew before her. Every manager watching learns that saying no has no limit.' },
      b: { verdict: 'mixed', title: 'Agreed in the room, delayed in practice', fx: [0, 0, -1], ref: 'R3',
        text: 'Paulo accepts the release plan in the meeting. Then the handover date moves twice. Camila’s work wins the open task, but six months later she is still in Brazil. A fair process cannot fix a manager who has learned that delay works.' },
      c: { verdict: 'strong', title: 'A block has a limit', fx: [1, 1, 1], ref: 'R3',
        text: 'This time the pattern is the evidence. You move Camila, with a backfill and a handover date, and tell Paulo why. His launch gets cover. His peers see that a delay for delivery is respected, and a fourth refusal is escalated and decided.' }
    },
    incentive: {
      a: { verdict: 'costly', title: 'The system worked as designed', fx: [0, -1, -1], ref: 'R3',
        text: 'Nobody did anything wrong. A manager measured on local results kept his best person, and a review that sees only nominees chose from the nominees. The loss stays invisible until Camila resigns.' },
      b: { verdict: 'mixed', title: 'An open door nobody walks through', fx: [0, 0, -1], ref: 'R3',
        text: 'The role is posted. Camila never applies. Her GM did not forbid it. He only mentioned how much the launch needs her. An open door changes little while the reward is for keeping it shut. Count talent released in his review and guarantee the backfill, and this becomes the strong answer.' },
      c: { verdict: 'costly', title: 'We punished the wrong person', fx: [0, 0, -2], ref: 'R3',
        text: 'We get Camila and teach every GM that developing someone visible costs them. The incentive that caused the problem is untouched, so we will be overruling again next year.' }
    }
  },
  proposed: { base: ['b'], pattern: ['c'], incentive: ['b'] },
  insight: 'Potential shows in the work. Make the work visible, make release worthwhile for the manager, and decide when a delay has become a block.',
  proposal: {
    move: 'Open the work. Protect the home team. Reward the release.',
    line: 'Critical assignments are open to everyone. A manager who releases talent gets cover, a date and credit.',
    steps: [
      ['Post real work, not only roles', 'Critical assignments go on Career Navigator with the task, the hours, the deadline and a named coach. They are open to every unit and country. Sites brief shift-based colleagues in person. People can ask about a move in confidence.'],
      ['Let people show what they can do', 'Candidates complete a short piece of the real work. Practitioners review it without seeing grade, sponsor or location. This gives evidence for one specific next responsibility. It is not a ranking, and no system makes the judgment.'],
      ['Make release a leadership result', 'A manager can delay a move for delivery reasons, for a fixed period and with a backfill plan. After that the unit head decides. Talent developed and released counts in the manager’s own review, beside their business results.']
    ],
    notes: [
      ['When the timing is wrong', 'Not now does not have to mean never. A person can give the new work one day a week until their own launch or close is done, then move, with a successor shadowing from the first week.']
    ],
    owns: {
      hr: ['Career Navigator standards for posting work', 'The release rule, the confidential enquiry route and escalation', 'Tracking who applies, who gets through and who never applies'],
      shared: ['Backfill, handover and timing for each move', 'Counting talent released in leaders’ reviews'],
      fn: ['Qualification and authorisation requirements', 'Local terms, mobility rules and consultation']
    },
    today: 'Career Navigator is already our AI-enabled talent marketplace for projects, mentoring and learning, open to every employee. Our 2026 commitment is to redeploy colleagues into new roles wherever possible.',
    measures: ['M3', 'M4'],
    check: 'Who applied, who got through, and who never applied at all? Did the releasing team get its cover on the agreed date?'
  },
  ask: {
    gm: [['What would make you release her?', 'A named successor, three months to hand over, and my own review saying that developing her counted. Give me those and I will nominate her myself.'],
         ['Is she really not ready?', 'She has never run a regional team. That is true. It is also true that I have never let her try.']],
    hr: [['How do we find people like Camila without ranking everyone?', 'We do not rank anyone. We post the work and let people show a piece of it. The evidence is about one assignment, reviewed by people who do that work.'],
         ['What stops managers blocking moves quietly?', 'A confidential route to ask about a move, a time limit on any delay, and a review that asks each leader who they developed and released.']],
    peer: [['Would you release your own best person?', 'Last year, no. I was measured on my market alone. If releasing someone counted for me, and I got cover, yes.'],
           ['What did her approach change in your market?', 'We stopped waiting for patients to reach a specialist and started with the clinics where they first show up. It was her idea. Few people outside Brazil know that.']]
  }
};
