/* =========================================================
   거성샘플 — script.js
   모바일 메뉴 · 스크롤 등장 · 갤러리 라이트박스 · 주소 복사
   ========================================================= */
(function () {
  "use strict";

  var doc = document;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header shadow on scroll ---------- */
  var header = doc.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile navigation ---------- */
  var navToggle = doc.getElementById("navToggle");
  var primaryNav = doc.getElementById("primaryNav");

  function closeNav() {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "메뉴 열기");
    primaryNav.classList.remove("is-open");
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      var willOpen = navToggle.getAttribute("aria-expanded") !== "true";
      navToggle.setAttribute("aria-expanded", String(willOpen));
      navToggle.setAttribute("aria-label", willOpen ? "메뉴 닫기" : "메뉴 열기");
      primaryNav.classList.toggle("is-open", willOpen);
    });

    primaryNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    doc.addEventListener("click", function (event) {
      if (!primaryNav.classList.contains("is-open")) return;
      if (primaryNav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) closeNav();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealItems = Array.prototype.slice.call(doc.querySelectorAll("[data-reveal]"));

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealItems.forEach(function (el, index) {
      // 같은 구역 안에서 순서대로 살짝 늦게 나타나도록
      el.style.transitionDelay = (index % 6) * 45 + "ms";
      observer.observe(el);
    });
  }

  /* ---------- Gallery lightbox ---------- */
  var items = Array.prototype.slice.call(doc.querySelectorAll(".gallery-item"));
  var lightbox = doc.getElementById("lightbox");
  var lightboxImg = doc.getElementById("lightboxImg");
  var lightboxCap = doc.getElementById("lightboxCap");
  var closeBtn = doc.getElementById("lightboxClose");
  var prevBtn = doc.getElementById("lightboxPrev");
  var nextBtn = doc.getElementById("lightboxNext");
  var currentIndex = 0;
  var lastFocused = null;

  function showImage(index) {
    if (!items.length) return;
    currentIndex = (index + items.length) % items.length;
    var item = items[currentIndex];
    var full = item.getAttribute("data-full");
    var caption = item.getAttribute("data-caption") || "";
    var altImg = item.querySelector("img");

    lightboxImg.src = full;
    lightboxImg.alt = altImg ? altImg.alt : caption;
    lightboxCap.textContent = caption;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocused = doc.activeElement;
    showImage(index);
    lightbox.hidden = false;
    doc.body.classList.add("is-locked");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    doc.body.classList.remove("is-locked");
    lightboxImg.removeAttribute("src");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  items.forEach(function (item, index) {
    item.addEventListener("click", function () { openLightbox(index); });
  });

  if (lightbox) {
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", function () { showImage(currentIndex - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { showImage(currentIndex + 1); });

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    doc.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showImage(currentIndex - 1);
      if (event.key === "ArrowRight") showImage(currentIndex + 1);
    });
  }

  /* ---------- Copy address ---------- */
  var copyBtn = doc.getElementById("copyAddress");
  var toast = null;

  function showToast(message) {
    if (!toast) {
      toast = doc.createElement("div");
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      doc.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2000);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var address = copyBtn.getAttribute("data-address") || "";
      var done = function () { showToast("주소를 복사했습니다"); };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(address).then(done).catch(function () {
          showToast("복사가 안 되면 주소를 길게 눌러 복사해 주세요");
        });
      } else {
        var temp = doc.createElement("textarea");
        temp.value = address;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        doc.body.appendChild(temp);
        temp.select();
        try { doc.execCommand("copy"); done(); }
        catch (err) { showToast("주소: " + address); }
        doc.body.removeChild(temp);
      }
    });
  }

  /* ---------- Footer year ---------- */
  var year = doc.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
