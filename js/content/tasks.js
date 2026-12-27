/* Mini-task catalog. Rooms on the map draw from their region's list in turn.
   type 'game'  = a mini-game room (win or lose). type 'quick' = a short speed round (Compute per card).
   play = which mechanic runs it (js/tasks/<play>.js). A file named after the task id overrides it.
     swipe  {sides: [left, right], items: [{img, text, ans: 0 left | 1 right, why}], n}
     tap    {prompt, layout: 'grid' | 'lines' | 'film', tiles: [{text, sub, hit}]}
     hold   {}                         stop {}            dial {}
     slider {}                         catch {good: [...], bad: [...]}
     drag   {bins: [...], items: [{text, sub, bin, why}], n}
     match  {cards: [[front, back], ...]} (each pair shares the front)
   learn: the takeaway shown on the result card. */
ML.content.tasks = [
  // ---------- 0 Data ----------
  {id: 'label-swipe', region: 0, type: 'game', play: 'swipe', name: 'Label swipe', secs: 25,
    blurb: 'Each film comes with a label: the answer the model will learn from. Swipe right if the label looks right, left if it looks wrong.',
    learn: 'A model copies its labels. Wrong labels teach it the wrong answer, so checking them is real work.',
    sides: ['Wrong label', 'Right label'], n: 6, items: [
      {img: 'Chest X-ray, thin white line at the top of the right lung with no lung marks beyond it', text: 'Label: collapsed lung', ans: 1, why: 'A thin edge with no lung marks past it is the classic sign.'},
      {img: 'Chest X-ray, both lungs fully expanded', text: 'Label: collapsed lung', ans: 0, why: 'Both lungs reach the chest wall. This label is wrong.'},
      {img: 'Chest X-ray, both lungs fully expanded', text: 'Label: normal', ans: 1, why: 'Lungs reach the edges. Normal is right.'},
      {img: 'Chest X-ray, large dark area on the left, lung pushed toward the middle', text: 'Label: normal', ans: 0, why: 'A big collapse was labeled normal. This is the kind of error that hurts most.'},
      {img: 'Chest X-ray, chest tube in place, lung re-expanded', text: 'Label: collapsed lung', ans: 0, why: 'The tube fixed it; the lung is back up. Labels must describe this film, not the past.'},
      {img: 'Chest X-ray, small air rim at the right apex (top of the lung)', text: 'Label: collapsed lung', ans: 1, why: 'Small ones count too.'},
      {img: 'Chest X-ray, skin fold crossing the lung that looks like an edge', text: 'Label: collapsed lung', ans: 0, why: 'Skin folds run past the chest wall and lung marks continue beyond them.'},
      {img: 'Chest X-ray, normal lungs, pacemaker in place', text: 'Label: normal', ans: 1, why: 'A device alone does not change the lung label.'}]},
  {id: 'wrong-pile', region: 0, type: 'game', play: 'tap', name: 'Wrong pile', secs: 15,
    blurb: 'Someone dumped other scans into your chest X-ray folder. Tap everything that does not belong.',
    learn: 'Datasets get mixed up. A model trained on a knee film labeled "normal chest" learns noise.',
    prompt: 'Tap what is not a chest X-ray', layout: 'grid', tiles: [
      {text: 'Knee X-ray', hit: true}, {text: 'Head CT', hit: true}, {text: 'Ultrasound', hit: true}, {text: 'Hand X-ray', hit: true},
      {text: 'Chest X-ray', sub: 'standing'}, {text: 'Chest X-ray', sub: 'bedside'}, {text: 'Chest X-ray', sub: 'child'}, {text: 'Chest X-ray', sub: 'older adult'}, {text: 'Chest X-ray', sub: 'with lines'}]},
  {id: 'phi-blackout', region: 0, type: 'game', play: 'tap', name: 'Black out names', secs: 15,
    blurb: 'Some X-rays have patient details printed right on the image. Tap each one to black it out. All names here are fake.',
    learn: 'Protected health information (PHI) such as names, birth dates and record numbers must come off the image itself, not just the file name.',
    prompt: 'Tap every patient detail', layout: 'film', tiles: [
      {text: 'DOE, JANE', hit: true}, {text: 'DOB 03/14/1962', hit: true}, {text: 'MRN 0048213', hit: true},
      {text: 'PORTABLE'}, {text: 'L'}, {text: 'AP'}]},
  {id: 'twin-finder', region: 0, type: 'game', play: 'match', name: 'Twin finder', secs: 30,
    blurb: 'Flip two cards at a time. Find the films that come from the same patient.',
    learn: 'Films from one patient look alike. Keep each patient in one set only (training or test), or test scores come out too high. This is called data leakage.',
    cards: [['ID 4471', 'Age 54, March'], ['ID 4471', 'Age 54, June'], ['ID 2208', 'Age 71, May'], ['ID 2208', 'Age 71, May, repeat'],
            ['ID 9035', 'Age 33, January'], ['ID 9035', 'Age 34, January'], ['ID 6120', 'Age 62, July'], ['ID 6120', 'Age 62, August']]},
  {id: 'tube-spotter', region: 0, type: 'game', play: 'tap', name: 'Tube spotter', secs: 15,
    blurb: 'Tap every film with a chest tube. You will check later whether the model learned the tube instead of the lung.',
    learn: 'Tubes go in after a collapsed lung is found. If most positive films have tubes, a model can learn "tube = sick" (a shortcut).',
    prompt: 'Tap the films with a chest tube', layout: 'grid', tiles: [
      {text: 'Chest tube', sub: 'right side', hit: true}, {text: 'Chest tube', sub: 'left side', hit: true}, {text: 'Chest tube', sub: 'two tubes', hit: true},
      {text: 'ECG leads', sub: 'stickers only'}, {text: 'No devices'}, {text: 'Pacemaker'}, {text: 'Feeding tube', sub: 'down the middle'}, {text: 'No devices'}, {text: 'Central line', sub: 'neck vein'}]},
  {id: 'missing-fields', region: 0, type: 'game', play: 'tap', name: 'Missing fields', secs: 15,
    blurb: 'Tap the records with a blank age, view or label.',
    learn: 'Blank fields are not random. Keep track of them so you can check later whether the model works for every group.',
    prompt: 'Tap records with a blank', layout: 'lines', tiles: [
      {text: 'Age 54 · Standing · Positive'}, {text: 'Age __ · Bedside · Negative', hit: true}, {text: 'Age 71 · Standing · Negative'},
      {text: 'Age 33 · ______ · Positive', hit: true}, {text: 'Age 62 · Bedside · ________', hit: true}, {text: 'Age 19 · Standing · Negative'}]},
  {id: 'flip-check', region: 0, type: 'quick', play: 'swipe', name: 'Upside down?', secs: 10,
    blurb: 'Swipe right if the film is the right way up, left if it needs fixing.',
    learn: 'Odd orientations confuse a model. Fix them before training.',
    sides: ['Fix it', 'Fine'], n: 3, items: [
      {img: 'Chest X-ray, upside down: diaphragm at the top', ans: 0, why: 'The diaphragm should be at the bottom.'},
      {img: 'Chest X-ray, normal: lungs above the diaphragm', ans: 1, why: 'Lungs above, diaphragm below: correct.'},
      {img: 'Chest X-ray, mirrored: heart on the right', ans: 0, why: 'The heart points to the wrong side.'},
      {img: 'Chest X-ray, normal, slightly tilted', ans: 1, why: 'A slight tilt is normal for real patients.'}]},
  {id: 'ap-pa', region: 0, type: 'quick', play: 'swipe', name: 'Bedside or standing?', secs: 10,
    blurb: 'Swipe left for a bedside film, right for a standing film from the X-ray room.',
    learn: 'Bedside films come from sicker patients. A model can learn the film type instead of the disease.',
    sides: ['Bedside', 'Standing'], n: 3, items: [
      {img: 'Chest X-ray with ECG leads and a "PORTABLE" marker', ans: 0, why: 'Leads, lines and a portable marker point to bedside.'},
      {img: 'Chest X-ray, standing, arms out of the way', ans: 1, why: 'A clean standing film is from the X-ray room.'},
      {img: 'Chest X-ray, patient lying, tubes and wires everywhere', ans: 0, why: 'Lots of devices usually means intensive care, at the bedside.'},
      {img: 'Chest X-ray, standing, full breath in', ans: 1, why: 'A full breath in standing is a standard room film.'}]},
  {id: 'cut-off', region: 0, type: 'quick', play: 'swipe', name: 'Cut-off lung', secs: 10,
    blurb: 'Swipe left to drop films that cut off part of the lung, right to keep them.',
    learn: 'The top of the lung is where a collapse often shows. A film that cuts it off cannot be labeled fairly.',
    sides: ['Drop it', 'Keep it'], n: 3, items: [
      {img: 'Chest X-ray, top of the lungs cut off', ans: 0, why: 'The lung tops are missing.'},
      {img: 'Chest X-ray, whole chest in view', ans: 1, why: 'Everything is in view.'},
      {img: 'Chest X-ray, left edge of the chest cut off', ans: 0, why: 'One side is missing.'},
      {img: 'Chest X-ray, whole chest, a bit dark', ans: 1, why: 'Darkness is fine; the whole lung is there.'}]},

  // ---------- 1 Build ----------
  {id: 'hold-to-train', region: 1, type: 'game', play: 'hold', name: 'Hold to train', secs: 15,
    blurb: 'Hold the button to run training passes. Let go inside the green zone.',
    learn: 'Too few passes and the model learns little. Too many and it memorizes the training films (overfitting).'},
  {id: 'stop-training', region: 1, type: 'game', play: 'stop', name: 'Stop the training', secs: 20,
    blurb: 'Watch two error lines. Tap STOP when the practice-test line hits its lowest point.',
    learn: 'Training error keeps falling. Practice-test error (on films held back from training) rises once the model starts memorizing. Stop at its low point.'},
  {id: 'rate-dial', region: 1, type: 'game', play: 'dial', name: 'Step size', secs: 20,
    blurb: 'Training rolls the model downhill toward fewer errors. Pick a step size, then watch the ball. It has to settle at the bottom.',
    learn: 'The learning rate is the step size. Too big and training jumps around. Too small and it crawls.'},
  {id: 'batch-catch', region: 1, type: 'game', play: 'catch', name: 'Batch catch', secs: 20,
    blurb: 'Drag the tray to catch good films. Dodge the bad ones.',
    learn: 'A batch is the handful of films the model studies at one time. Junk in a batch is junk learned.',
    good: ['Clean film', 'Checked label', 'Good film', 'Full chest'], bad: ['Blurry', 'Knee film', 'No label', 'Duplicate']},
  {id: 'augment', region: 1, type: 'quick', play: 'swipe', name: 'Keep the edit?', secs: 10,
    blurb: 'Training adds small edits so the model sees more variety. Swipe right to keep a realistic edit, left to reject a silly one.',
    learn: 'Good edits copy real-world variety. Bad edits teach the model things that never happen.',
    sides: ['Reject', 'Keep'], n: 3, items: [
      {img: 'Chest X-ray, slightly brighter', ans: 1, why: 'Brightness varies between machines.'},
      {img: 'Chest X-ray, turned upside down', ans: 0, why: 'No real chest film is upside down.'},
      {img: 'Chest X-ray, rotated 5 degrees', ans: 1, why: 'Patients are often a little tilted.'},
      {img: 'Chest X-ray, colors turned rainbow', ans: 0, why: 'X-rays are grayscale. Rainbow colors never happen.'}]},

  // ---------- 2 Post-processing ----------
  {id: 'tune-cutoff', region: 2, type: 'game', play: 'slider', name: 'Tune the cutoff', secs: 12,
    blurb: 'Keep the cutoff slider inside the green band. The band drifts as the patient mix changes.',
    learn: 'The best cutoff depends on your goal and your patients. When either changes, check the cutoff again.'},
  {id: 'outcome-sort', region: 2, type: 'game', play: 'drag', name: 'Hit or miss', secs: 25,
    blurb: 'Drag each case into its box. Caught = sick and flagged (true positive). Missed = sick, not flagged (false negative). False alarm = healthy but flagged (false positive). All-clear = healthy, not flagged (true negative).',
    learn: 'These four boxes are the base of every score: sensitivity uses caught and missed, precision uses caught and false alarms.',
    bins: ['Caught', 'Missed', 'False alarm', 'All-clear'], n: 6, items: [
      {text: 'Collapsed lung', sub: 'Model: flagged', bin: 0, why: 'Sick and flagged: caught.'},
      {text: 'Collapsed lung', sub: 'Model: not flagged', bin: 1, why: 'Sick but not flagged: missed.'},
      {text: 'Healthy lungs', sub: 'Model: flagged', bin: 2, why: 'Healthy but flagged: false alarm.'},
      {text: 'Healthy lungs', sub: 'Model: not flagged', bin: 3, why: 'Healthy, not flagged: all-clear.'},
      {text: 'Small collapse', sub: 'Model: not flagged', bin: 1, why: 'Small ones are the easiest to miss.'},
      {text: 'Skin fold only', sub: 'Model: flagged', bin: 2, why: 'A skin fold fooled it: false alarm.'},
      {text: 'Big collapse', sub: 'Model: flagged', bin: 0, why: 'Caught.'},
      {text: 'Normal, old scar', sub: 'Model: not flagged', bin: 3, why: 'All-clear.'}]},
  {id: 'heatmap', region: 2, type: 'quick', play: 'swipe', name: 'Where did it look?', secs: 10,
    blurb: 'A heat map shows where the model looked. Swipe right if it looked at the lung, left if it looked at something else.',
    learn: 'A right answer for the wrong reason will fail somewhere else. Heat maps help catch shortcuts.',
    sides: ['Wrong spot', 'Right spot'], n: 3, items: [
      {img: 'Heat map glowing over the chest tube', ans: 0, why: 'It is looking at the tube: a shortcut.'},
      {img: 'Heat map glowing over the top of the right lung', ans: 1, why: 'The top of the lung is where air collects.'},
      {img: 'Heat map glowing over a letter marker in the corner', ans: 0, why: 'Corner markers differ by machine.'},
      {img: 'Heat map glowing along the lung edge', ans: 1, why: 'The edge of the collapsed lung is the right clue.'}]},
  {id: 'confidence', region: 2, type: 'quick', play: 'swipe', name: 'Too sure?', secs: 10,
    blurb: 'Compare what the model says with how often it is right. Swipe left if it is too sure of itself, right if it is not sure enough.',
    learn: 'Calibration makes a score of 0.8 mean "right about 8 times in 10".',
    sides: ['Too sure', 'Not sure enough'], n: 2, items: [
      {img: 'Chart: scores of 0.9 are right 6 times in 10', ans: 0, why: 'Says 9 in 10, right 6 in 10: too sure.'},
      {img: 'Chart: scores of 0.5 are right 8 times in 10', ans: 1, why: 'Says 5 in 10, right 8 in 10: not sure enough.'},
      {img: 'Chart: scores of 0.8 are right 5 times in 10', ans: 0, why: 'Says 8 in 10, right 5 in 10: too sure.'}]},

  // ---------- 3 Application ----------
  {id: 'sort-worklist', region: 3, type: 'game', play: 'drag', name: 'Sort the worklist', secs: 20,
    blurb: 'Your agent flagged some films. Drag each one into Urgent or Routine.',
    learn: 'Sorting the worklist is where a model saves time. A wrong "routine" can delay a sick patient.',
    bins: ['Urgent', 'Routine'], n: 6, items: [
      {text: 'Large collapse', sub: 'score 0.97, ER patient', bin: 0, why: 'Big and certain: urgent.'},
      {text: 'Follow-up film', sub: 'score 0.08, clinic', bin: 1, why: 'Low score, outpatient: routine.'},
      {text: 'Collapse, lung pushed aside', sub: 'score 0.93, ICU', bin: 0, why: 'A shifted middle can be life-threatening.'},
      {text: 'Normal check-up', sub: 'score 0.03', bin: 1, why: 'Routine.'},
      {text: 'Small collapse after biopsy', sub: 'score 0.71', bin: 0, why: 'New after a procedure: the team needs to know now.'},
      {text: 'Tube already in, lung up', sub: 'score 0.22', bin: 1, why: 'Already treated and improving.'},
      {text: 'Borderline', sub: 'score 0.52, short of breath', bin: 0, why: 'Borderline plus symptoms: look now.'}]},
  {id: 'page-or-wait', region: 3, type: 'game', play: 'swipe', name: 'Page or wait', secs: 20,
    blurb: 'It is 3 a.m. Swipe right to page the team now, left to let it wait for the morning.',
    learn: 'Paging for everything wears people out (alarm fatigue). Paging too little misses emergencies.',
    sides: ['Wait', 'Page now'], n: 6, items: [
      {img: 'Large new collapse, patient on a breathing machine', ans: 1, why: 'Can get worse fast on a ventilator.'},
      {img: 'Tiny stable collapse, same as yesterday', ans: 0, why: 'Unchanged and small: morning is fine.'},
      {img: 'Score 0.55, no symptoms, routine clinic film', ans: 0, why: 'Borderline and well: wait.'},
      {img: 'New collapse after a central line was placed', ans: 1, why: 'New after a procedure: page.'},
      {img: 'Normal film, score 0.04', ans: 0, why: 'Nothing to do.'},
      {img: 'Collapse with the heart pushed to one side', ans: 1, why: 'Signs of tension: emergency.'},
      {img: 'Old scar the model keeps flagging', ans: 0, why: 'A known false alarm.'}]},
  {id: 'made-up', region: 3, type: 'game', play: 'tap', name: 'Spot the made-up line', secs: 15,
    blurb: 'The agent wrote a note. Tap every sentence that nothing in the record backs up.',
    learn: 'Agents can state things that are not true (sometimes called hallucination). Check claims against the image and the record.',
    prompt: 'Tap the unsupported sentences', layout: 'lines', tiles: [
      {text: 'Model score 0.91 for collapsed lung.'}, {text: 'Air rim seen at the right apex.'},
      {text: 'Patient reports sharp chest pain since Tuesday.', hit: true}, {text: 'No prior film on file.'},
      {text: 'Collapse is smaller than on the prior film.', hit: true}, {text: 'Flagged for radiologist review.'}]},
  {id: 'read-write', region: 3, type: 'quick', play: 'swipe', name: 'Look or change?', secs: 10,
    blurb: 'Swipe left if the tool only looks at things, right if it can change things.',
    learn: 'Tools that change things need more care: limits, sign-off, and a log.',
    sides: ['Only looks', 'Changes things'], n: 3, items: [
      {img: 'Tool card: open the worklist', ans: 0, why: 'Reading changes nothing.'},
      {img: 'Tool card: move a study to the top', ans: 1, why: 'Reordering changes what people see.'},
      {img: 'Tool card: send a page to on-call', ans: 1, why: 'Paging acts in the real world.'},
      {img: 'Tool card: read the prior report', ans: 0, why: 'Only reads.'}]}
];
