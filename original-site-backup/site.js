(() => {
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile menu */
  const menuBtn = document.getElementById('menuBtn');
  const nav = document.getElementById('nav');
  const setMenu = open => { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* Single-line diagram draws itself once */
  const sld = document.querySelector('.sld');
  if (sld) {
    sld.querySelectorAll('.d').forEach((el, i) => el.style.setProperty('--o', i));
    requestAnimationFrame(() => requestAnimationFrame(() => sld.classList.add('drawn')));
  }

  /* Panel schedule rows */
  const rows = [...document.querySelectorAll('.row')];
  const setRow = (row, open) => {
    const btn = row.querySelector('button.row-btn');
    const panel = row.querySelector('.row-panel');
    if (!btn || !panel) return;
    btn.setAttribute('aria-expanded', open);
    panel.hidden = !open;
  };
  rows.forEach(row => {
    const btn = row.querySelector('button.row-btn');
    if (btn) btn.addEventListener('click', () => setRow(row, btn.getAttribute('aria-expanded') !== 'true'));
  });

  /* Diagram branch -> open matching circuit */
  document.querySelectorAll('.sld-br a').forEach(a => a.addEventListener('click', e => {
    const row = document.getElementById('ckt-' + a.dataset.ckt);
    if (!row) return;
    e.preventDefault();
    setRow(row, true);
    row.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    row.classList.add('flash');
    setTimeout(() => row.classList.remove('flash'), 1400);
    const btn = row.querySelector('button.row-btn');
    if (btn) btn.focus({ preventScroll: true });
  }));

  /* "Ask about" links preselect the work type */
  const svc = document.getElementById('woService');
  document.querySelectorAll('[data-service]').forEach(a => a.addEventListener('click', () => {
    if (svc) svc.value = a.dataset.service;
  }));

  /* Video player */
  const wrap = document.getElementById('vid');
  const v = document.getElementById('vidEl');
  if (wrap && v) {
    const btn = document.getElementById('vidBtn');
    const track = document.getElementById('vidTrack');
    const fill = document.getElementById('vidFill');
    const time = document.getElementById('vidTime');
    const big = document.getElementById('vidBig');
    const fs = document.getElementById('vidFs');
    let preview = false;
    const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const sync = () => {
      wrap.classList.toggle('playing', !v.paused && !preview);
      btn.setAttribute('aria-label', (v.paused || preview) ? 'Play video' : 'Pause video');
    };
    const toggle = () => { if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause(); };
    const start = () => { preview = false; wrap.classList.add('started'); const p = v.play(); if (p && p.catch) p.catch(() => {}); sync(); };
    const press = () => { if (!wrap.classList.contains('started')) start(); else toggle(); };
    btn.addEventListener('click', press);
    big.addEventListener('click', start);
    v.addEventListener('click', press);
    if (matchMedia('(pointer: fine)').matches && !reduce) {
      v.addEventListener('pointerenter', () => { if (wrap.classList.contains('started')) return; preview = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); });
      v.addEventListener('pointerleave', () => { if (!preview) return; preview = false; v.pause(); v.currentTime = 0; });
    }
    fs.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (wrap.requestFullscreen) wrap.requestFullscreen();
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    });
    v.addEventListener('play', sync);
    v.addEventListener('pause', sync);
    const tick = () => {
      const pct = v.duration ? (v.currentTime / v.duration) * 100 : 0;
      fill.style.width = pct + '%';
      track.setAttribute('aria-valuenow', Math.round(pct));
      time.textContent = fmt(v.currentTime) + ' / ' + fmt(v.duration);
    };
    v.addEventListener('timeupdate', tick);
    v.addEventListener('loadedmetadata', tick);
    const seek = e => {
      const r = track.getBoundingClientRect();
      const x = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
      if (v.duration) { v.currentTime = x * v.duration; tick(); }
    };
    let drag = false;
    track.addEventListener('pointerdown', e => { drag = true; track.setPointerCapture(e.pointerId); seek(e); });
    track.addEventListener('pointermove', e => { if (drag) seek(e); });
    track.addEventListener('pointerup', () => { drag = false; });
    track.addEventListener('keydown', e => {
      if (!v.duration) return;
      if (e.key === 'ArrowRight') { v.currentTime = Math.min(v.duration, v.currentTime + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { v.currentTime = Math.max(0, v.currentTime - 1); e.preventDefault(); }
      if (e.key === ' ' || e.key === 'Enter') { press(); e.preventDefault(); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting && !v.paused) v.pause(); }), { threshold: 0.2 }).observe(wrap);
    }
  }

  /* Looping background video band */
  const bv = document.getElementById('bandVid');
  const bt = document.getElementById('bandToggle');
  if (bv && bt) {
    if (reduce) { bv.pause(); bt.hidden = true; }
    else { bv.muted = true; const p = bv.play(); if (p && p.catch) p.catch(() => {}); }
    bt.addEventListener('click', () => {
      if (bv.paused) { bv.play(); bt.classList.remove('paused'); bt.setAttribute('aria-label', 'Pause background video'); }
      else { bv.pause(); bt.classList.add('paused'); bt.setAttribute('aria-label', 'Play background video'); }
    });
  }

  /* Work order */
  const d = new Date();
  const woNo = document.getElementById('woNo');
  if (woNo) woNo.textContent = 'No. ' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + String(Math.floor(Math.random() * 900) + 100);
  const form = document.getElementById('woForm');
  const err = document.getElementById('woErr');
  if (form) {
    form.addEventListener('input', e => { e.target.closest('.f') && e.target.closest('.f').classList.remove('bad'); err.textContent = ''; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const via = (e.submitter && e.submitter.dataset.via) || 'sms';
      const missing = ['name', 'phone'].filter(n => !form[n].value.trim());
      missing.forEach(n => form[n].closest('.f').classList.add('bad'));
      if (missing.length) {
        err.textContent = 'Add your ' + missing.join(' and ') + ' so we can get back to you.';
        form[missing[0]].focus();
        return;
      }
      const lines = [
        'Work order ' + (woNo ? woNo.textContent : ''),
        'Name: ' + form.name.value.trim(),
        'Phone: ' + form.phone.value.trim(),
        'Work: ' + form.service.value,
        form.where.value.trim() ? 'Location: ' + form.where.value.trim() : '',
        form.details.value.trim()
      ].filter(Boolean);
      const body = encodeURIComponent(lines.join('\n'));
      if (via === 'email') window.location.href = 'mailto:gridhavenetc@gmail.com?subject=' + encodeURIComponent('Free quote request: ' + form.service.value) + '&body=' + body;
      else window.location.href = 'sms:+16043680334?&body=' + body;
    });
  }

  const yr = document.getElementById('yr');
  if (yr) yr.textContent = d.getFullYear();
})();