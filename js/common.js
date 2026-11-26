(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');

  var header = document.getElementById('header');
  var menuBtn = document.querySelector('.menuBtn');
  var gnb = document.getElementById('gnb');
  var mobileQuery = window.matchMedia('(max-width: 768px)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 모바일 주소창이 보였다 사라질 때도 resize가 발생하므로, 가로 폭이 바뀔 때만 높이 값을 갱신한다.
  var lastWidth = window.innerWidth;
  function setVh() {
    doc.style.setProperty('--vh', (window.innerHeight * 0.01) + 'px');
  }
  setVh();

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var currentWidth = window.innerWidth;
      if (currentWidth === lastWidth) return;
      lastWidth = currentWidth;
      setVh();
      if (!mobileQuery.matches) closeMenu();
    }, 150);
  });

  window.addEventListener('orientationchange', function () {
    setTimeout(function () {
      lastWidth = window.innerWidth;
      setVh();
    }, 300);
  });

  function onScroll() {
    if (!header) return;
    header.classList.toggle('isScroll', window.scrollY > 10);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function openMenu() {
    if (!menuBtn || !gnb) return;
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.querySelector('.blind').textContent = '메뉴 닫기';
    gnb.classList.add('isOpen');
    document.body.classList.add('isLock');
  }

  function closeMenu() {
    if (!menuBtn || !gnb) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.querySelector('.blind').textContent = '메뉴 열기';
    gnb.classList.remove('isOpen');
    document.body.classList.remove('isLock');
  }

  if (menuBtn && gnb) {
    menuBtn.addEventListener('click', function () {
      if (menuBtn.getAttribute('aria-expanded') === 'true') closeMenu();
      else openMenu();
    });
    gnb.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && gnb.classList.contains('isOpen')) {
        closeMenu();
        menuBtn.focus();
      }
    });
  }

  // 등장 애니메이션. AOS를 함께 쓸 경우 data-aos 요소에는 data-reveal을 붙이지 않아 중복 실행을 막는다.
  var revealItems = document.querySelectorAll('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('isOn'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('isOn');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  }

  // 숫자 카운트. 등장 애니메이션(0.8s)이 끝날 즈음 시작하도록 지연을 둔다.
  var countItems = document.querySelectorAll('[data-count]');
  function runCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var duration = 1200;
    var start = null;
    function step(time) {
      if (!start) start = time;
      var progress = Math.min((time - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        countObserver.unobserve(el);
        el.textContent = '0';
        setTimeout(function () { runCount(el); }, 600);
      });
    }, { threshold: 0.5 });
    countItems.forEach(function (el) { countObserver.observe(el); });
  }
  
  window.addEventListener('beforeprint', function () {
    countItems.forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
  });
})();
