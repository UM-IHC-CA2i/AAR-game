/* Map structure: regions, build stops and row plan. place: the story setting shown under the world name. */
ML.content.regions = [
  {name: 'Data',            short: 'DATA',  about: 'Gather and clean the X-rays', note: 'Earn Compute here', place: 'The archive'},
  {name: 'Build',           short: 'BUILD', about: 'Choose and train the model',  note: 'Spend Compute', place: 'Server room'},
  {name: 'Post-processing', short: 'POST',  about: 'Test it and tune it',         note: 'Spend some more', place: 'Hospital B link'},
  {name: 'Application',     short: 'APPLY', about: 'Put it to work',              note: 'Last stretch', place: 'Going live'}
];

/* Build stops, in order. Keys are stop ids.
   region: 0-3. name: map label (a job can override it in jobs.js labels).
   what: text in the stop sheet. opts: [label, Compute cost, value used by score.js].
   kind: 'final' for the reading room. boss: true draws a double border. */
ML.content.stops = {
  src: {region: 0, name: 'Data source',
    what: 'Pick where your training X-rays come from, and how many. Labels are the answers the model learns from. More films cost more Compute to process.',
    // A 4th item is a story flag set by the pick (checked = labels checked; see content/story.js).
    opts: [['Vendor set: 30,000 films, labels not checked', 10, 'huge'],
           ['Our own images, small: 1,500 films, one scanner, labels checked', 0, 'small', 'checked'],
           ['Our own images: 10,000 films, many scanners, labels checked', 20, 'medium', 'checked'],
           ['Public dataset: 40,000 films, labels read from reports by a program', 5, 'public']]},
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
   'game:id' = region boss game on the main route (everyone plays it; a task with boss: true in tasks.js).
   2, 3 or 4 = a row of rooms to choose from. */
ML.content.plan = [
  'stop:src', 2, 4, 3, 'hazard', 2, 'stop:clean', 3, 4, 3, 2, 'game:data-belt',
  'stop:model', 3, 4, 'hazard', 2, 'stop:train', 4, 3, 2, 'game:loss-boss',
  'stop:own', 3, 4, 2, 'stop:boss', 'hazard', 3, 2, 'stop:thr', 4, 'game:fair-cutoff',
  'stop:tool', 3, 4, 'hazard', 2, 3, 'stop:guard', 4, 2, 'game:night-dash', 'stop:read'
];

/* Bump mapVer when the room layout changes without a plan change, so old saves start over. */
ML.content.mapVer = 2;
/* Most reward rooms (chest, mystery, Compute cache, vendor) per region; js/map.js also keeps them one per row and never in back-to-back rows. */
ML.content.rewardCap = 3;

/* Which room kinds appear in each region's choice rows (picked in turn, repeats = more common).
   task = mini-game, quick = speed round, chest / mystery / shop = loot rooms (js/loot.js). */
ML.content.roomMix = [
  ['task', 'chest', 'task', 'quick', 'task', 'event', 'task', 'mystery', 'task', 'cache', 'task', 'hazard'],
  ['task', 'chest', 'task', 'quick', 'task', 'shop', 'task', 'hazard', 'task', 'mystery'],
  ['task', 'quick', 'task', 'mystery', 'task', 'chest', 'task', 'event', 'task', 'hazard'],
  ['task', 'shop', 'task', 'quick', 'task', 'chest', 'task', 'event', 'task', 'mystery', 'task', 'hazard']
];
