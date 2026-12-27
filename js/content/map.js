/* Map structure: regions, build stops and row plan. */
ML.content.regions = [
  {name: 'Data',            short: 'DATA',  about: 'Gather and clean the X-rays', note: 'Earn Compute here'},
  {name: 'Build',           short: 'BUILD', about: 'Choose and train the model',  note: 'Spend Compute'},
  {name: 'Post-processing', short: 'POST',  about: 'Test it and tune it',         note: 'Spend some more'},
  {name: 'Application',     short: 'APPLY', about: 'Put it to work',              note: 'Last stretch'}
];

/* Build stops, in order. Keys are stop ids.
   region: 0-3. name: map label (a job can override it in jobs.js labels).
   what: text in the stop sheet. opts: [label, Compute cost, value used by score.js].
   kind: 'final' for the reading room. boss: true draws a double border. */
ML.content.stops = {
  src: {region: 0, name: 'Data source',
    what: 'Pick where your training X-rays come from. More films cost more Compute to process.',
    opts: [['Small and clean: 1,500 films, one scanner', 0, 'small'],
           ['Huge and messy: 30,000 films, some wrong labels', 10, 'huge'],
           ['Medium and checked: 10,000 films, many scanners', 20, 'medium']]},
  clean: {region: 0, name: 'Clean the data',
    what: 'Your data quality comes from the cleaning rooms you passed. You can pay a helper to redo the ones you missed.',
    opts: [['Keep what I have', 0, 0], ['Pay a helper to clean the rest', 15, 15]]},
  model: {region: 1, name: 'Pick a model',
    what: 'The model is the program that learns from the X-rays. Bigger models can learn more, but they need more films and more Compute.',
    opts: [['Small network', 10, 'small'], ['Medium network (ResNet-18)', 20, 'medium'],
           ['Large network, already trained on everyday photos', 30, 'large'], ['Vision Transformer: needs lots of data', 45, 'vit']]},
  train: {region: 1, name: 'Train it',
    what: 'Training means the model looks at the films over and over. Each pass costs Compute. Too few passes and it learns little. Too many and it memorizes the training films (overfitting).',
    opts: [['Short: 5 passes', 5, 5], ['Medium: 20 passes', 15, 20], ['Long: 100 passes', 40, 100]]},
  own: {region: 2, name: 'Results at home',
    what: 'Test the model on films it has not seen, from the same hospital. Scores usually look great here.',
    opts: [['See my scores', 0, 0]]},
  boss: {region: 2, name: 'Mini-boss: Hospital B', boss: true,
    what: 'Your model goes to a second hospital it has never seen. Problems that were hidden at home show up here, such as learning to spot chest tubes instead of collapsed lungs.',
    opts: [['Accept the result', 0, 0], ['Retrain without the chest-tube shortcut', 25, 1]]},
  thr: {region: 2, name: 'Set the cutoff',
    what: 'The model gives each film a score from 0 to 1. The cutoff decides which scores count as "collapsed lung". Your job sets the target.',
    opts: [['Set the cutoff', 0, 0], ['Calibrate first, so a score of 0.8 really means 8 in 10', 10, 1]]},
  tool: {region: 3, name: 'Hand it to an agent',
    what: 'An agent is a program that works toward a goal step by step and uses tools. Your model becomes one of its tools. How much may it do on its own?',
    opts: [['Suggest only: a person decides', 0, 'suggest'], ['Act, but a person signs off', 0, 'signoff'], ['Act alone', 0, 'alone']]},
  guard: {region: 3, name: 'Add a guardrail',
    what: 'A guardrail is a rule the agent cannot break. Pick one.',
    opts: [['Always show its score and the image', 5, 'show'], ['Stop and ask when the score is borderline', 5, 'ask'], ['Cap how many actions it takes per night', 5, 'cap']]},
  read: {region: 3, name: 'Reading room', kind: 'final', boss: true,
    what: 'One last case. Read the film and the report next to what the agent did, then make your call.'}
};

/* Map rows, top to bottom.
   'stop:id' = build stop (everyone passes it).
   'hazard'  = hazard on the main route (everyone passes it).
   2 or 3    = a row of rooms to choose from. */
ML.content.plan = [
  'stop:src', 2, 3, 'hazard', 2, 'stop:clean', 3, 2,
  'stop:model', 3, 'hazard', 'stop:train', 2,
  'stop:own', 3, 'stop:boss', 'hazard', 2, 'stop:thr',
  3, 'stop:tool', 'hazard', 2, 'stop:guard', 2, 'stop:read'
];

/* Which room kinds appear in each region's choice rows (picked in turn, repeats = more common).
   task = mini-game, quick = speed round, chest / mystery / shop = loot rooms (js/loot.js). */
ML.content.roomMix = [
  ['task', 'chest', 'quick', 'task', 'mystery', 'task', 'event', 'cache', 'task', 'hazard'],
  ['task', 'chest', 'quick', 'task', 'shop', 'hazard', 'task', 'mystery'],
  ['task', 'quick', 'mystery', 'task', 'chest', 'event', 'task', 'hazard'],
  ['task', 'shop', 'quick', 'task', 'chest', 'event', 'task', 'mystery', 'hazard']
];
