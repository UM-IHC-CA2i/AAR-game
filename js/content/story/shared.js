/* Shared middle of the story: Acts 1-4, the same for every job. Each job file has only its own
   opening (why you build the model) and endings. Keep the flag names (see content/story.js).
   Line: {who, text, mood, img, when, unless}. who: a cast key, 'you', or leave out for the narrator.
   mood: n (default), w (worried), h (pleased): sets the face. Cast look: see js/heads.js.
   Reply line: {reply: [{text, note, then: line or [lines]}]}: you pick what to say; it only changes what comes next.
   Card line: {card: {k, title, text, art, list, stats}}: an explainer or report card in the chat (art: a key of art below).
   Recap line: {recap: true}: a "So far" card built from this player's picks (choice.short names the act choice).
   comic: panels shown before an act's chat (bg: a drawing in js/intro.js BG; caption, or who + text).
   'stop:<id>': a chat that plays the first time the player opens that build stop. */
ML.content.storyShared = {
  cast: {
    jordan: {name: 'Jordan', role: 'Data analyst', look: {skin: '#8a5a3c', hair: '#1e1a18', style: 'curly', top: '#e3a23a'}},
    priya: {name: 'Priya', role: 'Hospital IT', look: {skin: '#b88058', hair: '#231c1a', style: 'bun', top: '#7a5cc8'}},
    okafor: {name: 'Dr. Okafor', role: 'Radiologist at Hospital B', look: {skin: '#6e4630', hair: '#141010', style: 'short', top: '#f2f2f2', trim: '#c0392b'}}
  },
  // Mission brief: the Model row is the same for every job (the rest is in each job file's brief).
  briefModel: 'Looks at one chest X-ray and says how likely a collapsed lung is.',
  // Comic walk to the Model Lab after the brief (js/intro.js). bg: outside | hall | door | lab | desk.
  // A job file's walkText: [texts] replaces the caption (or the spoken text) panel by panel.
  walk: [
    {bg: 'outside', caption: 'The hospital is quiet today.'},
    {bg: 'hall', caption: 'Down the east hallway, a door you have walked past a hundred times.'},
    {bg: 'door', caption: 'You push the door open.'},
    {bg: 'lab', who: 'jordan', mood: 'h', text: 'You made it. Welcome to the Model Lab. Grab the computer.'},
    {bg: 'desk', caption: 'Jordan pulls out a chair at the lab computer. You sit down.'}],
  project: 'Pneumothorax finder', // name on the project window
  // Project window: one line per visit. 0 = first sit-down, 1-3 = after clearing a world, 4 = after the last world.
  desk: [
    {who: 'jordan', mood: 'h', text: 'Four stages, one folder each. Everything starts with the data. Open the first folder and I will show you around.'},
    {who: 'priya', mood: 'h', text: 'Data folder done. Next is Build: pick a model and train it. The server is warmed up.'},
    {who: 'jordan', text: 'The model is trained. Now we test it and tune it. Dr. Okafor at Hospital B wants a word.'},
    {who: 'priya', mood: 'h', text: 'Tested and tuned. Last folder: put it to work with an agent.'},
    {who: 'jordan', mood: 'h', text: 'All four folders done. Let us see how it went.'}],
  // Small drawings for explainer cards (theme colors through CSS variables).
  art: {
    model: `<svg viewBox="-12 0 344 100" aria-label="A chest X-ray goes into the model, a score comes out"><g font-family="system-ui" font-weight="700" font-size="11" fill="var(--ink)">
      <rect x="4" y="14" width="58" height="70" rx="4" fill="#20262e"/><ellipse cx="22" cy="52" rx="10" ry="22" fill="#5d6b78"/><ellipse cx="44" cy="52" rx="10" ry="22" fill="#5d6b78"/><text x="33" y="97" text-anchor="middle">Chest X-ray</text>
      <path d="M70 49h28" stroke="var(--ink-2)" stroke-width="2.5"/><path d="M96 44l7 5-7 5z" fill="var(--ink-2)"/>
      <rect x="108" y="22" width="96" height="54" rx="10" fill="var(--z)"/><text x="156" y="47" text-anchor="middle" fill="#fff" font-size="13" font-weight="800">MODEL</text><text x="156" y="63" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="400">learned pattern</text>
      <path d="M212 49h28" stroke="var(--ink-2)" stroke-width="2.5"/><path d="M238 44l7 5-7 5z" fill="var(--ink-2)"/>
      <rect x="250" y="26" width="66" height="46" rx="10" fill="var(--soft)" stroke="var(--line)"/><text x="283" y="50" text-anchor="middle" font-size="16" font-weight="800" fill="var(--z)">0.87</text><text x="283" y="64" text-anchor="middle" font-size="9" font-weight="400">collapse likely</text>
      <text x="283" y="97" text-anchor="middle">Score 0 to 1</text></g></svg>`,
    curve: `<svg viewBox="0 0 320 150" aria-label="Training score keeps rising; test score rises, levels off, then falls"><g font-family="system-ui" font-size="11" font-weight="700">
      <path d="M30 124H306M30 124V12" stroke="var(--ink-2)" stroke-width="1.5"/>
      <path d="M32 120C90 70 140 36 304 20" stroke="var(--z)" stroke-width="3.5" fill="none"/>
      <path d="M32 120C90 76 130 56 170 54C220 52 260 66 304 88" stroke="var(--ink)" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
      <path d="M170 18V124" stroke="var(--ink-2)" stroke-dasharray="2 3"/><text x="174" y="112" fill="var(--ink-2)">stop here</text>
      <text x="216" y="20" fill="var(--z)">training score</text><text x="246" y="106" fill="var(--ink)">test score</text>
      <text x="236" y="140" fill="var(--ink-2)">more passes</text><text x="196" y="80" fill="var(--ink-2)" font-weight="400">overfitting</text></g></svg>`,
    split: `<svg viewBox="0 0 320 112" aria-label="Most films train the model, held-back films test it at home, Hospital B films test it elsewhere"><g font-family="system-ui" font-size="11" font-weight="700" text-anchor="middle">
      <rect x="2" y="10" width="170" height="44" rx="8" fill="var(--z)"/><text x="87" y="37" fill="#fff">Training films</text>
      <rect x="178" y="10" width="62" height="44" rx="8" fill="var(--soft)" stroke="var(--line)"/><text x="209" y="30" fill="var(--ink)">Test</text><text x="209" y="44" fill="var(--ink-2)" font-weight="400">held back</text>
      <rect x="246" y="10" width="72" height="44" rx="8" fill="var(--card)" stroke="var(--ink)" stroke-dasharray="4 3"/><text x="282" y="30" fill="var(--ink)">Hospital B</text><text x="282" y="44" fill="var(--ink-2)" font-weight="400">never seen</text>
      <text x="87" y="76" fill="var(--ink-2)" font-weight="400">it learns from these</text><text x="209" y="76" fill="var(--ink-2)" font-weight="400">score at home</text><text x="282" y="76" fill="var(--ink-2)" font-weight="400">the real test</text>
      <text x="160" y="104" fill="var(--ink)">Same hospital, same scanners</text><path d="M4 92H240" stroke="var(--ink-2)"/></g></svg>`,
    agent: `<svg viewBox="0 0 320 132" aria-label="An agent loop: read the worklist, ask the model, sort the list, alert a person"><g font-family="system-ui" font-size="11" font-weight="800" text-anchor="middle">
      ${[['Read the list', 60, 26], ['Ask the model', 260, 26], ['Sort the list', 260, 106], ['Alert a person', 60, 106]].map(([t, x, y]) => `<rect x="${x - 56}" y="${y - 17}" width="112" height="34" rx="9" fill="var(--z)"/><text x="${x}" y="${y + 4}" fill="#fff">${t}</text>`).join('')}
      <g stroke="var(--ink-2)" stroke-width="2" fill="none"><path d="M118 26H198"/><path d="M260 45V87"/><path d="M202 106H122"/><path d="M60 87V45"/></g>
      <g fill="var(--ink-2)"><path d="M196 21l7 5-7 5z"/><path d="M255 85l5 7 5-7z"/><path d="M124 101l-7 5 7 5z"/><path d="M55 47l5-7 5 7z"/></g>
      <text x="160" y="70" fill="var(--ink)">AGENT</text></g></svg>`
  },
  act0: {region: 0, title: 'Act 1 · Data', where: 'The archive',
    comic: [
      {bg: 'archive', caption: 'The archive. Shelves of old chest X-rays, and a vendor offer on the desk.'},
      {bg: 'films', caption: 'You open a random handful. Not all of them are what they should be.'},
      {bg: 'archive', who: 'jordan', mood: 'h', text: 'Every model starts here, with the films. Let us see what we have.'}],
    lines: [
    {who: 'jordan', mood: 'h', text: 'Before we open the Data folder: ever built an AI model?'},
    {reply: [
      {text: 'What is a model?', note: 'Four short cards, about a minute', then: [
        {card: {k: '1 of 4', title: 'A model learns from examples', text: 'A model is a program that learns a pattern from examples instead of following rules someone wrote. Show it thousands of chest X-rays, each with the answer, and it learns what a collapsed lung tends to look like.'}},
        {card: {k: '2 of 4', title: 'In goes a film, out comes a score', text: 'Yours will look at one chest X-ray and give a score from 0 to 1: how likely a collapsed lung (pneumothorax) is.', art: 'model'}},
        {card: {k: '3 of 4', title: 'It is only as good as its examples', text: 'The answers attached to each film are called labels. Wrong labels, copies or a narrow mix of patients teach it the wrong thing. That is why the first folder is all about data.'}},
        {card: {k: '4 of 4', title: 'Four folders, four stages', text: 'Data: gather and clean the films. Build: pick a model and train it. Post-processing: test and tune it. Application: put it to work. You play through all four tonight.'}},
        {who: 'jordan', mood: 'h', text: 'That is the whole idea. Now let us see what the data looks like.'}]},
      {text: 'I know the basics, skip ahead', note: 'Straight to the story', then: {who: 'jordan', mood: 'h', text: 'Then straight to it.'}}]},
    {who: 'jordan', text: 'First big call: where do the training films come from? Let us head over to the archive to see.'}]},
  act1: {region: 1, title: 'Act 2 · Build', where: 'Server room',
    comic: [
      {bg: 'server', caption: 'The server room hums. Priya has booked you an hour on the fast machine.'},
      {bg: 'curve', caption: 'Each pass: guess, check the answer, correct.'},
      {bg: 'server', who: 'priya', text: 'The clock is running. Every pass costs Compute.'}],
    lines: [
    {recap: true},
    {who: 'priya', text: 'Those films are what the model will learn from. Now we pick a model and train it.'},
    {who: 'priya', mood: 'h', text: 'Ever watched a model train?'},
    {reply: [
      {text: 'What is training?', note: 'Four short cards, about a minute', then: [
        {card: {k: '1 of 4', title: 'Practice with an answer key', text: 'The model guesses on a film, checks the label, and nudges its inner numbers (called weights) to be a little less wrong. Then the next film, thousands of times.'}},
        {card: {k: '2 of 4', title: 'One pass is every film once', text: 'A pass (also called an epoch) shows the model every training film one time. Each pass costs Compute. One pass is rarely enough; a few dozen often is.'}},
        {card: {k: '3 of 4', title: 'Watch the test score', text: 'Some films are held back and never used for training: the test set. The training score keeps rising. When the test score stops rising, more passes only memorize the training films. That is overfitting.', art: 'curve'}},
        {card: {k: '4 of 4', title: 'Bigger is not always better', text: 'A bigger model can learn finer patterns but needs more films and more Compute. A pretrained model already learned shapes and edges from everyday photos, so it needs fewer X-rays to learn yours.'}},
        {who: 'priya', mood: 'h', text: 'That is training. The server is warm.'}]},
      {text: 'I know it, skip ahead', note: 'Straight to the story', then: {who: 'priya', mood: 'h', text: 'Then let us use the time.'}}]},
    {who: 'priya', text: 'I can give you one hour on the fast server.'},
    {who: 'priya', text: 'A careful run stops when the test score stops improving. A long run keeps going and hopes.'},
    {who: 'you', text: 'Train too long and it memorizes the training films instead of learning the pattern. That is called overfitting.'}],
    choice: {q: 'Careful run or long gamble?', short: 'Training run', options: [
      {text: 'Careful run, watch the test score', note: 'Slower, safer', flag: 'careful', reply: [
        {who: 'priya', mood: 'h', text: 'Stopped at pass 20. The test score held steady.'}]},
      {text: 'Long gamble, let it run', note: '+10 Compute', compute: 10, reply: [
        {who: 'priya', mood: 'w', text: 'Training score is perfect. Nobody has looked at the test score yet.'}]}]}},
  act2: {region: 2, title: 'Act 3 · Post-processing', where: 'Call from Hospital B',
    comic: [
      {bg: 'hospb', caption: 'Across town, Hospital B runs your model on their own films.'},
      {bg: 'tube', caption: 'A film with a chest tube and no collapse. Your model says 0.91.'},
      {bg: 'reading', who: 'okafor', mood: 'w', text: 'We need to talk about your model.'}],
    lines: [
    {recap: true},
    {who: 'jordan', text: 'The model is trained. Before anyone uses it, we test it. Dr. Okafor at Hospital B is on the line.'},
    {who: 'jordan', text: 'Quick check first: do you know how a model gets tested?'},
    {reply: [
      {text: 'What is testing?', note: 'Four short cards, about a minute', then: [
        {card: {k: '1 of 4', title: 'Test on films it never saw', text: 'Scoring a model on its training films is like grading students on the exact questions they practiced. A real test uses held-back films the model has never seen.'}},
        {card: {k: '2 of 4', title: 'The ranking score (AUC)', text: 'Take one film with a collapse and one without. AUC is how often the model gives the collapse the higher score. 0.5 is a coin flip; 1.0 is perfect.'}},
        {card: {k: '3 of 4', title: 'A second hospital is the real test', text: 'Other scanners, other patients, other habits. Testing at a site the model never trained on is called external validation. Scores usually drop, and the drop shows what the model really learned.', art: 'split'}},
        {card: {k: '4 of 4', title: 'Watch for shortcuts', text: 'A shortcut is a clue that travels with the disease but is not the disease: a chest tube, a hospital text marker, a portable film. A model can score well at home by using one and fail somewhere else.'}},
        {who: 'jordan', text: 'Keep that last one in mind. Here is Dr. Okafor.'}]},
      {text: 'I know it, skip ahead', note: 'Straight to the call', then: {who: 'jordan', text: 'Then here is Dr. Okafor.'}}]},
    {who: 'okafor', mood: 'w', text: 'We tried your model here. It flags almost every patient with a chest tube.'},
    {who: 'you', text: 'Tubes go in after a collapse is found. The model may have learned "tube means collapse". That is a shortcut: a clue that is not the disease itself.'},
    {who: 'okafor', text: 'Your clean labels help. At least the answers it learned from are right.', when: 'checked'},
    {who: 'okafor', mood: 'w', text: 'Some of your labels look wrong too. That will not help.', unless: 'checked'}],
    choice: {q: 'Test on Hospital B films before using it?', short: 'Hospital B test', options: [
      {text: 'Yes, test on their films', note: 'Slower, safer', flag: 'tested', reply: [
        {who: 'okafor', mood: 'h', text: 'Good. Now we know where it fails before patients do.'}]},
      {text: 'No, home results are fine', note: '+10 Compute', compute: 10, reply: [
        {who: 'okafor', text: 'Your call. I will keep an eye out.'}]}]}},
  act3: {region: 3, title: 'Act 4 · Application', where: 'Going live',
    comic: [
      {bg: 'worklist', caption: '2 AM. The overnight worklist keeps growing, and one radiologist is on call.'},
      {bg: 'agent', caption: 'The plan: an agent that works the list.'},
      {bg: 'lab', who: 'jordan', text: 'Last stage. The question is how much it may do on its own.'}],
    lines: [
    {recap: true},
    {who: 'priya', mood: 'h', text: 'Tested and tuned. Last folder: we put the model to work inside an agent.'},
    {who: 'priya', text: 'Have you worked with an AI agent before?'},
    {reply: [
      {text: 'What is an agent?', note: 'Four short cards, about a minute', then: [
        {card: {k: '1 of 4', title: 'A model answers one question', text: 'Your model looks at one film and gives a score. On its own, it does nothing with that score.'}},
        {card: {k: '2 of 4', title: 'An agent takes steps', text: 'An agent is a program that works toward a goal step by step and uses tools. Yours can read the worklist, ask your model about each new film, move urgent ones to the top and send an alert.', art: 'agent'}},
        {card: {k: '3 of 4', title: 'Who decides?', text: 'With a person in the loop, the agent suggests and a person approves. Acting alone is faster, but a mistake goes straight to the patient.'}},
        {card: {k: '4 of 4', title: 'Guardrails', text: 'Guardrails are limits on what an agent may do: show its reason, ask when it is unsure, or cap how many actions it takes in an hour.'}},
        {who: 'priya', text: 'That is the idea. Let us switch it on.'}]},
      {text: 'I know it, skip ahead', note: 'Straight to the story', then: {who: 'priya', text: 'Then let us switch it on.'}}]},
    {text: 'Your agent is ready. An agent is a program that takes steps on its own toward a goal. Yours acts on what the model flags.'},
    {who: 'jordan', text: 'First test: it acted on three films. All three look right.'},
    {who: 'jordan', mood: 'w', text: 'It also acted on a Hospital B film with a chest tube and no collapse. Probably the shortcut.', unless: 'tested'},
    {who: 'jordan', mood: 'h', text: 'The Hospital B testing paid off. It is ignoring the tubes.', when: 'tested'}],
    choice: {q: 'How much may the agent do by itself?', short: 'Agent', options: [
      {text: 'It suggests; a person decides', note: 'A person stays in the loop', flag: 'human', reply: [
        {who: 'jordan', text: 'Slower, but someone checks every step.'}]},
      {text: 'Let it act alone', note: '+10 Compute', compute: 10, reply: [
        {who: 'jordan', text: 'Hands off. Let us see how it does.'}]}]}},
  // Opening the Data source stop (stop 1) for the first time: why the number of films and the label quality matter.
  'stop:src': {region: 0, title: 'Data source', where: 'The archive', lines: [
    {who: 'jordan', mood: 'h', text: 'Welcome to the archive. Before you pick a source, two things decide how good your model can get.'},
    {who: 'jordan', text: 'First, how many films. Each film is one example. With too few, the model memorizes those films instead of learning what a collapsed lung looks like, and it fails on new patients.'},
    {who: 'jordan', mood: 'w', text: 'Second, how good the labels are. Labels are the answers the model learns from. If 1 in 10 is wrong, it learns those mistakes too, and more films do not fix that.'},
    {card: {k: 'Data source', title: 'Where the films can come from', list: [
      ['A vendor', 'A company sells a ready-made set: lots of films, already labeled. Nobody here has checked those labels.'],
      ['Our own images', 'Films from our own archive. Fewer of them, but our radiologists can check every label.'],
      ['Something else', 'For example a free public dataset, where a program read old reports and pulled out the labels. Big, but some labels are wrong.']]}},
    {who: 'you', text: 'So I want lots of films, from more than one scanner, with labels I can trust.'},
    {who: 'jordan', mood: 'h', text: 'Ideally. But more films cost more Compute, and checked labels are rare. Pick the trade-off you can defend.'}]},
  // Opening the Clean the data stop for the first time: a pile report, then the cleaning rooms ahead.
  'stop:clean': {region: 0, title: 'Clean the data', where: 'The archive', lines: [
    {who: 'priya', text: 'The films finished copying. I ran a quick scan of the pile.'},
    {card: {k: 'Pile report', title: 'What the scan found', stats: [['7 in 100', 'exact or near copies'], ['3 in 100', 'not chest films (knees, hands)'], ['1 in 75', 'names burned into the image'], ['1 in 10', 'labels that may be wrong']]}},
    {who: 'jordan', mood: 'w', text: 'Garbage in, garbage out. The model learns whatever we feed it, mistakes included.'},
    {reply: [
      {text: 'What is data cleaning?', note: 'Four short cards, about a minute', then: [
        {card: {k: '1 of 4', title: 'Fix what would teach it wrong', text: 'Data cleaning means fixing or removing records that would teach the model the wrong thing. Most teams spend more time here than on training.'}},
        {card: {k: '2 of 4', title: 'Privacy first', text: 'PHI (protected health information) is anything that can identify a patient: names, record numbers, exact dates, text burned into the image. HIPAA, the US health privacy law, says it must come out before the films are used to build a model.'}},
        {card: {k: '3 of 4', title: 'Copies and leaks', text: 'The same film twice counts as two cases. Worse, if one patient lands in both the training films and the test films, the test score looks better than it really is. That is called a leak.'}},
        {card: {k: '4 of 4', title: 'Formats and labels', text: 'Three scanners write "chest, front view" three ways, so everything gets one format. The labels came from a program that read the reports, and it trips on words like "no" and "resolved". A person checks a sample.'}},
        {who: 'jordan', text: 'Each of those is a room on the map ahead.'}]},
      {text: 'I know it, show me the list', note: 'Straight to the rooms', then: {who: 'jordan', text: 'Here is what is ahead.'}}]},
    {card: {k: 'Cleaning rooms ahead', list: [['Strip the PHI', 'Private details out, under HIPAA.'], ['Same patient twice', 'Copies and train/test leaks.'], ['Standardize the data', 'One format for every scanner.'], ['Check the auto-labels', 'A program made them. Audit it.']]}},
    {reply: [
      {text: 'Let us start with privacy', then: {who: 'priya', mood: 'h', text: 'Good call. Nothing leaves this room with a name on it.'}},
      {text: 'Which matters most?', then: {who: 'jordan', text: 'Labels, for the model. Privacy, for the law. We need all four.'}}]}]}
};
