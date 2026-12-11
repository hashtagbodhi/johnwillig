(function () {
  var d = document, reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }
  function h(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* menu */
  var hd = $('.hd'), bg = $('.burger');
  if (bg) bg.addEventListener('click', function () { var o = hd.classList.toggle('is-open'); bg.setAttribute('aria-expanded', o); bg.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); d.documentElement.style.overflow = o ? 'hidden' : ''; });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hd && hd.classList.contains('is-open')) bg.click(); });
  window.addEventListener('resize', function () { if (window.innerWidth > 900 && hd && hd.classList.contains('is-open')) bg.click(); });
  /* numbers count up when they come into view */
  var nums = $$('[data-count]');
  if (nums.length && !reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (!en.isIntersecting) return; io.unobserve(en.target); var el = en.target, to = +el.getAttribute('data-count'), from = +(el.getAttribute('data-from') || 0), suf = el.getAttribute('data-suffix') || '', t0 = performance.now(), dur = 1500;
      (function tick(t) { var p = Math.min(1, (t - t0) / dur), q = 1 - Math.pow(1 - p, 4); el.innerHTML = Math.round(from + (to - from) * q) + (p === 1 && suf ? '<sup>' + suf + '</sup>' : ''); if (p < 1) requestAnimationFrame(tick); })(t0); }); }, { threshold: .4 });
    nums.forEach(function (el) { el.textContent = el.getAttribute('data-from') || '0'; io.observe(el); });
  }
  /* in-page nav marks the section in view */
  var subs = $$('.sub a');
  if (subs.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) subs.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('href') === '#' + en.target.id); }); }); }, { rootMargin: '-30% 0px -60% 0px' });
    subs.forEach(function (a) { var t = d.getElementById(a.getAttribute('href').slice(1)); if (t) so.observe(t); });
  }

  /* books: shelf, grid and spotlight share one data set */
  var src = $('#bookData'), bv = $('#bv');
  if (src && bv) (function () {
    var data = JSON.parse(src.textContent), root = d.documentElement.getAttribute('data-root') || '';
    var mock = $('.mock', bv), info = $('.bv__info', bv), cur = -1, order = data.map(function (_, i) { return i; }), ry = -24, rx = 4, last = null, lastEl = null;
    function cover(b) {
      return b.c ? '<span class="cv"><img src="' + root + 'assets/books/' + b.id + '.jpg" alt="" draggable="false"></span>'
        : '<span class="cv cv--type" style="--sp:' + b.sp + ';--ink:' + b.ink + ';color:' + b.ink + '"><i></i><b class="cv__t" style="font-size:calc(var(--cw)*' + Math.min(.118, 1.5 / Math.max.apply(null, b.t.split(/\s+/).map(function (w) { return w.length; }))).toFixed(3) + ')">' + h(b.t) + '</b><span class="cv__s">' + h(b.s || '') + '</span><span class="cv__a">' + h(b.a) + '</span><span class="cv__m"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 22h30M6 34h22M6 46h14" fill="none" stroke="currentColor" stroke-width="5"/><g transform="rotate(35 44 34)"><path d="M38 6h12v32H38z" fill="currentColor"/><path d="M38 41h12l-6 16z" fill="currentColor"/></g></svg></span></span>';
    }
    function lum(c) { c = String(c || '').replace('#', ''); if (c.length === 3) c = c.replace(/./g, '$&$&'); var n = parseInt(c, 16); if (isNaN(n)) return 0; var f = function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(n >> 16 & 255) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); }
    function light() {
      var a = ry * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), lx = -.54, lz = .84, w = mock.offsetWidth || 300, t = parseFloat(mock.style.getPropertyValue('--t')) || 40;
      var sh = function (nx, nz, max) { return (Math.max(0, Math.min(1, 1 - (nx * lx + nz * lz))) * max).toFixed(3); };
      mock.style.setProperty('--sf', sh(s, c, .36)); mock.style.setProperty('--sb', sh(-s, -c, .5));
      mock.style.setProperty('--ss', sh(-c, s, .42)); mock.style.setProperty('--sg', sh(c, -s, .34));
      mock.style.setProperty('--gl', (42 + ry * 1.1).toFixed(1) + '%');
      mock.style.setProperty('--shw', Math.max(.3, Math.abs(c) + Math.abs(s) * t / w).toFixed(3));
    }
    function elFor(i) { return $('[data-b="' + i + '"]'); }
    function setT(tx, ty, sc, animate) {
      if (!animate) mock.style.transition = 'none';
      mock.style.setProperty('--tx', tx + 'px'); mock.style.setProperty('--ty', ty + 'px'); mock.style.setProperty('--sc', sc);
      mock.style.setProperty('--ry', ry + 'deg'); mock.style.setProperty('--rx', rx + 'deg'); light();
      if (!animate) { mock.getBoundingClientRect(); mock.style.transition = ''; }
    }
    function fill(i) {
      var b = data[i], q = encodeURIComponent(b.t + ' ' + b.a.split(/ & | with |,/)[0]);
      bv.setAttribute('data-tone', lum(b.c ? b.cs : b.sp) < .4 ? 'dark' : 'light');
      mock.style.setProperty('--sp', b.c ? b.cs : b.sp); mock.style.setProperty('--ink', b.c ? b.ci : b.ink);
      var ar = b.c ? (b.ar || .667) : .667; mock.style.setProperty('--t', b.th + 'px'); mock.style.setProperty('--ar', ar); mock.style.setProperty('--k', ar > .75 ? Math.min(1.28, Math.sqrt(ar / .667)).toFixed(3) : 1);
      $('.mock__front', mock).innerHTML = cover(b);
      $('.mock__spine', mock).innerHTML = '<span class="sp__t">' + h(b.t) + '</span><span class="sp__a">' + h(b.a.split(/ & | with | and |,/)[0].trim().split(' ').pop()) + '</span>';
      $('.mock__back', mock).innerHTML = '<span class="bkb"><b>' + h(b.t) + '</b><span>' + h(b.a) + '</span><small>' + h(b.p || '') + '</small></span>';
      $('.bv__cat', bv).textContent = b.cat; $('.bv__t', bv).textContent = b.t; $('.bv__s', bv).textContent = b.s || '';
      $('.bv__by', bv).innerHTML = '<span>by</span>' + h(b.a); $('.bv__about', bv).textContent = b.ab || '';
      $('.bv__p', bv).textContent = b.p || ''; $('.bv__prow', bv).hidden = !b.p; var yr = $('.bv__yrow', bv); if (yr) { yr.hidden = !b.y || !!b.f; $('.bv__y', bv).textContent = b.y || ''; $('.bv__grow', bv).hidden = !b.pg; $('.bv__g', bv).textContent = b.pg ? b.pg + ' pages' : ''; } $('.bv__r', bv).textContent = b.r;
      $('.bv__buy', bv).hidden = !!b.f; $('.bv__soon', bv).hidden = !b.f;
      $('.bv__shop', bv).href = 'https://bookshop.org/search?keywords=' + q; $('.bv__amz', bv).href = 'https://www.amazon.com/s?k=' + q + '&i=stripbooks';
      $('.bv__n', bv).textContent = (order.indexOf(i) + 1) + ' / ' + order.length;
      var k = order.indexOf(i), L = order.length, pt = $('.bv__pt', bv); if (pt) { pt.textContent = data[order[(k - 1 + L) % L]].t; $('.bv__nt', bv).textContent = data[order[(k + 1) % L]].t; }
      bv.scrollTop = 0;
      info.classList.remove('is-in'); info.getBoundingClientRect(); info.classList.add('is-in');
    }
    function open(i, from) {
      var first = cur < 0;
      if (lastEl) lastEl.classList.remove('is-out');
      cur = i; fill(i); lastEl = elFor(i); if (lastEl && lastEl.classList.contains('bk')) lastEl.classList.add('is-out');
      if (first) { try { history.pushState({ bv: 1 }, ''); } catch (e) {} last = d.activeElement; bv.hidden = false; d.documentElement.style.overflow = 'hidden'; bv.scrollTop = 0; bv.getBoundingClientRect(); bv.classList.add('is-on'); }
      if (!reduce) {
        ry = from ? 90 : 60; rx = 0;
        if (from) { var el = from.getBoundingClientRect(), st = mock.getBoundingClientRect(), m = mock.offsetHeight || 420; mock.style.setProperty('--tx', '0px'); mock.style.setProperty('--ty', '0px'); st = $('.bv__float', bv).getBoundingClientRect(); setT(el.left + el.width / 2 - (st.left + st.width / 2), el.top + el.height / 2 - (st.top + st.height / 2), Math.min(1, el.height / m), false); }
        else setT(0, 0, .92, false);
      }
      ry = window.innerWidth < 900 ? -12 : -24; rx = window.innerWidth < 900 ? 0 : 4; setT(0, 0, 1, true);
      if (first) $('.bv__back', bv).focus({ preventScroll: true });
    }
    function step(n) { var now = Date.now(); if (now - busy < 350) return; busy = now; var k = order.indexOf(cur); open(order[(k + n + order.length) % order.length]); }
    function close(fromPop) {
      if (cur < 0) return; if (fromPop !== true) { try { if (history.state && history.state.bv) history.back(); } catch (e) {} } if (lastEl) lastEl.classList.remove('is-out'); cur = -1; bv.classList.remove('is-on'); d.documentElement.style.overflow = '';
      setTimeout(function () { if (cur < 0) bv.hidden = true; }, reduce ? 0 : 380);
      if (last && last.focus) last.focus({ preventScroll: true });
    }
    window.addEventListener('popstate', function () { close(true); });
    window.addEventListener('pageshow', function () { if (cur < 0) d.documentElement.style.overflow = ''; });
    var moved = 0, busy = 0;
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-b]'); if (!b || moved > 6) return;
      order = $$('[data-b]').filter(function (x) { return !x.hidden; }).map(function (x) { return +x.getAttribute('data-b'); });
      open(+b.getAttribute('data-b'), b);
    });
    $$('.bv__back,.bv__x', bv).forEach(function (b) { b.addEventListener('click', close); });
    $$('[data-step]', bv).forEach(function (b) { b.addEventListener('click', function () { step(+b.getAttribute('data-step')); }); });
    d.addEventListener('keydown', function (e) {
      if (cur < 0) return;
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'Tab') { var f = $$('button,a[href]', bv).filter(function (x) { return x.offsetParent; }), a = d.activeElement; if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
    });
    /* turn the open book by dragging sideways */
    var stage = $('.bv__stage', bv), turning = false, px = 0, py = 0;
    var floatEl = $('.bv__float', bv), pend = 0, pendY = 0, raf = 0, vel = 0, lastT = 0, glide = 0;
    function paint() { raf = 0; if (pend || pendY) { ry += pend; rx = Math.max(-22, Math.min(22, rx - pendY)); pend = 0; pendY = 0; mock.style.setProperty('--ry', ry + 'deg'); mock.style.setProperty('--rx', rx + 'deg'); light(); } }
    function coast() { glide = 0; if (turning || Math.abs(vel) < .02) { stage.classList.remove('is-turning'); mock.classList.remove('is-turning'); return; } pend += vel * 16; vel *= .93; paint(); glide = requestAnimationFrame(coast); }
    stage.addEventListener('pointerdown', function (e) { turning = true; px = e.clientX; py = e.clientY; vel = 0; lastT = e.timeStamp; cancelAnimationFrame(glide); mock.classList.add('is-turning'); stage.classList.add('is-turning'); if (stage.setPointerCapture && e.pointerType !== 'mouse') { try { stage.setPointerCapture(e.pointerId); } catch (x) {} } });
    window.addEventListener('pointermove', function (e) {
      if (!turning) return; var dx = (e.clientX - px) * .6, dt = Math.max(1, e.timeStamp - lastT); pend += dx; vel = vel * .6 + (dx / dt) * .4; lastT = e.timeStamp;
      if (e.pointerType === 'mouse') pendY += (e.clientY - py) * .25; px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, function (e) { if (!turning) return; turning = false; if (reduce || e.timeStamp - lastT > 80) vel = 0; glide = requestAnimationFrame(coast); }); });

    /* shelf */
    var shelf = $('#shelf'), tip = $('#tip');
    if (shelf) {
      /* each spine is laid out at build time; this pass only shrinks a title that still does not fit */
      function fit() { $$('.bk__t', shelf).forEach(function (t) { t.style.fontSize = ''; var n = 0, fs = parseFloat(getComputedStyle(t).fontSize); while ((t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1) && fs > 10 && n++ < 24) { fs -= .5; t.style.fontSize = fs + 'px'; } }); }
      var bks = $$('.bk', shelf);
      function arrive() { fit(); if (reduce) return; bks.forEach(function (b, i) { b.style.setProperty('--i', Math.min(i, 30)); }); shelf.getBoundingClientRect(); shelf.classList.add('is-in'); shelf.classList.remove('is-pre'); setTimeout(function () { shelf.classList.remove('is-in'); }, 1700); }
      if (!reduce) shelf.classList.add('is-pre');
      /* every cover is fetched and decoded before the shelf arrives, so a book never turns to a blank face */
      var imgs = {}, ready = {}, pre = $('#pre'), nAll = 0, nDone = 0, waits = [];
      data.forEach(function (b) {
        if (!b.c) return; var im = new Image(); im.alt = ''; im.draggable = false; im.src = root + 'assets/books/' + b.id + '.jpg'; imgs[b.id] = im; nAll++;
        var w = (im.decode ? im.decode() : new Promise(function (ok) { im.onload = im.onerror = ok; })).catch(function () {}).then(function () { ready[b.id] = 1; nDone++; if (pre) pre.style.setProperty('--p', (nDone / nAll).toFixed(3)); });
        im._p = w; waits.push(w);
      });
      var went = false, go = function () { if (went) return; went = true; if (pre) { pre.classList.add('is-done'); setTimeout(arrive, 180); } else arrive(); };
      if (d.fonts && d.fonts.ready) waits.push(d.fonts.ready);
      if (window.Promise && Promise.all) { Promise.all(waits).then(go, go); setTimeout(go, pre ? 6000 : 1200); } else go();
      var fw = window.innerWidth, ft; window.addEventListener('resize', function () { if (window.innerWidth === fw) return; fw = window.innerWidth; clearTimeout(ft); ft = setTimeout(fit, 200); });
      shelf.scrollLeft = 0;
      function showTip(el) {
        var b = data[+el.getAttribute('data-b')], r = el.getBoundingClientRect(), host = tip.parentNode.getBoundingClientRect();
        tip.innerHTML = '<span class="tip__c" style="--sp:' + b.sp + '">' + (b.c ? '<img src="' + root + 'assets/books/' + b.id + '.jpg" alt="">' : '') + '</span><span><b>' + h(b.t) + '</b><span>' + h(b.a) + '</span></span>'; tip.hidden = false; tip.classList.add('is-new');
        var x = Math.min(Math.max(r.left + r.width / 2 - host.left, tip.offsetWidth / 2 + 10), host.width - tip.offsetWidth / 2 - 10);
        tip.style.left = x + 'px'; tip.style.top = (el.offsetTop + el.offsetParent.getBoundingClientRect().top - host.top - 34) + 'px'; tip.getBoundingClientRect(); tip.classList.remove('is-new');
      }
      /* hover: the book slides off the shelf and turns to show its cover */
      var canPeek = !reduce, peek = null, peekEl = null, pt1, pt2, down = false, touch = false, pass = false, auto = false, want = null, grps = $$('.grp', shelf);
      if (canPeek) { peek = d.createElement('div'); peek.className = 'peek'; peek.hidden = true; peek.setAttribute('aria-hidden', 'true'); peek.innerHTML = '<div class="peek__b"><span class="peek__spine"></span><span class="peek__front"></span></div>'; tip.parentNode.appendChild(peek); shelf.classList.add('has-peek'); }
      function unshift() { bks.forEach(function (x) { x.style.removeProperty('--sx'); }); grps.forEach(function (G) { G.style.removeProperty('--gx'); G.style.removeProperty('--ext'); }); }
      function shiftAfter(el, dx) {
        var g = el.closest('.grp'), on = false, gon = false;
        bks.forEach(function (x) { if (on && x.closest('.grp') === g) x.style.setProperty('--sx', dx + 'px'); else x.style.removeProperty('--sx'); if (x === el) on = true; });
        grps.forEach(function (G) { if (gon) G.style.setProperty('--gx', dx + 'px'); else G.style.removeProperty('--gx'); if (G === g) { gon = true; G.style.setProperty('--ext', dx + 'px'); } else G.style.removeProperty('--ext'); });
      }
      function settle(cb) { var last = shelf.scrollLeft, same = 0, n = 0; (function tick() { var x = shelf.scrollLeft; same = x === last ? same + 1 : 0; last = x; if (same > 5 || n++ > 90) cb(); else requestAnimationFrame(tick); })(); }
      function hidePeek(now) {
        clearTimeout(pt1); clearTimeout(pt2); want = null; if (!peek || !peekEl) return; var el = peekEl; peekEl = null; peek.classList.remove('is-on'); unshift();
        var done = function () { if (el !== peekEl) el.classList.remove('is-peek'); if (!peekEl) peek.hidden = true; };
        if (now) done(); else pt2 = setTimeout(done, 380);
      }
      function showPeek(el, tap) {
        if (el === peekEl) return; clearTimeout(pt1); want = el;
        var b = data[+el.getAttribute('data-b')];
        var run = function () {
          if (want !== el) return;
          var G = el.closest('.grp'), was = (parseFloat(el.style.getPropertyValue('--sx')) || 0) + (parseFloat(G.style.getPropertyValue('--gx')) || 0); hidePeek(true); bks.forEach(function (x) { x.classList.remove('is-peek'); });
          var r = el.getBoundingClientRect(), host = tip.parentNode.getBoundingClientRect(), ar = b.c ? (b.ar || .667) : .667, hh = el.offsetHeight, w = Math.round(hh * ar), t = el.offsetWidth;
          peek.style.cssText = el.style.cssText + ';--k:' + getComputedStyle(el).getPropertyValue('--k') + ';--pw:' + w + 'px;--ph:' + hh + 'px;--pt:' + t + 'px;left:' + (r.left - was - host.left) + 'px;top:' + (r.bottom - hh - host.top) + 'px';
          peek.style.removeProperty('--sx');
          peek.style.setProperty('--sp', b.c ? b.cs : b.sp); peek.style.setProperty('--ink', b.c ? b.ci : b.ink);
          $('.peek__spine', peek).innerHTML = '<span class="bk__spine" style="--sp:' + b.sp + ';color:' + b.ink + '">' + $('.bk__spine', el).innerHTML + '</span>';
          var front = $('.peek__front', peek); front.innerHTML = cover(b);
          if (b.c && imgs[b.id]) { var old = $('img', front); old.parentNode.replaceChild(imgs[b.id], old); }
          peek.classList.toggle('is-touch', !!tap);
          peek.hidden = false; peek.getBoundingClientRect(); peekEl = el; el.classList.add('is-peek'); peek.classList.add('is-on'); shiftAfter(el, w - t + 6);
        };
        var whenReady = function () { if (b.c && !ready[b.id] && imgs[b.id]) imgs[b.id]._p.then(run); else run(); };
        if (tap) {
          var r0 = el.getBoundingClientRect(), sr = shelf.getBoundingClientRect(), w0 = Math.round(el.offsetHeight * (b.c ? (b.ar || .667) : .667)), over = r0.left + w0 + 18 - sr.right;
          if (peekEl && bks.indexOf(peekEl) < bks.indexOf(el)) { hidePeek(true); want = el; bks.forEach(function (x) { x.classList.remove('is-peek'); }); r0 = el.getBoundingClientRect(); over = r0.left + w0 + 18 - sr.right; }
          if (over > 0) { auto = true; shelf.scrollBy({ left: over, behavior: 'smooth' }); settle(function () { whenReady(); setTimeout(function () { auto = false; }, 120); }); }
          else whenReady();
        } else pt1 = setTimeout(whenReady, 60);
      }
      if (peek) {
        peek.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; var to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('.bk') : null; if (to && to !== peekEl) showPeek(to); else if (!to) hidePeek(); });
        peek.addEventListener('click', function () { var el = peekEl; if (el) { hidePeek(true); pass = true; el.click(); pass = false; } });
        shelf.addEventListener('pointerdown', function (e) { touch = e.pointerType !== 'mouse'; }, true);
        d.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' && peekEl && !peek.contains(e.target) && !shelf.contains(e.target)) hidePeek(); });
      }
      shelf.addEventListener('pointerover', function (e) { var b = e.target.closest('.bk'); if (!b || e.pointerType !== 'mouse' || down) return; if (canPeek) { if (b !== peekEl) showPeek(b); } else showTip(b); });
      shelf.addEventListener('pointerleave', function (e) { tip.hidden = true; if (e.pointerType !== 'mouse') return; if (peek && e.relatedTarget && peek.contains(e.relatedTarget)) return; hidePeek(); });
      shelf.addEventListener('focusin', function (e) { var b = e.target.closest('.bk'); if (b && b.matches(':focus-visible')) { if (canPeek) showPeek(b); else showTip(b); } });
      shelf.addEventListener('focusout', function () { tip.hidden = true; if (!touch) hidePeek(); });
      shelf.addEventListener('scroll', function () { tip.hidden = true; if (!auto) hidePeek(true); }, { passive: true });
      shelf.addEventListener('click', function (e) { var b = e.target.closest('.bk'); if (peek && touch && !pass && b && b !== peekEl) { e.preventDefault(); e.stopPropagation(); showPeek(b, true); return; } hidePeek(true); }, true);
      $$('[data-shelf]').forEach(function (b) { b.addEventListener('click', function () { shelf.scrollBy({ left: +b.getAttribute('data-shelf') * shelf.clientWidth * .6, behavior: reduce ? 'auto' : 'smooth' }); }); });
      var sx = 0, sl = 0;
      shelf.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = shelf.scrollLeft; });
      window.addEventListener('pointermove', function (e) { if (!down) return; moved = Math.abs(e.clientX - sx); if (moved > 6) { shelf.classList.add('is-drag'); tip.hidden = true; hidePeek(true); shelf.scrollLeft = sl - (e.clientX - sx); } });
      window.addEventListener('pointerup', function () { down = false; shelf.classList.remove('is-drag'); setTimeout(function () { moved = 0; }, 0); });
    }
    function shut(s, v) { s.classList.toggle('is-shut', v); var b = $('.bsec__t', s); if (b) b.setAttribute('aria-expanded', !v); }
    $$('.bsec').forEach(function (s, i) { var b = $('.bsec__t', s); if (!b) return; if (window.innerWidth < 900 && i) shut(s, true); b.addEventListener('click', function () { if (window.innerWidth < 900) shut(s, !s.classList.contains('is-shut')); }); });
    /* category chips on the books page */
    $$('.chip[data-cat]').forEach(function (c) {
      c.addEventListener('click', function () {
        var k = c.getAttribute('data-cat'); $$('.chip[data-cat]').forEach(function (x) { x.setAttribute('aria-pressed', x === c); });
        $$('.bc').forEach(function (x) { x.hidden = !(k === 'all' || x.getAttribute('data-cat') === k); });
        $$('.bsec').forEach(function (s) { s.hidden = !$$('.bc', s).some(function (x) { return !x.hidden; }); if (k !== 'all' && !s.hidden) shut(s, false); });
      });
    });
  })();

  /* enquiry form: one question at a time, then a ready-to-send message. Nothing is sent from the page. */
  var wz = $('#wz');
  if (wz) (function () {
    var steps = $$('.wz__step', wz), bars = $$('.wz__prog i', wz), back = $('#wzBack'), next = $('#wzNext'), count = $('.wz__count', wz), k = 0, to = wz.getAttribute('data-to') || '';
    function val(n) { var r = $('input[name="' + n + '"]:checked', wz); if (r) return r.value; var f = $('[name="' + n + '"]', wz); return f && f.type !== 'radio' ? f.value.trim() : ''; }
    function ok() { var s = steps[k], req = s.getAttribute('data-req'); if (!req) return true; return req.split(',').every(function (n) { var v = val(n); return n === 'email' ? /^\S+@\S+\.\S+$/.test(v) : !!v; }); }
    function message() {
      return 'Hello John,\n\n' + (val('pitch') ? val('pitch') + '\n\n' : '') +
        'Service I am looking for: ' + val('need') + '\nWhere the book is today: ' + val('stage') + '\nSubject: ' + val('subject') +
        (val('title') ? '\nWorking title: ' + val('title') : '') + (val('pages') ? '\nPages I will submit: ' + val('pages') : '') + '\n\n' + val('name') + '\n' + val('email') + (val('phone') ? '\n' + val('phone') : '');
    }
    var gos = $$('[data-go]', wz), maxk = 0, chars = $('#wzChars');
    function brief() {
      $$('[data-sum]', wz).forEach(function (el) { var n = el.getAttribute('data-sum'), v = n === 'pitch' ? (val('title') || val('pitch')) : val(n); el.textContent = v || '\u00a0'; });
      gos.forEach(function (b, i) { b.classList.toggle('is-on', i === k); b.classList.toggle('is-done', i < maxk && i !== k); b.disabled = i > maxk; if (i === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (chars) chars.textContent = val('pitch').length;
    }
    gos.forEach(function (b, i) { b.addEventListener('click', function () { if (i <= maxk) { k = i; show(); } }); });
    function show() {
      if (k > maxk) maxk = k; brief();
      steps.forEach(function (s, i) { s.classList.toggle('is-on', i === k); });
      bars.forEach(function (b, i) { b.classList.toggle('is-on', i <= k); });
      var lastStep = k === steps.length - 1;
      count.textContent = lastStep ? 'Ready to send' : 'Question ' + (k + 1) + ' of ' + (steps.length - 1);
      back.style.visibility = k ? 'visible' : 'hidden'; next.hidden = lastStep; next.disabled = !ok();
      next.firstChild.textContent = k === steps.length - 2 ? 'Review ' : 'Continue ';
      if (lastStep) { var m = message(); $('#wzSum').textContent = m; $('#wzMail').href = 'mailto:' + to + '?subject=' + encodeURIComponent('A book enquiry from ' + val('name')) + '&body=' + encodeURIComponent(m); }
      var f = $('legend,.wz__q', steps[k]); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
    }
    wz.addEventListener('input', function () { next.disabled = !ok(); brief(); });
    wz.addEventListener('change', function (e) { next.disabled = !ok(); if (e.target.type === 'radio' && steps[k].hasAttribute('data-auto') && ok()) setTimeout(function () { if (k < steps.length - 1) { k++; show(); } }, 260); });
    next.addEventListener('click', function () { if (ok() && k < steps.length - 1) { k++; show(); } });
    back.addEventListener('click', function () { if (k) { k--; show(); } });
    wz.addEventListener('submit', function (e) { e.preventDefault(); if (ok() && k < steps.length - 1) { k++; show(); } });
    wz.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { e.preventDefault(); next.click(); } });
    $('#wzCopy').addEventListener('click', function () {
      var m = $('#wzSum').textContent, msg = $('#wzMsg');
      function done() { msg.textContent = 'Copied. Paste it into an email to John.'; }
      if (navigator.clipboard) navigator.clipboard.writeText(m).then(done, function () { msg.textContent = 'Select the message above and copy it.'; }); else msg.textContent = 'Select the message above and copy it.';
    });
    var pre = new URLSearchParams(location.search).get('need'); if (pre) { var r = $('input[name="need"][value="' + pre + '"]', wz); if (r) r.checked = true; }
    show();
  })();
})();
