/* Attending Radiologist: a day off, a huge worklist waiting. Only the opening and endings live here;
   Acts 1-4 are shared (story/shared.js). Line: {who, text, img, when, unless}; see shared.js. */
ML.content.story.att = {
  app: 'Team messenger', // chat app name shown in the story header
  you: {skin: '#e2b08a', hair: '#3b2a20', style: 'short', top: '#f5f5f5', trim: '#2f6fb0'}, // your head (chat, comic, map token)
  cast: {
    sam: {name: 'Sam', role: 'Resident on your team', look: {skin: '#f2c9a5', hair: '#9a4f2a', style: 'long', top: '#3d86c6'}}
  },
  open: {title: 'Day off', time: 'Saturday', where: 'Home', lines: [
    {text: 'You are an attending radiologist. Today is your day off.'},
    {who: 'sam', mood: 'w', text: 'Heads up: tomorrow\'s chest X-ray worklist is 400 films deep.'},
    {who: 'sam', mood: 'w', text: 'One of them could be a collapsed lung. Nobody knows which until someone reads it.'},
    {reply: [
      {text: 'What is a collapsed lung?', then: {who: 'sam', text: 'Doctors call it a pneumothorax. Air leaks into the space around the lung, and the lung shrinks. A big one is an emergency.'}},
      {text: 'How long would 400 take?', then: {who: 'sam', mood: 'w', text: 'Most of a day. An urgent film near the bottom could wait hours.'}}]},
    {who: 'you', text: 'Then I will use today to build an AI model: a program that learns a pattern from examples. It can move the urgent films to the top.'},
    {who: 'sam', mood: 'h', text: 'Jordan and Priya are in the Model Lab today. They can help.'}]},
  // Mission brief card after the opening (the Model row is shared: storyShared.briefModel)
  brief: {title: 'Find the collapsed lung', img: 'chest X-ray with a collapsed lung (pneumothorax), arrow at the edge of the shrunken lung',
    problem: '400 films for tomorrow. A few are urgent, and you cannot tell which without reading them.',
    agent: 'A program that takes steps on its own. Yours moves flagged films to the top of the worklist. A person still reads every film.',
    good: 'Catches every collapsed lung, with few false alarms.'},
  // Comic walk to the Model Lab: one text per panel of storyShared.walk (null or left out keeps the shared text)
  walkText: ['Saturday. The hospital is quiet.', 'Down the east hallway, past radiology, a door you have walked past a hundred times.'],
  endGood: {title: 'Back at work', where: 'Reading room', lines: [
    {who: 'sam', text: 'The agent sorted the whole list. Two collapsed lungs were at the top and both got treated fast.'},
    {who: 'you', text: 'A day off well spent. Careful choices, and a person still checks every film.'},
    {text: 'Ending: a good start to the week. The model helped, and people stayed in charge.'}]},
  endMixed: {title: 'Back at work', where: 'Reading room', lines: [
    {who: 'sam', text: 'Both collapsed lungs were found in time, but false alarms crowded the top of the list.'},
    {who: 'you', text: 'Some shortcuts cost us. Next time I check more before trusting it.'},
    {text: 'Ending: a mixed start. It worked, but not because of every choice.'}]},
  endPoor: {title: 'Back at work', where: 'Reading room', lines: [
    {who: 'sam', text: 'The agent pushed every chest-tube film to the top. A real collapsed lung waited an hour behind them.'},
    {who: 'you', text: 'It learned the shortcut, and no one was checking.'},
    {text: 'Ending: a rough start. Fast choices added up.'}]}
};
