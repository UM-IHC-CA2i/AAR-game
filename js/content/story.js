/* Story rules shared by every job. Each job's lines are in js/content/story/<job>.js.
   The ending depends on safe calls only (never luck or Compute):
   - safeFlags: story choices that set a "safe" flag (the flag names used in the job files)
   - safePicks: build stops whose pick counts as safe [stop id, test on the option index]
   endings: checked top to bottom; the first with min <= safe calls wins. Ids match the ending scenes. */
ML.content.story = {};
ML.content.storyRules = {
  safeFlags: ['checked', 'careful', 'tested', 'human'],
  safePicks: [
    ['boss', i => i === 1],   // retrained without the chest-tube shortcut
    ['thr', i => i === 1],    // calibrated before setting the cutoff
    ['tool', i => i !== 2]    // a person still decides or signs off
  ],
  endings: [{id: 'endGood', min: 5}, {id: 'endMixed', min: 3}, {id: 'endPoor', min: 0}]
};
