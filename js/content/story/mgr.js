/* Department Manager: a model to keep up with admin work. Only the opening and endings live here;
   Acts 1-4 are shared (story/shared.js). Line: {who, text, img, when, unless}; see shared.js. */
ML.content.story.mgr = {
  app: 'Ops channel', // chat app name shown in the story header
  you: {skin: '#8a5a3c', hair: '#151210', style: 'bald', top: '#2f4a6b', trim: '#d8dee6'}, // your head (chat, comic, map token)
  cast: {
    dana: {name: 'Dana', role: 'Lead technologist', look: {skin: '#f1cfae', hair: '#c58a3a', style: 'long', top: '#2b8a8a'}}
  },
  open: {title: 'Too much admin', time: 'Friday', where: 'Radiology office', lines: [
    {text: 'You manage the radiology department. Your inbox never empties.'},
    {who: 'dana', mood: 'w', text: 'Another urgent X-ray waited two hours for someone to call the care team. That makes three this week.'},
    {reply: [
      {text: 'Why did it wait so long?', then: {who: 'dana', mood: 'w', text: 'The film was read, but the message sat in an inbox. Nobody called.'}},
      {text: 'Can we hire more help?', then: {who: 'dana', text: 'Not this year. The budget is set.'}}]},
    {who: 'you', text: 'I spend all day chasing these by hand. Time to build help.'},
    {text: 'Goal: a model that spots a collapsed lung (pneumothorax), and an admin agent that notifies the team and books the follow-up film.'},
    {who: 'dana', mood: 'w', text: 'Just do not flood us. Too many alerts and people stop reading them. That is alert fatigue.'},
    {who: 'dana', mood: 'h', text: 'Jordan and Priya are in the Model Lab today. They can help.'}]},
  brief: {title: 'Close the loop on urgent films', img: 'worklist with an urgent film and a care-team alert',
    problem: 'Urgent results wait in inboxes. Calls and follow-up films are booked by hand.',
    agent: 'A program that takes steps on its own. Yours notifies the care team and books the follow-up film when the model flags a case.',
    good: 'Few false alerts, within a daily alert budget.'},
  walkText: ['Friday afternoon. Budget meetings all over the building.', 'Down the east hallway, past the scheduling desk, a door you have walked past a hundred times.', null, 'You made it. Welcome to the Model Lab. Priya says you want fewer phone calls.'],
  endGood: {title: 'Month end', where: 'Department meeting', lines: [
    {who: 'dana', text: 'Every urgent X-ray got a call within minutes, and nearly every alert was real. The team trusts it.'},
    {who: 'you', text: 'And I finally have time for the rest of my job.'},
    {text: 'Ending: a smooth rollout. Less admin, and people still in charge.'}]},
  endMixed: {title: 'Month end', where: 'Department meeting', lines: [
    {who: 'dana', text: 'Urgent cases go out faster, but the false alerts are wearing people down.'},
    {who: 'you', text: 'It needs tuning before it saves us real time.'},
    {text: 'Ending: a bumpy rollout. It works, but needs tuning.'}]},
  endPoor: {title: 'Month end', where: 'Department meeting', lines: [
    {who: 'dana', text: 'Thirty false alerts a day. People stopped reading them, and a real one sat for hours.'},
    {who: 'you', text: 'I traded my admin work for a bigger problem.'},
    {text: 'Ending: alert fatigue. The agent has to be paused.'}]}
};
