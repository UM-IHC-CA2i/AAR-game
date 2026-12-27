/* Game-wide settings. Change numbers here, not in the engine. */
ML.content.config = {
  title: 'Model Lab',
  eyebrow: 'Day 3 workshop',
  pitch: 'Build a program that spots a collapsed lung on chest X-rays. Test it, tune it, then hand it to an agent that puts it to work.',

  // Cache tag added to theme CSS swaps. Bump it (and the ?v= tags in index.html) after CSS/JS changes.
  ver: '20261217e',

  // Review toolbar above the phone (desktop only). Off unless the page is opened with ?dev=1.
  dev: /[?&]dev=1/.test(location.search),

  // Looks: a skin (css) plus its own home and map layout (js/layouts/<layout>.js).
  // Rooms, sheets, scoring and the map graph are shared. The first is the default (Arcade, chosen 2026-12-17).
  // Pick in Settings, the dev toolbar, or the URL: ?look=arcade
  // font: optional Google Fonts stylesheet. bar: phone status bar color.
  looks: [
    {id: 'arcade', name: 'B. Arcade', css: 'css/themes/arcade.css', layout: 'arcade', bar: '#131116',
      font: 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Bungee&display=swap'},
    {id: 'blueprint', name: 'A. Blueprint', css: 'css/themes/blueprint.css', layout: 'blueprint', bar: '#f5f8fc'},
    {id: 'fieldkit', name: 'C. Field Kit', css: 'css/themes/fieldkit.css', layout: 'fieldkit', bar: '#efe5d2',
      font: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap'}
  ],

  // Leaderboard. mode 'local' keeps scores on this device (preview). For the live board set
  // mode: 'http' and url to your endpoint; see the top of js/leaderboard.js for the JSON shape.
  leaderboard: {mode: 'local', url: '', event: 'day3-2026'},

  // Compute: the energy you spend to build. Never changes real model results.
  econ: {
    start: 50,
    taskWin: 10, taskLose: -5,          // regular mini-task
    quickRight: 4, quickWrong: -2,      // each card in a speed round
    cache: 15,
    hazardPass: 10, hazardFail: -10,    // a failed hazard also sends you back one row
    eventGood: 5, eventRisky: -5,
    recharge: 5                         // each right card in a recharge round (wrong cards cost nothing)
  }
};
