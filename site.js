/* ACY Mechanical — shared behaviors: nav, reveal, page transitions, mobile menu */
(function () {
  // Mark body for fade-in
  document.documentElement.classList.add('js');

  function ready(fn){ if(document.readyState!=='loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    document.body.classList.add('page-fade');

    // --- Nav scroll state ---
    var nav = document.querySelector('.nav');
    function onScroll(){ if(nav){ nav.classList.toggle('scrolled', window.scrollY > 8); } }
    onScroll(); window.addEventListener('scroll', onScroll, { passive:true });

    // --- Mobile menu ---
    var burger = document.querySelector('.burger');
    var menu = document.querySelector('.mobile-menu');
    if (burger && menu) {
      burger.addEventListener('click', function(){
        menu.classList.toggle('open');
        document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
      });
      menu.querySelectorAll('a').forEach(function(a){
        a.addEventListener('click', function(){ menu.classList.remove('open'); document.body.style.overflow=''; });
      });
    }

    // --- Reveal on scroll ---
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-reveal]').forEach(function(el){ io.observe(el); });

    // --- Animated page transitions (intra-site links) ---
    document.querySelectorAll('a[href]').forEach(function(a){
      var href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:') || a.target === '_blank') return;
      if (/^https?:\/\//.test(href)) return; // external
      a.addEventListener('click', function(ev){
        ev.preventDefault();
        document.body.classList.add('leaving');
        setTimeout(function(){ window.location.href = href; }, 270);
      });
    });
  });
})();
