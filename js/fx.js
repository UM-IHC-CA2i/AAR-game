/* Sound and vibration. Blips are made with WebAudio (no audio files); the audio context
   is created on the first tap. Both follow Settings and fail silently when unsupported. */
(() => {
  let ac = null;
  const ctx = () => {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { ac = new A(); } catch (e) { return null; } }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  };
  // Notes: [frequency Hz, start s, length s]
  const SOUNDS = {
    tap: [[660, 0, .04]],
    win: [[523, 0, .09], [659, .08, .09], [784, .16, .16]],
    lose: [[330, 0, .12], [247, .11, .2]],
    coin: [[988, 0, .05], [1319, .05, .12]],
    bump: [[180, 0, .09]],
    open: [[523, 0, .07], [659, .06, .07], [784, .12, .07], [1047, .18, .22]]
  };
  const play = kind => {
    if (!ML.st.prefs.sound) return;
    const c = ctx(); if (!c) return;
    const t0 = c.currentTime + .01, vol = kind === 'tap' ? .03 : kind === 'coin' ? .04 : .06;
    SOUNDS[kind].forEach(([f, s, d]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = kind === 'lose' || kind === 'bump' ? 'triangle' : kind === 'coin' ? 'square' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + s);
      g.gain.linearRampToValueAtTime(vol, t0 + s + .01);
      g.gain.exponentialRampToValueAtTime(.0001, t0 + s + d);
      o.connect(g).connect(c.destination); o.start(t0 + s); o.stop(t0 + s + d + .02);
    });
  };
  const buzz = p => { if (ML.st.prefs.vib && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };
  ML.fx = {play, buzz, win: () => { play('win'); buzz(20); }, lose: () => { play('lose'); buzz([40, 50, 40]); }};
  // Soft tick on every game button.
  document.addEventListener('click', e => { if (e.target.closest('button')) play('tap'); });
})();
