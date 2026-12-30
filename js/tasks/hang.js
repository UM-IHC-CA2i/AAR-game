/* Hang the films: tap films onto the lightbox in time order, using the chart's timeline. Films from another patient stay in the tray.
   task: {levels: [{c, films: [{f: cxr options, t: order index or null}], why, ask}]}. Two checks per round. */
ML.tasks.hang = {
  run(ctx) {
    const t = ctx.task, kit = ML.kit;
    kit.rounds(ctx, (n, api) => {
      const L = t.levels[n - 1], area = api.area, slots = L.films.filter(f => f.t != null).length, hung = [];
      let checks = 0;
      const films = ML.shuffle(L.films.map((f, k) => ({...f, k})));
      area.innerHTML = `<div class="rg-scroll">${kit.chart(L.c)}<p class="small">${L.ask}</p><div class="rg-light" id="rg-light" style="--n:${slots}"></div>
        <div class="eb">Tray</div><div class="rg-htray" id="rg-ht"></div><p class="small" id="rg-msg" aria-live="polite"></p></div>`;
      const light = api.$('#rg-light'), tray = api.$('#rg-ht');
      const card = f => `<button class="rg-hf" data-k="${f.k}">${kit.filmBox(f.f)}<span>${f.f.name || ''}</span></button>`;
      const draw = () => {
        light.innerHTML = Array.from({length: slots}, (_, i) => hung[i] ? `<div class="slot full"><i>${i + 1}</i>${card(hung[i])}</div>` : `<div class="slot"><i>${i + 1}</i><span>${i === 0 ? 'earliest' : i === slots - 1 ? 'latest' : ''}</span></div>`).join('');
        tray.innerHTML = films.filter(f => !hung.includes(f)).map(card).join('');
        api.status(`hung ${hung.length}/${slots}`);
      };
      draw();
      area.firstElementChild.addEventListener('click', e => {
        const b = e.target.closest('.rg-hf'); if (!b) return;
        const f = films.find(x => x.k === +b.dataset.k), at = hung.indexOf(f);
        if (at >= 0) hung.splice(at, 1); else if (hung.length < slots) hung.push(f); else return;
        ML.fx.play('tap'); draw();
      });
      api.foot([['Check', () => {
        const msg = api.$('#rg-msg');
        if (hung.length < slots) { msg.textContent = `Hang ${slots} films first.`; return; }
        const ok = hung.every((f, i) => f.t === i);
        if (ok) return api.end(true, `<p>Right order.</p><p>${L.why}</p>`);
        if (++checks >= 2) return api.end(false, `<p>Not the right order.</p><p>${L.why}</p>`, L.why);
        ML.fx.play('bump');
        msg.innerHTML = '<span class="no">Not yet.</span> ' + (hung.some(f => f.t == null) ? 'One of these films is not this patient. Check the name at the top.' : 'Match each film to a line of the history.') + ' One more check.';
      }]]);
      api.timer(L.secs || 60, () => api.end(false, `<p>Time ran out.</p><p>${L.why}</p>`, L.why));
    });
  }
};
