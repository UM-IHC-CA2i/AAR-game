/* Game-wide settings. Change numbers here, not in the engine. */
ML.content.config = {
  title: 'Model Lab',
  eyebrow: 'Day 3 workshop',
  pitch: 'Build a program that spots a collapsed lung on chest X-rays. Test it, tune it, then hand it to an agent that puts it to work.',

  // Cache tag added to theme CSS swaps. Bump it (and the ?v= tags in index.html) after CSS/JS changes.
  ver: '20261230g',

  // Review toolbar above the phone (desktop only). Off unless the page is opened with ?dev=1.
  dev: /[?&]dev=1/.test(location.search),

  // Base look: Arcade (css/themes/arcade.css + js/layouts/arcade.js) is always loaded.
  // The title screen uses it as is (theme 'arcade').
  // Themes: the player picks one on the select screen or in Settings (prefs.theme, separate from the job); it loads css/themes/<id>.css on top, which only changes colors, fonts and
  // textures (scoped under [data-theme=<id>]). Preview one with ?theme=edu or the dev toolbar.
  // name: shown in Settings. font: optional Google Fonts stylesheet. bar: phone status bar color.
  baseFont: 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Bungee&display=swap',
  themes: {
    arcade: {name: 'Arcade', bar: '#131116'},
    att: {name: 'Night Shift', css: 'css/themes/att.css', bar: '#0e1626'},
    res: {name: 'Lab Notebook', css: 'css/themes/res.css', bar: '#f7f6ef',
      font: 'https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&display=swap'},
    edu: {name: 'Slope Trail', css: 'css/themes/edu.css', bar: '#7fb3e6',
      font: 'https://fonts.googleapis.com/css2?family=Archivo+Black&display=swap'},
    mgr: {name: 'Control Room', css: 'css/themes/mgr.css', bar: '#15171a',
      font: 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;700&family=IBM+Plex+Mono:wght@500&display=swap'}
  },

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
