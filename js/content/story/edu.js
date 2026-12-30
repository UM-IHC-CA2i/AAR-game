/* Educator: a model to help teach students (medical students and residents). Only the opening and
   endings live here; Acts 1-4 are shared (story/shared.js). Line: {who, text, img, when, unless}; see shared.js. */
ML.content.story.edu = {
  app: 'Teaching team', // chat app name shown in the story header
  you: {skin: '#f0c8a0', hair: '#6b4a2e', style: 'bun', top: '#b0473c'}, // your head (chat, comic, map token)
  cast: {
    hale: {name: 'Dr. Hale', role: 'Program director', look: {skin: '#c99572', hair: '#9aa0a6', style: 'short', top: '#5b4b8a'}}
  },
  open: {title: 'Teaching plans', time: 'Wednesday', where: 'Education office', lines: [
    {text: 'You teach radiology to medical students and residents. They need to learn to spot a collapsed lung (pneumothorax).'},
    {who: 'hale', mood: 'w', text: 'Our teaching file is small and old. Students keep seeing the same five cases.'},
    {reply: [
      {text: 'Why only five cases?', then: {who: 'hale', mood: 'w', text: 'Clear, well-labeled examples are hard to find. Nobody has time to dig through the archive.'}},
      {text: 'What do students miss?', then: {who: 'hale', text: 'Small collapses. The edge of the lung is a thin white line, easy to miss.'}}]},
    {who: 'you', text: 'Then I will build a model that finds clear examples in the archive, and a teaching-file agent that turns them into quiz questions.'},
    {who: 'hale', mood: 'w', text: 'Make sure every answer is right. Students learn whatever we show them.'},
    {who: 'hale', mood: 'h', text: 'Jordan and Priya are in the Model Lab today. They can help.'}]},
  brief: {title: 'Build a better teaching file', img: 'teaching-file page: a clear pneumothorax with the lung edge traced',
    problem: 'The teaching file is small and old. Students see the same five cases.',
    agent: 'A program that takes steps on its own. Yours pulls clear examples from the archive and writes quiz questions. You approve each one.',
    good: 'Only textbook-clear cases, with correct answers.'},
  walkText: ['Between lectures. The hospital hums along.', 'Down the east hallway, past the lecture hall, a door you have walked past a hundred times.', null, 'You made it. Welcome to the Model Lab. I hear you want new teaching cases.'],
  endGood: {title: 'Teaching day', where: 'Classroom', lines: [
    {who: 'hale', text: 'The students loved the new cases. Every one was clear and correct.'},
    {who: 'you', text: 'Careful choices made good teaching material.'},
    {text: 'Ending: a great class. The model helped you teach, and you checked what it taught.'}]},
  endMixed: {title: 'Teaching day', where: 'Classroom', lines: [
    {who: 'hale', text: 'Good quiz, but one answer confused people. We fixed it in discussion.'},
    {who: 'you', text: 'Next time I review every case before it reaches students.'},
    {text: 'Ending: a mixed class. Most of it landed.'}]},
  endPoor: {title: 'Teaching day', where: 'Classroom', lines: [
    {who: 'hale', text: 'Students now think a chest tube means a collapsed lung. We have to unteach that.'},
    {who: 'you', text: 'The model learned a shortcut, and we taught it to the students.'},
    {text: 'Ending: a rough class. Shortcuts taught the wrong lesson.'}]}
};
