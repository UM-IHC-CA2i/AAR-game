/* Stand-in for any 'game' mini-task without its own file yet.
   A real task file follows the same shape:
     ML.tasks['task-id'] = { run(ctx) { ... draw into ML.sheet(...), then call ctx.done(gain, won) } };
   ctx: {task, region, done(gain, won), skip()}. Use ML.econ().taskWin / taskLose for gain. */
ML.tasks.placeholder = {
  run(ctx) {
    const t = ctx.task, e = ML.econ();
    ML.sheet(
      `<div class="eb">Mini-task &middot; about ${t.secs} s</div><h2>${ML.esc(t.name)}</h2><p>${ML.esc(t.blurb)}</p>` +
      ML.tag(ML.signed(e.taskWin) + ' if you win', 'g') + ML.tag(e.taskLose + ' if you lose', 'r') +
      ML.ph(t.name + ' (not built yet)') +
      `<div class="two">${ML.btn('Win', 'phWin')}${ML.btn('Lose', 'phLose', '', 'alt')}</div>` + ML.btn('Skip', 'phSkip', '', 'ghost'),
      ctx.region);
    ML.act.phWin = () => (ML.fx.win(), ctx.done(e.taskWin, true));
    ML.act.phLose = () => (ML.fx.lose(), ctx.done(e.taskLose, false));
    ML.act.phSkip = () => ctx.skip();
  }
};
