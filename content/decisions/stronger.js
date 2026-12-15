/* Decision 7. People and events are fictional. fx = [result, capability, trust]. ref is optional. */
window.T2030 = window.T2030 || {}; T2030.decisions = T2030.decisions || {};
T2030.decisions.stronger = {
  id: 'stronger', name: 'The green programme', you: 'You sponsor this programme.', room: 'program',
  board: { kicker: 'Status: green', title: 'Plasma supply planning platform', lines: ['Nine months in · go-live in six weeks', 'Third business owner this year'] },
  brief: 'A planning platform for our plasma supply network is nine months in. Every status report has been green. Go-live is six weeks away. The business owner has changed twice, and only the partner’s team can run the system.',
  cast: [
    { id: 'pm', look: 1, name: 'Dev', role: 'Partner programme manager' },
    { id: 'user', look: 2, name: 'Marta', role: 'Supply planner' },
    { id: 'eng', look: 7, name: 'Jiho', role: 'Engineer, Innovation Capability Center' }
  ],
  situations: [
    { id: 'base', label: 'As briefed', note: 'Reported 85% complete. Nobody at Takeda has run it on real data.',
      lines: {
        pm: 'We are 85% complete and on schedule. The remaining items are minor.',
        user: 'I have never seen it handle a real month-end. When I filter by site, the totals change.',
        eng: 'Give me two days with the planners and real data. I will tell you what works, what does not and what it will take.' } },
    { id: 'failed', label: 'What if it had already failed two demonstrations?', note: 'The partner has failed two agreed demonstrations in three months. The same fixes were promised each time.',
      lines: {
        pm: 'The last two demonstrations had environment issues. A third will show the real progress.',
        user: 'I sat through both. The same month-end failed in the same place. I do not need to see it a third time.',
        eng: 'We have the evidence. Name an owner here first. Then my team can take the two tasks that matter, with a smaller scope.' } },
    { id: 'memory', label: 'What if another unit had already solved this?', note: 'Vaccines built a similar planning tool two years ago. Nobody here knew.',
      lines: {
        pm: 'I was not told about any earlier system. It is not in our scope.',
        user: 'Vaccines did this? I have spent nine months explaining our planning rules to people who had never seen a plant.',
        eng: 'I found it in ten minutes once I knew to look. Their lead can join the test. Half of what we need may already exist.' } }
  ],
  options: [
    { id: 'a', label: 'Accept the report', hint: 'Hold the date.' },
    { id: 'b', label: 'Ask for proof this week', hint: 'A real task, a failure case, run by our people.' },
    { id: 'c', label: 'Replace the partner', hint: 'Start again with someone better.' }
  ],
  outcomes: {
    base: {
      a: { verdict: 'costly', title: 'Green until it was not', fx: [-2, -1, -1], ref: 'R14',
        text: 'Go-live arrives. The first month-end fails, planners return to spreadsheets and the partner quotes for a second phase. We paid for a system and bought a dependency.' },
      b: { verdict: 'strong', title: 'Two days that changed the plan', fx: [1, 2, 1], ref: 'C8',
        text: 'Two of five core tasks worked. The owner narrowed go-live to those two, moved the date five weeks and tied each remaining payment to a planner repeating the task unaided. Jiho now maintains it. The lesson went into the register, and the next programme began with the test.' },
      c: { verdict: 'costly', title: 'New partner, same gap', fx: [-1, 0, -1], ref: 'R14',
        text: 'Nothing yet shows the partner is the problem. A new contract and a new team inherit the same missing owner. Six months later the status is green again.' }
    },
    failed: {
      a: { verdict: 'costly', title: 'We chose not to know', fx: [-2, -1, -2], ref: 'R14',
        text: 'Two failed demonstrations were on record and we accepted a green report. Go-live fails in the same place. The planners, who told us twice, stop telling us.' },
      b: { verdict: 'mixed', title: 'A third look at the same answer', fx: [-1, 0, 0], ref: 'C8',
        text: 'The third demonstration fails where the first two did. We have spent two more of our six weeks to learn nothing new. Asking for proof is right. Ignoring the proof we already had is not.' },
      c: { verdict: 'strong', title: 'The evidence was in', fx: [1, 1, 1], ref: 'C8',
        text: 'With two failed demonstrations on record, we end the contract on its own terms. We name an internal owner first, then bring a narrower scope to the Innovation Capability Center. Go-live moves, and this time someone inside can say by how much. Milestones based on proof gave us the grounds to act.' }
    },
    memory: {
      a: { verdict: 'costly', title: 'We paid for it twice', fx: [-2, -1, -1], ref: 'R15',
        text: 'We go live with a weaker copy of something Takeda already owns. The Vaccines team hears about it afterwards.' },
      b: { verdict: 'strong', title: 'Found before we funded more', fx: [2, 2, 1], ref: 'R15',
        text: 'Before the test, Jiho searched the register and found the Vaccines tool. Its lead joined the review, and half the build was reused. Both teams were credited and the result was counted once. Looking first is now a condition of funding.' },
      c: { verdict: 'costly', title: 'A third version', fx: [-1, -1, -1], ref: 'R15',
        text: 'We replace the partner and commission the same thing again. Takeda now owns three planning tools, and no one team can run all of them.' }
    }
  },
  proposed: { base: ['b'], failed: ['c'], memory: ['b'] },
  insight: 'Progress is something we can watch working. Ownership is someone inside who can run it, explain it and decide.',
  proposal: {
    move: 'Own the outcome. Show the work. Keep the lesson.',
    line: 'One accountable owner inside Takeda. Working proof at every milestone. A short record the next team can find.',
    steps: [
      ['Name one owner inside Takeda', 'Every significant initiative has one accountable business owner who can accept, narrow or stop the work. They are paired with a practitioner who can challenge the estimate, often from an Innovation Capability Center.'],
      ['Ask for working proof', 'At each milestone the team shows a real task, a failure case and an independent repeat by our own people. Partners are paid for working results and a handover. Reports do not count as progress. Failed proof is evidence too, and the owner acts on it.'],
      ['Keep a memory that travels', 'Each unit keeps a short register: the problem, the owner, the decision and the lesson. Descriptions are searchable across Takeda under shared standards. Restricted content stays at its source. We look before funding new work, and add what we learned when it ends.']
    ],
    notes: [
      ['When the date cannot move', 'If go-live is fixed, the scope moves. Test early, go live only with what passed, and keep the rest on the old process with an owner and a date.'],
      ['How the memory grows', 'Start local. Each business unit uses a workspace it already has. Connect the descriptions with a common format and permissions. A steward checks entries at milestones. Invest in wider search only after teams show they reuse what they find.']
    ],
    owns: {
      hr: ['Ownership as a skill: who we assign and how we develop them', 'Recognition for work that is reused and lessons that are shared', 'Handover of knowledge when people move or leave'],
      shared: ['Naming the owner and the practitioner', 'The proof standard at each milestone', 'What to combine, adapt, stop or keep local'],
      fn: ['Contracts and supplier decisions (Procurement)', 'Formal validation and release']
    },
    today: 'Each Takeda leader already carries three roles: functional, people and digital. Our digital portfolio committee stops work whose value case fails. Clinical Data Engineering used myAibou to remove its dependency on an external data vendor.',
    measures: ['M9', 'M8', 'M13'],
    check: 'Can one of our own people run it, explain it and recover it? Can a colleague in another unit find the owner and the last decision in five minutes?'
  },
  ask: {
    pm: [['What does 85% complete mean?', 'It means 85% of the planned tasks are marked done. It does not tell you whether a planner can close a month-end. That is a fair distinction.'],
         ['Would you accept payment on working proof?', 'If the tests are agreed up front and your people are available to run them, yes. It protects us as well.']],
    user: [['What would you test first?', 'A real month-end for one plant, with last quarter’s data. Then a missing file, to see whether the system tells me.'],
           ['Why did nobody raise this earlier?', 'I did, twice, to two different owners. Each one left before anything happened.']],
    eng: [['Why can you do in two days what took nine months?', 'I am not building it. I am watching it work on real data with the people who will use it. Nobody had done that.'],
          ['Can we maintain it ourselves?', 'Two of the five tasks, today. The rest after a proper handover. Make the handover a payment milestone.']]
  }
};
