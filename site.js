/* ACY Mechanical — shared behaviors + client-side page router.
   The <header class="nav">, mobile menu, and <footer> stay mounted; only
   <main id="page"> is swapped on navigation, so pages cross-fade like
   sections of one app instead of doing a full document reload. */
(function () {
  document.documentElement.classList.add('js');

  function ready(fn){ if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- transition styles (injected once, no per-page CSS edits) ---- */
  (function injectCSS(){
    var css = '' +
      '.brand .mark-logo{height:40px;width:auto;display:block;flex-shrink:0;}' +
      '#page.page-swap{transition:opacity .26s var(--ease), transform .26s var(--ease);will-change:opacity, transform;}' +
      '#page.page-swap.leaving{opacity:0 !important;transform:translateY(10px);}' +
      'body.is-navigating{cursor:progress;}' +
      '@media (prefers-reduced-motion: reduce){#page.page-swap{transition:none;}#page.page-swap.leaving{transform:none;}}';
    var el = document.createElement('style');
    el.textContent = css;
    document.head.appendChild(el);
  })();

  /* ---- persistent: nav scroll state ---- */
  function initNavScroll(){
    var nav = document.querySelector('.nav');
    if (!nav) return;
    function onScroll(){ nav.classList.toggle('scrolled', window.scrollY > 8); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive:true });
  }

  /* ---- persistent: mobile menu ---- */
  function initMobileMenu(){
    var burger = document.querySelector('.burger');
    var menu = document.querySelector('.mobile-menu');
    if (!burger || !menu) return;
    burger.addEventListener('click', function(){
      menu.classList.toggle('open');
      document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
    });
  }
  function closeMobileMenu(){
    var menu = document.querySelector('.mobile-menu');
    if (menu) menu.classList.remove('open');
    document.body.style.overflow = '';
  }

  /* ---- reveal-on-scroll (single shared observer) ---- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }) : null;

  function applyReveal(root, instant){
    var els = root.querySelectorAll('[data-reveal]');
    if (instant || !io) { els.forEach(function(el){ el.classList.add('in'); }); }
    else els.forEach(function(el){ io.observe(el); });
  }

  /* ---- page-specific: contact form ---- */
  function initContactForm(root){
    var f = root.querySelector('#contactForm');
    if (!f) return;
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var ok = true;
      f.querySelectorAll('[required]').forEach(function(el){ if (!el.value.trim()){ ok = false; el.style.borderColor = 'var(--red)'; } });
      if (!ok) return;
      f.style.display = 'none';
      var sent = root.querySelector('#sent');
      if (sent) sent.classList.add('show');
    });
    f.querySelectorAll('[required]').forEach(function(el){
      el.addEventListener('input', function(){ el.style.borderColor = ''; });
    });
  }

  /* ---- run after any page content lands ---- */
  function enhance(root, instant){
    applyReveal(root, instant);
    initContactForm(root);
  }

  /* ---- active nav state ---- */
  function fileOf(url){
    var path = url.split('#')[0].split('?')[0];
    var name = path.split('/').pop();
    return (!name || name === '') ? 'index.html' : name;
  }
  function setActive(url){
    var file = fileOf(url);
    document.querySelectorAll('.nav-links a').forEach(function(a){
      a.classList.toggle('active', a.getAttribute('href') === file);
    });
  }

  /* ---- the router ---- */
  var page = document.getElementById('page');
  var cache = {};

  function fetchPage(path){
    if (cache[path]) return Promise.resolve(cache[path]);
    return fetch(path, { credentials: 'same-origin' })
      .then(function(r){ if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function(html){ cache[path] = html; return html; });
  }

  function isInternalLink(a){
    var href = a.getAttribute('href');
    if (!href) return false;
    if (href.charAt(0) === '#') return false;                 // in-page anchor
    if (/^(tel:|mailto:|https?:\/\/)/i.test(href)) return false; // external / protocol
    if (a.target === '_blank' || a.hasAttribute('download')) return false;
    return /\.html(\?|#|$)/.test(href);                        // internal page
  }

  function render(html, url, push){
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var next = doc.getElementById('page');
    if (!next || !page) { window.location.href = url; return; }

    // swap page-specific <style id="page-css">
    var nextCss = doc.getElementById('page-css');
    var curCss = document.getElementById('page-css');
    if (nextCss && curCss) curCss.textContent = nextCss.textContent;

    page.innerHTML = next.innerHTML;
    document.title = doc.title;
    setActive(url);
    enhance(page, true);

    // jump to top (or to #hash target) then fade the new content in
    var hash = url.indexOf('#') >= 0 ? url.slice(url.indexOf('#') + 1) : '';
    var target = hash && document.getElementById(hash);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);

    void page.offsetHeight;                 // force reflow so the transition runs
    page.classList.remove('leaving');       // fade/slide in from .leaving state
    document.body.classList.remove('is-navigating');
    if (push) history.pushState({ url: url }, '', url);
  }

  function navigate(url, push){
    closeMobileMenu();
    document.body.classList.add('is-navigating');
    page.classList.add('leaving');
    var minWait = new Promise(function(res){ setTimeout(res, reduceMotion ? 0 : 240); });
    Promise.all([fetchPage(url.split('#')[0]), minWait])
      .then(function(arr){ render(arr[0], url, push); })
      .catch(function(){ window.location.href = url; }); // graceful fallback
  }

  function onClick(e){
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !isInternalLink(a)) return;
    e.preventDefault();
    var href = a.getAttribute('href');
    if (fileOf(href) === fileOf(location.pathname) && href.indexOf('#') === -1) {
      closeMobileMenu();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      return;
    }
    navigate(href, true);
  }

  /* prefetch on hover/touch for instant swaps */
  function onHover(e){
    var a = e.target.closest && e.target.closest('a[href]');
    if (a && isInternalLink(a)) fetchPage(a.getAttribute('href').split('#')[0]).catch(function(){});
  }

  ready(function(){
    page = document.getElementById('page');
    initNavScroll();
    initMobileMenu();
    setActive(location.pathname);
    enhance(page || document.body, false);
    document.body.classList.add('page-fade');     // first-load fade only
    history.replaceState({ url: location.pathname }, '', location.href);

    document.addEventListener('click', onClick);
    document.addEventListener('mouseover', onHover, { passive: true });
    document.addEventListener('touchstart', onHover, { passive: true });
    window.addEventListener('popstate', function(){
      navigate(location.pathname + location.search + location.hash, false);
    });
  });
})();
