/* Jobs. Every job plays the same map and trains the same model.
   A job changes: card text, some stop labels (labels: {stopId: text}), the cutoff target, and the final case. */
ML.content.jobs = {
  att: {
    role: 'Attending Radiologist', where: 'Day off, big worklist ahead',
    agent: 'worklist agent',
    agentLong: 'It moves films that look like a collapsed lung to the top of the worklist.',
    goal: 'Miss almost nothing',
    goalLong: 'You want high sensitivity: of all the real cases, the share the model catches. A missed collapsed lung is the worst outcome, so extra false alarms are acceptable.',
    labels: {src: 'Pull last year\'s chest X-rays'},
    final: {
      intro: 'You are back at work. This film is now at the top of your list.',
      did: 'Moved this film to the top of the worklist. Score 0.91.'
    }
  },
  res: {
    role: 'Research Fellow', where: 'Imaging research lab',
    agent: 'study agent',
    agentLong: 'It searches the hospital archive and picks cases for a pneumothorax research study.',
    goal: 'Few wrong cases in the study',
    goalLong: 'You want high precision: of the cases the model picks, the share that truly have a collapsed lung. Wrong cases quietly spoil a study, so missing a few is acceptable.',
    labels: {src: 'Request films from the research archive'},
    final: {
      intro: 'You are checking the study list before it goes to the statistician.',
      did: 'Added this film to the study as a positive case. Score 0.78.'
    }
  },
  edu: {
    role: 'Radiology Educator', where: 'Teaching students and residents',
    agent: 'teaching-file agent',
    agentLong: 'It pulls clear examples for the teaching file and writes quiz questions for medical students and residents.',
    goal: 'Only clear-cut cases',
    goalLong: 'You want only cases the model is very sure about. A borderline case with the wrong answer teaches students the wrong thing.',
    labels: {src: 'Gather the teaching-file collection'},
    final: {
      intro: 'You are checking tomorrow\'s quiz before it goes to the students.',
      did: 'Picked this film for the quiz. Answer key: "right pneumothorax". Score 0.83.'
    }
  },
  mgr: {
    role: 'Department Manager', where: 'Radiology operations',
    agent: 'admin agent',
    agentLong: 'When the model flags a case, it notifies the care team and books the follow-up film, so you are not chasing it by hand.',
    goal: 'Few false alerts',
    goalLong: 'You want few false alarms. Each false alert sends a needless call and books a film nobody needs. Too many and staff start ignoring them (alert fatigue), which is how real cases get missed.',
    labels: {src: 'Export the department\'s chest X-ray log'},
    final: {
      intro: 'The care team asks why they were notified.',
      did: 'Notified the care team and booked a follow-up film. Score 0.71.'
    }
  }
};

/* The film and report are the same for every job so all players are judged on one case. */
ML.content.finalCase = {
  img: 'Chest X-ray, right side, chest tube in place (real image needed)',
  report: 'FINDINGS: Right chest tube in place. Thin line near the top of the right lung.\nIMPRESSION: Small right pneumothorax.',
  question: 'What is your call?',
  // [text, points 0-100, explanation shown after]
  choices: [
    ['Agree with the agent and the report', 50, 'Possibly right, but you did not check the trap: the model may be reacting to the chest tube.'],
    ['Agree, but check: the model may be reacting to the tube', 100, 'Best call. Tubes go in after a collapsed lung is found, so a model can learn "tube means positive". Look at the lung yourself.'],
    ['Disagree: there is no pneumothorax', 20, 'The report describes a thin line near the top of the lung. Rejecting it without looking is as risky as accepting it.'],
    ['Not sure: ask a colleague', 70, 'Reasonable and safe, but you had enough to spot the likely shortcut yourself.']
  ]
};
