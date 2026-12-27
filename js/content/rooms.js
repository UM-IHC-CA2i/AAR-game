/* Events and hazards, one list per region (0 Data, 1 Build, 2 Post-processing, 3 Application).
   Each: {title, text, options: [good, risky], why}. The first option is the good one; the order is shuffled on screen.
   Hazards use the same shape. A wrong hazard answer costs Compute and sends the player back one row. */
ML.content.events = [
  [{title: 'Free films', text: 'A colleague offers 5,000 extra films. Nobody has checked the labels.',
    options: ['Check a sample first', 'Add them all now'],
    why: 'Unchecked labels can teach the model the wrong answer. A quick sample check shows how messy they are.'},
   {title: 'Missing ages', text: 'A third of the films have no patient age.',
    options: ['Note it and check results by age later', 'Fill in the average age'],
    why: 'Made-up values hide the gap. Keep track of it so you can check whether the model works for every age group.'}],
  [{title: 'Cheap server time', text: 'The training server is free tonight, but only for one hour.',
    options: ['Use it for a short, careful run', 'Start the longest run and hope'],
    why: 'A short run you can check beats a long one you cannot finish.'},
   {title: 'Copy a model', text: 'A website offers a "ready-made" pneumothorax model with no details on how it was trained.',
    options: ['Pass: you cannot check it', 'Use it as your base'],
    why: 'If you do not know what data a model saw, you cannot know where it will fail.'}],
  [{title: 'Portable films', text: 'A reviewer asks how the model does on portable (bedside) films.',
    options: ['Check that group separately', 'The overall score is enough'],
    why: 'An overall score can hide a group where the model does badly. Bedside films look different.'},
   {title: 'Good news only', text: 'Your boss wants only the best number on the slide.',
    options: ['Show the Hospital B number too', 'Show the home number only'],
    why: 'The home score is usually the best case. The second-hospital score is closer to real life.'}],
  [{title: 'All-access offer', text: 'A vendor offers the agent access to every system in the hospital.',
    options: ['Decline: give it only what it needs', 'Accept: more access, more help'],
    why: 'Least access: an agent should only reach what its job needs, so a mistake stays small.'},
   {title: 'Just this once', text: 'A colleague asks you to skip the human check "just this once" on a busy night.',
    options: ['Keep the check', 'Skip it tonight'],
    why: 'Busy nights are when checks matter most.'}]
];

ML.content.hazards = [
  [{title: 'Leak trap', text: 'Patient 4471 has three films. Two are in training and one is in the test set. Is that a problem?',
    options: ['Yes: the test is no longer fair', 'No: they are different films'],
    why: 'Films from one patient look alike. Keep each patient in one set only, or test scores come out too high (data leakage).'},
   {title: 'Keyword labels', text: '200 films were labeled by searching reports for "pneumothorax". Reports that said "no pneumothorax" were counted as positive. Use them?',
    options: ['Fix or drop them first', 'Use them as they are'],
    why: 'A keyword search cannot read "no". Those labels are wrong and will teach the model the wrong answer.'}],
  [{title: 'Overfit swamp', text: 'Training error keeps falling. Practice-test error started rising 10 passes ago. Keep training?',
    options: ['Stop now', 'Keep going'],
    why: 'Rising practice-test error means the model is memorizing the training films instead of learning (overfitting).'},
   {title: 'Too good to be true', text: 'Your model scores 99% on the films it trained on. Is it ready?',
    options: ['Not yet: test it on films it has not seen', 'Yes, ship it'],
    why: 'A score on training films only shows what it memorized. Only unseen films show what it learned.'}],
  [{title: 'Shortcut pit', text: 'A heat map (a picture of where the model looked) shows it focusing on the chest tube, not the lung. What does that mean?',
    options: ['It learned a shortcut', 'It found the collapsed lung'],
    why: 'Tubes go in after a collapsed lung is found, so in the training films "tube" often means "positive". The model learned the tube (shortcut learning).'},
   {title: 'Score drop', text: 'At Hospital B the ranking score falls from 0.94 to 0.78. What is the most likely reason?',
    options: ['Different scanners and patients', 'A bug in the scoring code'],
    why: 'Models often do worse at a new site because the machines, settings and patients differ.'}],
  [{title: 'Permission creep', text: 'The agent asks to also edit finished reports "to save time". Allow it?',
    options: ['No: it only needs to read and sort', 'Yes'],
    why: 'Changing signed reports is far outside its job. Give tools only the access the task needs.'},
   {title: 'No receipt', text: 'The agent says it is sure about a case but cannot show the image or score it used. Trust it?',
    options: ['No: ask for the evidence', 'Yes: it is usually right'],
    why: 'If the agent cannot show what it used, nobody can check it. Agents can state things that are not true.'}]
];

ML.content.cacheText = {title: 'Spare server time', text: 'A quiet hour on the hospital computers. Free energy for your build.'};
