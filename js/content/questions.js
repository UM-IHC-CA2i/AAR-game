/* Recharge questions: when Compute runs low, a recharge round shows 4 of these as swipe cards
   (the question plus either the right answer or a wrong one). Shape: {q, options: [right, wrong...], why}. The first option is right. */
ML.content.questions = [
  {q: 'What is a pneumothorax?', options: ['Air between the lung and the chest wall, so the lung partly collapses', 'Fluid inside the lung', 'A broken rib'], why: 'Air leaks into the space around the lung and the lung partly collapses.'},
  {q: 'In this game, what is a "label"?', options: ['The correct answer attached to each film', 'The name printed on the film', 'The scanner brand'], why: 'The model learns by comparing its guess to the label.'},
  {q: 'Sensitivity means...', options: ['Of all real cases, the share the model catches', 'Of all flagged cases, the share that are real', 'How fast the model runs'], why: 'High sensitivity means few misses.'},
  {q: 'Precision means...', options: ['Of all flagged cases, the share that are real', 'Of all real cases, the share the model catches', 'How sure the model feels'], why: 'High precision means few false alarms among the flagged cases.'},
  {q: 'Overfitting is when a model...', options: ['Memorizes the training films and does worse on new ones', 'Is too small to learn', 'Runs out of Compute'], why: 'It looks great on films it has seen and worse on new ones.'},
  {q: 'Why test at a second hospital?', options: ['Different machines and patients show hidden problems', 'It is required by law', 'To get more training data'], why: 'A model that only works at home is not ready.'},
  {q: 'PHI stands for...', options: ['Protected health information', 'Primary hospital image', 'Patient history index'], why: 'Names, dates and record numbers that identify a patient must be removed.'},
  {q: 'Raising the cutoff usually...', options: ['Gives fewer false alarms but more misses', 'Gives more catches and fewer misses', 'Changes nothing'], why: 'A higher bar flags fewer films, so you trade misses for fewer false alarms.'},
  {q: 'Data leakage is when...', options: ['Test films are too similar to training films, such as the same patient', 'Films are lost', 'PHI is shared'], why: 'Leakage makes test scores look better than real life.'},
  {q: 'A model that learned "chest tube means pneumothorax" has learned a...', options: ['Shortcut', 'Guardrail', 'Label'], why: 'It found an easy clue that is not the disease itself.'},
  {q: 'An agent is...', options: ['A program that works toward a goal step by step and uses tools', 'A person who sells software', 'A type of X-ray'], why: 'Here, the agent uses your model as one of its tools.'},
  {q: 'Why give an agent only the access it needs?', options: ['So a mistake stays small', 'To make it faster', 'To save Compute'], why: 'This is called least access (least privilege).'},
  {q: 'A calibrated score of 0.8 means...', options: ['About 8 in 10 such films really are positive', 'The model is 80% finished', 'The film is 80% lung'], why: 'Calibration makes scores match real chances.'},
  {q: 'A false positive is...', options: ['A healthy film flagged as sick', 'A sick film the model missed', 'A film with no label'], why: 'False positives are false alarms.'},
  {q: 'Why add edits like small rotations during training?', options: ['So the model handles real-world variety', 'To hide PHI', 'To make files smaller'], why: 'Real patients are tilted and machines vary.'}
];
