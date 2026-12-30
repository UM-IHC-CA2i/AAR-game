/* Paint the collapse: paint the collapsed area on a stand-in film; scored by overlap with the expert mask (Dice).
   task: {levels: [{ptx: {lung, kind}, pass, c: chart, secs}]} */
ML.tasks.paint = {
  run(ctx) {
    const t = ctx.task, kit = ML.kit;
    kit.rounds(ctx, (n, api) => {
      const L = t.levels[n - 1], fn = kit.ptxFn(L.ptx), paint = new Uint8Array(100 * 120), area = api.area;
      let erase = false, down = false, done = false;
      area.innerHTML = `<div class="rg-scroll">${kit.chart(L.c)}<div class="rg-film paint" id="rg-fw" style="width:74%">${kit.cxr({ptx: L.ptx})}<canvas width="300" height="360"></canvas></div>
        <div class="rg-cap">Stand-in drawing, not a real X-ray</div><div class="rg-seg" id="rg-tools"><button class="on" data-m="p">Paint</button><button data-m="e">Erase</button><button data-m="c">Clear</button></div></div>`;
      const fw = api.$('#rg-fw'), cv = fw.querySelector('canvas'), cx = cv.getContext('2d');
      fw.style.touchAction = 'none';
      const redraw = () => { cx.clearRect(0, 0, 300, 360); cx.fillStyle = 'rgba(80,160,255,.55)'; for (let y = 0; y < 120; y++) for (let x = 0; x < 100; x++) if (paint[y * 100 + x]) cx.fillRect(x * 3, y * 3, 3, 3); };
      const brush = (u, v) => { const r = 4; for (let y = Math.floor(v - r); y <= v + r; y++) for (let x = Math.floor(u - r); x <= u + r; x++) if (x >= 0 && y >= 0 && x < 100 && y < 120 && (x + .5 - u) ** 2 + (y + .5 - v) ** 2 <= r * r) paint[y * 100 + x] = erase ? 0 : 1; redraw(); };
      fw.addEventListener('pointerdown', e => { if (done) return; down = true; try { fw.setPointerCapture(e.pointerId); } catch (er) {} brush(...kit.unitsAt(fw, e)); });
      fw.addEventListener('pointermove', e => { if (down && !done) brush(...kit.unitsAt(fw, e)); });
      fw.addEventListener('pointerup', () => { down = false; });
      api.$('#rg-tools').onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.m === 'c') { paint.fill(0); redraw(); return; }
        erase = b.dataset.m === 'e';
        api.$('#rg-tools').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      };
      const check = () => {
        if (done) return; done = true;
        let a = 0, b = 0, both = 0;
        for (let y = 0; y < 120; y++) for (let x = 0; x < 100; x++) { const tr = fn(x + .5, y + .5), p = paint[y * 100 + x]; if (tr) a++; if (p) b++; if (tr && p) both++; }
        const dice = a + b ? 2 * both / (a + b) : 0, pct = Math.round(dice * 100);
        cx.strokeStyle = '#4fe08f'; cx.lineWidth = 2; cx.beginPath();
        for (let y = 0; y < 120; y++) for (let x = 0; x < 100; x++) if (fn(x + .5, y + .5) && (!fn(x - .5, y + .5) || !fn(x + 1.5, y + .5) || !fn(x + .5, y - .5) || !fn(x + .5, y + 1.5))) cx.rect(x * 3, y * 3, 3, 3);
        cx.stroke();
        api.foot([]);
        const tip = b > a * 1.6 ? 'You painted well past the collapse; extra paint counts against you.' : b < a * .5 ? 'You covered only part of the collapse.' : '';
        setTimeout(() => api.end(dice >= L.pass, `<p>Your overlap (Dice): <b>${pct}%</b>. Needed ${Math.round(L.pass * 100)}%.</p><p class="small">Green outline = expert mask. ${tip}</p>`, tip || 'Paint only the dark area beyond the lung edge.'), 1300);
      };
      api.foot([['Check', check]]);
      api.timer(L.secs || 45, check);
    });
  }
};
