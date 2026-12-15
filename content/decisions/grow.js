/* Decision 4. People and events are fictional. fx = [result, capability, trust]. */
window.T2030 = window.T2030 || {}; T2030.decisions = T2030.decisions || {};
T2030.decisions.grow = {
  id: 'grow', name: 'The site rollout', you: 'You lead the manufacturing network.', room: 'plant',
  board: { kicker: 'One Day Batch Release', title: 'Next site · go-live in 14 weeks', lines: ['Ana · has led all six rollouts', 'Kenji · her deputy, never led one'] },
  brief: 'One Day Batch Release goes live at our next site in fourteen weeks. Ana has led every rollout so far. Leading this one would be the making of Kenji, her deputy. It could also cost us the schedule.',
  cast: [
    { id: 'site', look: 7, name: 'Stefan', role: 'Site head' },
    { id: 'ana', look: 4, name: 'Ana', role: 'Rollout lead' },
    { id: 'ken', look: 5, name: 'Kenji', role: 'Deputy rollout lead' }
  ],
  situations: [
    { id: 'base', label: 'As briefed', note: 'Fourteen weeks to go-live. No inspection due. Nobody but Ana has led a rollout.',
      lines: {
        site: 'This rollout cannot slip. Ana has done it six times. Why would I gamble with my site?',
        ana: 'I am the only person who has led one. That should worry us more than it does. I would rather coach Kenji through this than lead a seventh alone.',
        ken: 'I have run every workstream except the one that matters: deciding when we are ready to go live.' } },
    { id: 'inspect', label: 'What if an inspection were six weeks away?', note: 'A regulatory inspection is due at this site six weeks before go-live.',
      lines: {
        site: 'With inspectors on site, I want the person who has done this six times in charge.',
        ana: 'Agreed. This is not the moment for a first-time lead. But give Kenji two decisions that are his, with me beside him. Then the next site is his.',
        ken: 'I understand. Let me own data-integrity readiness and the training plan. I will learn more from those than from watching.' } },
    { id: 'leaving', label: 'What if Ana were leaving in four months?', note: 'Ana moves to a global role in four months. This is her last rollout.',
      lines: {
        site: 'Then this is my last chance to have her lead one. All the more reason.',
        ana: 'All the more reason I should not. If I lead, everything I know leaves with me in four months.',
        ken: 'After this one there is no Ana to ask. I would rather make my mistakes while she is still in the room.' } }
  ],
  options: [
    { id: 'a', label: 'Ana leads again', hint: 'Safe hands.' },
    { id: 'b', label: 'Kenji leads alone', hint: 'Ana moves to the next site.' },
    { id: 'c', label: 'Kenji leads, Ana coaches', hint: 'They hold the go-live decision together.' }
  ],
  outcomes: {
    base: {
      a: { verdict: 'mixed', title: 'On time, and still one deep', fx: [1, -1, 0], ref: 'R6',
        text: 'The site goes live on schedule. For the seventh time, one person knows how. When Ana is asked to lead the network programme next year, there is nobody to hand the sites to.' },
      b: { verdict: 'costly', title: 'Stretch without a net', fx: [-1, 0, -1], ref: 'R6',
        text: 'Kenji meets a validation gap two weeks before go-live that Ana would have seen coming. With nobody to test his thinking he pushes on, and go-live slips a month. He recovers. What he learned is to avoid the next stretch.' },
      c: { verdict: 'strong', title: 'Two leaders where there was one', fx: [1, 2, 1], ref: 'R6',
        text: 'Kenji leads. Ana joins three decisions and asks more than she tells. At the readiness review he pauses go-live for a week over a data-integrity check, and Ana agrees. The site releases its first batch in a day. Two people can now lead a rollout, and one of them can coach.' }
    },
    inspect: {
      a: { verdict: 'strong', title: 'Experience leads, on purpose', fx: [1, 1, 1], ref: 'R6',
        text: 'Ana leads through the inspection. Kenji owns two named decisions with her beside him, and both are observed. The site passes and goes live. The next rollout is his, and everyone knows why.' },
      b: { verdict: 'costly', title: 'The wrong moment to learn alone', fx: [-2, -1, -1], ref: 'R6',
        text: 'A first-time lead, no coach and an inspection. A finding on training records delays go-live by two months. Kenji carries a failure that was ours to prevent.' },
      c: { verdict: 'mixed', title: 'Too much at once', fx: [0, 1, 0], ref: 'R6',
        text: 'Ana spends her weeks with the inspectors, not coaching. Kenji leads with a coach in name only. The site gets through, but the stretch was sized for a calmer quarter.' }
    },
    leaving: {
      a: { verdict: 'mixed', title: 'Her last rollout, our last expert', fx: [1, -2, 0], ref: 'R15',
        text: 'Ana delivers on time and leaves on schedule. What she knows about running a rollout was never passed on. The next site starts from her slides.' },
      b: { verdict: 'costly', title: 'We found the gaps in production', fx: [-1, 0, -1], ref: 'R6',
        text: 'Kenji leads while Ana prepares her move. We learn in real time what was never written down, and by then she has gone.' },
      c: { verdict: 'strong', title: 'The knowledge stays', fx: [1, 2, 1], ref: 'R16',
        text: 'Kenji leads and Ana coaches for her last four months. Each key decision is debriefed and recorded. When she leaves, the next two site leads learn from Kenji and from the record.' }
    }
  },
  proposed: { base: ['c'], inspect: ['a'], leaving: ['c'] },
  insight: 'Stretch without support is a gamble. Support without stretch is a holding pattern. We need both, sized to the risk.',
  proposal: {
    move: 'Two results from every important piece of work.',
    line: 'The business result, and a named person who can do more than before. Both are agreed at the start and checked at the end.',
    steps: [
      ['Name both results at the start', 'The owner states the business result and the capability: who will be able to do what, by when and to what standard. The work is real. The date still matters.'],
      ['Stretch with a net', 'The learner owns a real decision. A qualified coach has protected time and asks more than tells. In regulated work, practice comes first in a safe setting. Qualification and release rules do not bend.'],
      ['Verify, then use it', 'An independent observer confirms what the person can now do alone. Within six months they do it again or teach it. The coach’s contribution counts in the coach’s own review.']
    ],
    owns: {
      hr: ['The two-result template and the coach pool', 'Protected coaching time, agreed with both managers', 'Expert and people-leader career paths'],
      shared: ['Choosing the work and sizing the stretch to the risk', 'Accepting both results at the end'],
      fn: ['Qualification, training records and release authority', 'Safety and quality procedures']
    },
    today: 'Nearly 2,000 leaders have completed Be a Great Coach, with learning circles and AI role plays. Manufacturing already reserves one day a month for digital training. Bloom carries the learning paths.',
    measures: ['M2', 'M7', 'M5'],
    check: 'Can a second person now do this alone, as confirmed by someone other than their coach? Have they used it again within six months?'
  },
  ask: {
    site: [['What would make you comfortable?', 'Ana in the room for the three decisions that can hurt us, and a clear rule for who makes the final call. Then yes, let him lead.'],
           ['What is the risk of doing nothing?', 'I have one person who can do this. If she is ill in week ten, I have nobody. I had not put it that way before.']],
    ana: [['Why not just lead it yourself?', 'Because I have done that six times and we are no safer. The seventh should leave something behind.'],
          ['What does good coaching look like here?', 'I ask what he sees and what he would do. I only step in if a patient, a batch or the licence is at risk.']],
    ken: [['What are you least ready for?', 'Saying no to go-live when everyone wants yes. I have watched Ana do it. I have never had to.'],
          ['What do you need from Ana?', 'Not answers. I need her to tell me afterwards what she would have looked at that I did not.']]
  }
};
