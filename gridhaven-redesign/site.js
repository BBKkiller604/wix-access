(() => {
  const $ = id => document.getElementById(id);
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Phone menu */
  const btn = $('menuBtn'), nav = $('nav');
  const setMenu = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); } });

  /* Statement lights up word by word as it scrolls */
  const say = $('say'), words = [...say.querySelectorAll('span')];
  if (!reduce) {
    let queued = false;
    const draw = () => {
      queued = false;
      const r = say.getBoundingClientRect(), h = innerHeight;
      const p = Math.min(1, Math.max(0, (h * .5 - r.top) / (r.height - h * .7)));
      say.style.setProperty('--p', p);
      words.forEach((w, i) => w.classList.toggle('on', i / words.length < p * 1.15));
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    draw();
  }

  /* Background video */
  const bv = $('bandVid'), bb = $('bandBtn');
  const label = () => { bb.textContent = bv.paused ? 'Play video' : 'Pause video'; };
  const play = () => { const p = bv.play(); if (p) p.catch(label); };
  bv.addEventListener('play', label);
  bv.addEventListener('pause', label);
  if (reduce) { bv.autoplay = false; bv.pause(); } else play();
  label();
  bb.addEventListener('click', () => (bv.paused ? play() : bv.pause()));

  /* "Ask about" links choose the type of work */
  document.querySelectorAll('[data-service]').forEach(a => a.addEventListener('click', () => { $('woService').value = a.dataset.service; }));

  /* Quote request opens the visitor's own text or email app */
  const form = $('woForm'), msg = $('woErr');
  form.addEventListener('input', e => { e.target.closest('label').classList.remove('bad'); msg.textContent = ''; msg.className = 'wide'; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = form.elements, val = n => f[n].value.trim();
    const missing = ['name', 'phone'].filter(n => !val(n));
    ['name', 'phone'].forEach(n => { const bad = missing.includes(n); f[n].closest('label').classList.toggle('bad', bad); f[n].setAttribute('aria-invalid', bad); });
    if (missing.length) {
      msg.className = 'wide';
      msg.textContent = 'Add your ' + missing.join(' and ') + ' so we can get back to you.';
      f[missing[0]].focus();
      return;
    }
    const email = e.submitter && e.submitter.dataset.via === 'email';
    const body = encodeURIComponent(['Free quote request', 'Name: ' + val('name'), 'Phone: ' + val('phone'), 'Work: ' + val('service'),
      val('where') && 'Location: ' + val('where'), val('details')].filter(Boolean).join('\n'));
    msg.className = 'wide ok';
    msg.textContent = email ? 'Opening your email app. If nothing opens, write to gridhavenetc@gmail.com.' : 'Opening your messages. If nothing opens, text 604-368-0334.';
    location.href = email ? 'mailto:gridhavenetc@gmail.com?subject=' + encodeURIComponent('Free quote request: ' + val('service')) + '&body=' + body
      : 'sms:+16043680334?&body=' + body;
  });
  $('yr').textContent = new Date().getFullYear();
})();
