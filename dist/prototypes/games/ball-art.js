/* 합치기 게임 공 그림
   ../../img/balls/<게임>.webp 는 단계 공 그림을 1단계부터 왼쪽에서 오른쪽으로 이은 한 줄 그림이다(칸 384px).
   그림을 불러오면 공 그림 위에 단계 이름표를 얹어 그리고, 아직 못 불러왔으면 false를 돌려
   게임이 원래대로 색 원과 글자를 그리게 한다. 단계 안내 줄의 점도 같은 그림으로 바꾼다. */
(function () {
  'use strict';
  const game = document.currentScript && document.currentScript.dataset.game;
  if (!game) return;
  const CELL = 384;
  const FONT = 'system-ui, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  const img = new Image();
  let ready = false;
  img.decoding = 'async';
  img.onload = () => { ready = true; watchLegend(); };
  img.src = '../../img/balls/' + game + '.webp';

  function fit(ctx, lines, size, maxW) {
    const step = size / 24;
    let fs = size;
    for (;;) {
      ctx.font = '800 ' + fs + 'px ' + FONT;
      const w = Math.max(...lines.map((t) => ctx.measureText(t).width));
      if (w <= maxW || fs <= size * 0.5) return { fs, w };
      fs -= step;
    }
  }

  function twoLines(name, lines) {
    if (Array.isArray(lines) && lines.length > 1) return lines;
    const sp = [...name.matchAll(/ /g)].map((m) => m.index);
    if (!sp.length) return null;
    const mid = sp.reduce((a, b) => (Math.abs(b - name.length / 2) < Math.abs(a - name.length / 2) ? b : a));
    return [name.slice(0, mid), name.slice(mid + 1)];
  }

  // 게임마다 캔버스 좌표 배율이 달라서(기술·가정은 고정 크기 상자를 줄여 그림) 화면 px 기준으로 글자 크기를 잡는다
  function cssScale(ctx) {
    const m = ctx.getTransform();
    const c = ctx.canvas;
    const k = Math.hypot(m.a, m.b) * (c.clientWidth && c.width ? c.clientWidth / c.width : 1);
    return k > 0 ? k : 1;
  }

  function label(ctx, x, y, r, name, splitLines) {
    const k = cssScale(ctx);
    const base = Math.max(12, Math.min(20, Math.round(r * k * 0.3))) / k;
    const maxW = r * 1.7;
    let lines = [name];
    let f = fit(ctx, lines, base, maxW);
    const two = f.fs < base * 0.8 ? twoLines(name, splitLines) : null;
    if (two) { lines = two; f = fit(ctx, lines, base, maxW); }
    const lh = f.fs * 1.2;
    const padX = f.fs * 0.55;
    const padY = f.fs * 0.22;
    const h = lh * lines.length + padY * 2;
    const w = f.w + padX * 2;
    const bottom = y + r * 0.9;
    const top = bottom - h;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - w / 2, top, w, h, Math.min(h / 2, f.fs));
    else ctx.rect(x - w / 2, top, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.fill();
    ctx.lineWidth = 1 / cssScale(ctx);
    ctx.strokeStyle = 'rgba(16,37,56,0.22)';
    ctx.stroke();
    ctx.fillStyle = '#102538';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((t, i) => ctx.fillText(t, x, top + padY + lh * i + lh / 2 + 1));
  }

  function draw(ctx, x, y, r, idx, alpha, name, lines) {
    if (!ready || !(r > 0) || idx < 0 || (idx + 1) * CELL > img.naturalWidth) return false;
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.drawImage(img, idx * CELL, 0, CELL, CELL, x - r, y - r, r * 2, r * 2);
    if (name) label(ctx, x, y, r, String(name), lines);
    ctx.restore();
    return true;
  }

  // 단계 안내 줄의 점: 그림이 들어간 작은 공으로 바꾸고, 줄이 다시 그려져도 따라 바꾼다
  function paintLegend(root) {
    const dots = root.querySelectorAll('.dot, .leg-dot, .legend-dot, .step-dot, .step-ball');
    const n = Math.round(img.naturalWidth / CELL);
    if (dots.length !== n) return;
    dots.forEach((el, i) => {
      if (el.dataset.ballArt) return;
      el.dataset.ballArt = '1';
      const size = 26 + Math.round((i * 12) / Math.max(1, n - 1));
      el.style.width = size + 'px';
      el.style.height = size + 'px';
      el.style.border = '0';
      el.style.borderRadius = '50%';
      el.style.flexShrink = '0';
      el.style.background = 'url("' + img.src + '") ' + (n > 1 ? (i * 100) / (n - 1) : 0) + '% 0 / ' + n * 100 + '% 100% no-repeat';
    });
  }
  function watchLegend() {
    const root = document.getElementById('legend');
    if (!root) return;
    paintLegend(root);
    new MutationObserver(() => paintLegend(root)).observe(root, { childList: true, subtree: true });
  }

  window.BallArt = { draw };
})();
