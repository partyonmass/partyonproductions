// Party On Productions — nav, parallax, reveals, video clips
(function () {
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav-toggle');
  const alwaysSolid = nav && nav.hasAttribute('data-solid');

  function navState() {
    if (!nav) return;
    nav.classList.toggle('solid', alwaysSolid || window.scrollY > 60);
  }
  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('ul a').forEach((a) =>
      a.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      })
    );
  }

  // ----- parallax -----
  // .plx-bg > img          : background drifts slower than the page
  // [data-parallax="0.1"]  : element floats at its own speed (negative = other way)
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = [];
  if (!reduce) {
    document.querySelectorAll('.plx-bg > img').forEach((img) => {
      items.push({ el: img, box: img.parentElement, speed: -parseFloat(img.dataset.speed || '0.2'), y: 0 });
    });
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      items.push({ el, box: el, speed: parseFloat(el.dataset.parallax), y: 0, self: true });
    });
  }

  let ticking = false;
  function frame() {
    ticking = false;
    const vh = window.innerHeight;
    const small = window.innerWidth < 760 ? 0.55 : 1;
    for (const it of items) {
      const r = it.box.getBoundingClientRect();
      const top = it.self ? r.top - it.y : r.top;
      if (top > vh * 1.6 || top + r.height < -vh * 0.6) continue;
      const delta = top + r.height / 2 - vh / 2;
      const y = Math.round(delta * it.speed * (it.self ? small : 1) * 10) / 10;
      it.y = y;
      it.el.style.transform = 'translate3d(0,' + y + 'px,0)';
    }
  }
  function onScroll() {
    navState();
    if (!ticking && items.length) {
      ticking = true;
      requestAnimationFrame(frame);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  navState();
  if (items.length) frame();

  // ----- reveal on scroll -----
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // ----- click-to-play video clips -----
  document.querySelectorAll('.clip[data-video]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const frameEl = document.createElement('iframe');
      frameEl.src = btn.dataset.video;
      frameEl.allow = 'autoplay; fullscreen';
      frameEl.allowFullscreen = true;
      frameEl.title = btn.getAttribute('aria-label') || 'Video';
      const holder = document.createElement('div');
      holder.className = 'clip';
      holder.appendChild(frameEl);
      btn.replaceWith(holder);
    });
  });
})();

/* Instagram: pulls the latest posts from the Behold feed and tucks them into the photo mosaic,
   each one added to whichever column is currently shortest so the collage stays even. */
(function () {
  var mosaic = document.querySelector('.mosaic[data-insta-feed]');
  if (!mosaic || !window.fetch) return;
  var id = (mosaic.getAttribute('data-insta-feed') || '').trim();
  if (!id) return;
  var cols = mosaic.querySelectorAll('.col');
  var phone = window.matchMedia('(max-width: 760px)').matches;
  fetch('https://feeds.behold.so/' + encodeURIComponent(id))
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !d.posts) return;
      d.posts.slice(0, 6).forEach(function (p) {
        var src = p.sizes && p.sizes.medium ? p.sizes.medium.mediaUrl : (p.thumbnailUrl || p.mediaUrl);
        if (!src) return;
        var fig = document.createElement('figure');
        fig.className = 'insta-post' + (p.mediaType === 'VIDEO' ? ' is-video' : '');
        var a = document.createElement('a');
        a.href = p.permalink; a.target = '_blank'; a.rel = 'noopener';
        var label = (p.prunedCaption || '').trim();
        a.setAttribute('aria-label', 'View on Instagram' + (label ? ': ' + label.slice(0, 80) : ''));
        var img = document.createElement('img');
        img.src = src; img.alt = ''; img.loading = 'lazy';
        a.appendChild(img); fig.appendChild(a);
        var target = cols[0];
        if (phone) target = cols[cols.length - 1];
        else for (var i = 1; i < cols.length; i++) if (cols[i].offsetHeight < target.offsetHeight) target = cols[i];
        target.appendChild(fig);
      });
      // on phones the last column is a 2-across grid: keep it ending on a full pair
      if (phone) {
        var last = cols[cols.length - 1];
        if (last.children.length % 2) {
          var extra = last.querySelectorAll('.insta-post');
          if (extra.length) extra[extra.length - 1].remove();
        }
      }
    })
    .catch(function () {});
})();
