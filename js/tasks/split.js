/* Split the data: drag (or tap, then tap a box) each film card into Train, Validate or Test. One patient, one box.
   task: {levels: [{need: [train, val, test], hb, films: [[patient, age/sex, note, fromHospitalB]]}]} */
ML.tasks.split = {
  run(ctx) {
    const t = ctx.task, names = ['Train', 'Validate', 'Test'];
    ML.kit.rounds(ctx, (n, api) => {
      const L = t.levels[n - 1], area = api.area;
      let picked = null, misses = 0;
      area.innerHTML = `<div class="rg-scroll"><p class="small">Rule: one patient, one box.${L.hb ? ' Dashed cards are from Hospital B: they go in Test only.' : ''}</p><div class="rg-tray" id="rg-tray"></div>
        <div class="rg-boxes">${names.map((b, i) => `<div class="rg-box" data-b="${i}"><h4>${b} <span>0/${L.need[i]}</span></h4></div>`).join('')}</div><p class="small" id="rg-msg" aria-live="polite"></p></div>`;
      const tray = api.$('#rg-tray'), boxes = [...area.querySelectorAll('.rg-box')];
      const count = () => boxes.forEach((b, i) => { b.querySelector('span').textContent = `${b.querySelectorAll('.rg-pc').length}/${L.need[i]}`; });
      const drop = (card, box) => { (box || tray).appendChild(card); card.classList.remove('pick'); picked = null; count(); ML.fx.play('tap'); };
      const under = (ev, tray) => document.elementsFromPoint(ev.clientX, ev.clientY).find(x => x.classList && (x.classList.contains('rg-box') || (tray && x.id === 'rg-tray')));
      ML.shuffle(L.films).forEach(f => {
        const c = ML.kit.h('div', 'rg-pc' + (f[3] ? ' hb' : ''), `<b>Pt ${f[0]}</b><br>${f[1]} · ${f[2]}`);
        c.dataset.p = f[0]; c.dataset.hb = f[3] ? 1 : '';
        tray.appendChild(c);
        let g = null;
        c.addEventListener('pointerdown', e => {
          const sx = e.clientX, sy = e.clientY;
          try { c.setPointerCapture(e.pointerId); } catch (er) {}
          const mv = ev => {
            if (!g && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) { g = c.cloneNode(true); g.classList.add('ghost'); g.style.width = c.offsetWidth + 'px'; document.body.appendChild(g); }
            if (g) { g.style.left = (ev.clientX - 30) + 'px'; g.style.top = (ev.clientY - 20) + 'px'; const tg = under(ev); boxes.forEach(b => b.classList.toggle('over', b === tg)); }
          };
          const up = ev => {
            c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up);
            boxes.forEach(b => b.classList.remove('over'));
            if (g) { const tg = under(ev, true); g.remove(); g = null; if (tg) drop(c, tg.id === 'rg-tray' ? null : tg); }
            else { if (picked) picked.classList.remove('pick'); picked = picked === c ? null : c; if (picked) c.classList.add('pick'); }
          };
          c.addEventListener('pointermove', mv); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
        });
      });
      boxes.forEach(b => b.addEventListener('click', e => { if (picked && !e.target.closest('.rg-pc')) drop(picked, b); }));
      tray.addEventListener('click', e => { if (picked && !e.target.closest('.rg-pc')) drop(picked, null); });
      api.on(() => document.querySelectorAll('.rg-pc.ghost').forEach(g => g.remove()));
      api.foot([['Check', () => {
        const errs = [], home = {};
        if (tray.querySelector('.rg-pc')) errs.push('Some films are still in the tray.');
        boxes.forEach((b, i) => {
          const cs = [...b.querySelectorAll('.rg-pc')];
          if (cs.length !== L.need[i]) errs.push(`${names[i]} needs ${L.need[i]}, has ${cs.length}.`);
          cs.forEach(c => { (home[c.dataset.p] = home[c.dataset.p] || new Set()).add(i); if (c.dataset.hb && i !== 2) errs.push(`Hospital B film in ${names[i]}.`); });
        });
        Object.entries(home).forEach(([p, s]) => { if (s.size > 1) errs.push(`Patient ${p} is in more than one box: leakage.`); });
        const u = [...new Set(errs)];
        if (!u.length) return api.end(true, '<p>Clean split: every patient sits in one box.</p>');
        if (++misses >= 2) return api.end(false, '<p>' + u.join('<br>') + '</p>', 'Split by patient: the same patient in two sets is leakage.');
        api.$('#rg-msg').innerHTML = '<span class="no">Not yet:</span> ' + u[0] + ' One more check left.';
        ML.fx.play('bump');
      }]]);
      api.timer(L.secs || 75, () => api.end(false, '<p>Time ran out before a clean split.</p>', 'Split by patient, not by film.'));
    });
  }
};
