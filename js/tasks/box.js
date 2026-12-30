/* Box it: drag a box around the collapsed lung on a full-size film. Scored by overlap with the expert box
   (intersection over union, IoU). Later films are smaller and fainter. task: {rounds, secs} */
ML.tasks.box = {
  run(ctx) {
    const t = ctx.task, N = t.rounds || 4;
    let round = 0, right = 0, busy = false, tgt = null, over = false;
    const misses = [];
    const root = ML.kit.stage(ctx, `<div class="bx-film" id="bx-film"><div id="bx-img"></div><i class="bx-box you" id="bx-you"></i><i class="bx-box exp" id="bx-exp"></i>
        <span class="wn-axis s">Stand-in drawing</span></div>
      <p class="sw-why" id="bx-msg" aria-live="polite">Drag from one corner to the other to box the dark air pocket.</p>`);
    const film = ML.$('bx-film'), you = ML.$('bx-you'), exp = ML.$('bx-exp'), msg = ML.$('bx-msg');
    // Film coordinates (0-200, 0-220) to and from screen pixels. The SVG keeps its aspect ratio, centered.
    const geo = () => { const r = film.getBoundingClientRect(), s = Math.min(r.width / 200, r.height / 220); return {r, s, ox: (r.width - 200 * s) / 2, oy: (r.height - 220 * s) / 2}; };
    const place = (el, b) => { const g = geo(); Object.assign(el.style, {left: g.ox + b[0] * g.s + 'px', top: g.oy + b[1] * g.s + 'px', width: (b[2] - b[0]) * g.s + 'px', height: (b[3] - b[1]) * g.s + 'px'}); };
    const setup = () => {
      const o = {air: Math.random() < .5 ? 'l' : 'r', big: round < 2 ? Math.random() < .6 : false, faint: Math.min(.75, round * .22)};
      const a = ML.kit.air(o), cx = ML.kit.LUNG[o.air];
      tgt = [Math.max(a.cx - a.rx, cx - 36), Math.max(a.cy - a.ry, 40), Math.min(a.cx + a.rx, cx + 36), Math.min(a.cy + a.ry, 200)];
      ML.$('bx-img').innerHTML = ML.kit.film(o);
      you.style.opacity = 0; exp.style.opacity = 0; busy = false;
      ML.kit.info(`Film ${round + 1} / ${N}`);
    };
    let p0 = null, box = null;
    const pt = e => { const g = geo(); return [(e.clientX - g.r.left - g.ox) / g.s, (e.clientY - g.r.top - g.oy) / g.s]; };
    ML.kit.drag(film, {
      start: e => { if (busy || over) return; p0 = pt(e); box = null; you.style.opacity = 1; you.className = 'bx-box you'; place(you, [...p0, ...p0]); },
      move: (dx, dy, e) => { if (!p0) return; const p = pt(e); box = [Math.min(p0[0], p[0]), Math.min(p0[1], p[1]), Math.max(p0[0], p[0]), Math.max(p0[1], p[1])]; place(you, box); },
      end: () => { if (!p0) return; p0 = null; if (box && box[2] - box[0] > 6 && box[3] - box[1] > 6) judge(box); else you.style.opacity = 0; }
    });
    const area = b => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
    const judge = b => {
      busy = true;
      const inter = area([Math.max(b[0], tgt[0]), Math.max(b[1], tgt[1]), Math.min(b[2], tgt[2]), Math.min(b[3], tgt[3])]);
      const iou = inter / (area(b) + area(tgt) - inter), ok = iou >= .45;
      place(exp, tgt); exp.style.opacity = 1; you.classList.add(ok ? 'ok' : 'no');
      const pct = Math.round(iou * 100);
      if (ok) { right++; ML.fx.play('coin'); ML.kit.pop(root, pct + '% overlap', 'g'); msg.textContent = 'Close to the expert box (dashed).'; }
      else {
        ML.fx.play('bump'); ML.kit.pop(root, pct + '% overlap', 'r');
        const m = area(b) > area(tgt) * 2.2 ? 'Too big: a loose box teaches the model that the whole lung is the finding.' : inter < area(tgt) * .4 ? 'Off target: the box missed most of the air pocket.' : 'Too tight: part of the finding is outside the box.';
        msg.textContent = m; misses.push(m);
      }
      setTimeout(() => { if (!ML.kit.alive(root) || over) return; if (++round >= N) return end(); setup(); }, 1500);
    };
    const end = () => { over = true; stop(); ML.kit.result(ctx, {right, total: N, misses}); };
    const stop = ML.kit.timer(root, t.secs || 40, () => { if (over) return; misses.push('Out of time. Experts draw thousands of these boxes, which is why detection labels are costly.'); end(); });
    setup();
  }
};
