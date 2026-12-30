/* Research Fellow: a model for a research study. Only the opening and endings live here;
   Acts 1-4 are shared (story/shared.js). Line: {who, text, img, when, unless}; see shared.js. */
ML.content.story.res = {
  app: 'Lab chat', // chat app name shown in the story header
  you: {skin: '#c68a64', hair: '#2a1e18', style: 'long', top: '#3a7d5c'}, // your head (chat, comic, map token)
  cast: {
    lin: {name: 'Dr. Lin', role: 'Your lab head', look: {skin: '#e8c4a0', hair: '#202020', style: 'bun', top: '#ffffff', trim: '#3a7d5c'}}
  },
  open: {title: 'A new study', time: 'Monday', where: 'Imaging lab', lines: [
    {text: 'You are a research fellow. Your lab is starting a study on collapsed lungs (pneumothorax).'},
    {who: 'lin', mood: 'w', text: 'We need hundreds of cases from the archive. Picking them by hand would take months.'},
    {reply: [
      {text: 'How many cases do we need?', then: {who: 'lin', text: 'About 600. By hand, that is months of scrolling through old films.'}},
      {text: 'What makes a case wrong?', then: {who: 'lin', mood: 'w', text: 'A film labeled as a collapsed lung that is not one. Enough of those and the study conclusions are wrong.'}}]},
    {who: 'you', text: 'Then I will build a model to find them, and a study agent to collect them.'},
    {who: 'lin', mood: 'w', text: 'Just remember: every wrong case in the study weakens the result.'},
    {who: 'lin', mood: 'h', text: 'Jordan and Priya are in the Model Lab today. They can help.'}]},
  brief: {title: 'Find cases for the study', img: 'grid of archive chest X-rays, a few marked for the study',
    problem: 'Hundreds of study cases are hidden in years of archive films. Picking them by hand would take months.',
    agent: 'A program that takes steps on its own. Yours searches the archive and adds likely cases to the study list. You check the list.',
    good: 'Few wrong cases in the study. Missing a few is fine.'},
  walkText: ['Monday, early. The research wing is still empty.', 'Down the east hallway, past the imaging lab, a door you have only seen on the floor plan.', null, 'You made it. Welcome to the Model Lab. The archive login is ready.'],
  endGood: {title: 'Results', where: 'Lab meeting', lines: [
    {who: 'lin', text: 'Clean case list, tested at two hospitals. Reviewers will trust these numbers.'},
    {who: 'you', text: 'The careful choices made the study, not the speed.'},
    {text: 'Ending: a solid study. Careful choices made the numbers trustworthy.'}]},
  endMixed: {title: 'Results', where: 'Lab meeting', lines: [
    {who: 'lin', text: 'Usable, but we will have to list some weak spots in the methods.'},
    {who: 'you', text: 'Next time I check more before the agent adds cases.'},
    {text: 'Ending: a mixed study. It can go on, with caveats.'}]},
  endPoor: {title: 'Results', where: 'Lab meeting', lines: [
    {who: 'lin', text: 'A third of these cases have chest tubes and no collapse. We have to rebuild the list.'},
    {who: 'you', text: 'The model learned the shortcut, and the agent filled the study with it.'},
    {text: 'Ending: a rough study. Shortcuts spoiled the results.'}]}
};
