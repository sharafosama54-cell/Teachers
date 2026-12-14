/* ==========================================================
   مركز أفق التعليمي OFOQ — منطق صفحة المعلمات
   يقرأ البيانات من js/data.js ويبني البطاقات والتصفية
   ========================================================== */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var teachers = window.OFOQ_TEACHERS || [];
  var config = window.OFOQ_CONFIG || {};
  var registerUrl = config.registerUrl || "https://ofuq-center.free.je";
  var subjects = window.OFOQ_SUBJECTS || {};
  var grid = document.getElementById("teachers-grid");
  var filtersBox = document.getElementById("filters");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- أيقونات المواد (SVG) ---------- */
  var ICONS = {
    english:
      '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M5 7.5A2.5 2.5 0 0 1 7.5 5h17A2.5 2.5 0 0 1 27 7.5v11a2.5 2.5 0 0 1-2.5 2.5H14l-5.5 5v-5h-1A2.5 2.5 0 0 1 5 18.5z"/>' +
      '<path d="M11 17l3.2-8 3.2 8M12.2 14.3h4"/><path d="M21.5 11.5v5.5M19.5 13.5c0-1.1.9-2 2-2"/></svg>',
    math:
      '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="4.5" y="4.5" width="23" height="23" rx="4"/><path d="M16 4.5v23M4.5 16h23"/>' +
      '<path d="M10.25 7.75v5M7.75 10.25h5"/><path d="M19.25 10.25h5"/>' +
      '<path d="M8.4 19.4l3.7 3.7M12.1 19.4l-3.7 3.7"/><path d="M19.25 21.25h5"/><circle cx="21.75" cy="19" r=".6" fill="currentColor"/><circle cx="21.75" cy="23.5" r=".6" fill="currentColor"/></svg>',
    arabic:
      '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M4 25.5c3.5 0 4-4 7.5-4s3.5 3 6.5 3 3.5-2.5 6-2.5"/>' +
      '<path d="M22.5 4.5l5 5-10 10-6 1 1-6z"/><path d="M19.5 7.5l5 5"/></svg>'
  };

  var STAGES_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M3 20h5v-5h5v-5h5V5h3"/></svg>';

  /* صورة رمزية مؤقتة لمعلمة (تُستبدل تلقائيًا عند إضافة photo في data.js) */
  function avatarSVG(tone) {
    return (
      '<svg class="teacher__avatar" viewBox="0 0 200 220" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
      '<path d="M18 232c4-46 34-70 82-70s78 24 82 70z" fill="' + tone.cloth + '"/>' +
      '<path d="M100 34c-36 0-56 26-56 62 0 26 8 46 14 58-10 14-20 30-26 50h136c-6-20-16-36-26-50 6-12 14-32 14-58 0-36-20-62-56-62z" fill="' + tone.scarf + '"/>' +
      '<path d="M100 34c-36 0-56 26-56 62 0 26 8 46 14 58 10 10 24 16 42 16s32-6 42-16c6-12 14-32 14-58 0-36-20-62-56-62z" fill="none" stroke="' + tone.line + '" stroke-width="2" stroke-opacity=".55"/>' +
      '<ellipse cx="100" cy="104" rx="29" ry="36" fill="' + tone.skin + '"/>' +
      '<path d="M72 92c6-20 18-28 28-28s22 8 28 28" fill="none" stroke="' + tone.line + '" stroke-width="2" stroke-opacity=".35"/>' +
      '</svg>'
    );
  }

  var TONES = {
    english: { scarf: "#2B67AE", cloth: "#134A86", line: "#F7DC94", skin: "#F1DCC4" },
    math:    { scarf: "#C98E12", cloth: "#8A5F0A", line: "#FFF1CC", skin: "#EFD6BA" },
    arabic:  { scarf: "#1F7A8C", cloth: "#0E4F5C", line: "#F7DC94", skin: "#F3DFC8" }
  };

  function escapeHTML(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function keyOf(t) { return ICONS[t.subjectKey] ? t.subjectKey : "arabic"; }

  function visualHTML(t, key) {
    return t.photo
      ? '<img class="teacher__photo" src="' + escapeHTML(t.photo) + '" alt="صورة المعلمة ' + escapeHTML(t.name) + '" loading="lazy">'
      : avatarSVG(TONES[key]);
  }

  /* ---------- بناء بطاقة ---------- */
  function cardHTML(t, i) {
    var key = keyOf(t);
    var visual = visualHTML(t, key);

    return (
      '<article class="teacher" data-subject="' + key + '" style="--delay:' + (i * 0.12).toFixed(2) + 's">' +
        '<div class="teacher__frame">' +
          '<span class="teacher__glow" aria-hidden="true"></span>' +
          visual +
        '</div>' +
        '<button type="button" class="teacher__icon" data-bio="' + i + '" aria-haspopup="dialog" ' +
          'aria-label="عرض النبذة التعريفية للمعلمة ' + escapeHTML(t.name) + '" title="اضغط لعرض النبذة">' + ICONS[key] + '</button>' +
        '<h3 class="teacher__name">' + escapeHTML(t.name) + '</h3>' +
        '<p class="teacher__subject"><span class="visually-hidden">التخصص: </span>' + escapeHTML(t.subject) + '</p>' +
        '<div class="teacher__stages">' +
          '<span class="teacher__stages-label">' + STAGES_ICON + 'المراحل الدراسية</span>' +
          '<span>' + escapeHTML(t.stages) + '</span>' +
        '</div>' +
        '<button type="button" class="teacher__more" data-bio="' + i + '" aria-haspopup="dialog">النبذة التعريفية</button>' +
      '</article>'
    );
  }

  function renderCards() {
    if (!grid) return;
    if (!teachers.length) {
      grid.innerHTML = '<p class="empty-state">لا توجد بيانات معلمات بعد. أضفها في ملف js/data.js.</p>';
      return;
    }
    grid.innerHTML = teachers.map(cardHTML).join("");
  }

  /* ---------- أزرار التصفية ---------- */
  function renderFilters() {
    if (!filtersBox) return;
    var used = [];
    teachers.forEach(function (t) {
      if (used.indexOf(t.subjectKey) === -1) used.push(t.subjectKey);
    });

    var html = '<button type="button" class="filter" data-filter="all" aria-pressed="true">الكل</button>';
    used.forEach(function (key) {
      html += '<button type="button" class="filter" data-filter="' + escapeHTML(key) + '" aria-pressed="false">' +
        escapeHTML(subjects[key] || key) + '</button>';
    });
    filtersBox.innerHTML = html;

    filtersBox.addEventListener("click", function (e) {
      var btn = e.target.closest(".filter");
      if (!btn) return;
      var value = btn.getAttribute("data-filter");

      filtersBox.querySelectorAll(".filter").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });

      var cards = grid.querySelectorAll(".teacher");
      var shown = 0;
      cards.forEach(function (card) {
        var match = value === "all" || card.getAttribute("data-subject") === value;
        card.classList.toggle("is-hidden", !match);
        if (match) {
          card.style.setProperty("--delay", (shown * 0.08).toFixed(2) + "s");
          if (!reduceMotion) {
            card.classList.remove("is-visible");
            void card.offsetWidth; // إعادة تشغيل حركة الظهور
          }
          card.classList.add("is-visible");
          shown++;
        }
      });
    });
  }

  /* ---------- محتوى النبذة التعريفية ---------- */
  var CHECK_ICON =
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7"/></svg>';

  function hasArabic(str) { return /[\u0600-\u06FF]/.test(str); }

  function bodyHTML(t) {
    var sections = t.sections || [];
    var html = '<div class="bio__main">';
    html += '<p class="bio__lead">' + escapeHTML(t.bio || "ستُضاف النبذة التعريفية للمعلمة قريبًا.") + '</p>';
    if (t.quote) html += '<blockquote class="bio__quote">' + escapeHTML(t.quote) + '</blockquote>';

    if (sections.length) {
      html += '<div class="bio__sections">';
      sections.forEach(function (sec, i) {
        // القسم الطويل أو الأخير المنفرد يأخذ عرض السطر كاملًا
        var long = (sec.text && sec.text.length > 90) || (sec.items && sec.items.length > 3);
        var lastAlone = sections.length % 2 === 1 && i === sections.length - 1;
        html += '<section class="bio__section' + (long || lastAlone ? ' bio__section--wide' : '') + '"><h4>' + escapeHTML(sec.title) + '</h4>';
        if (sec.items && sec.items.length) {
          html += '<ul>' + sec.items.map(function (it) {
            return '<li><span class="bio__check">' + CHECK_ICON + '</span><span>' + escapeHTML(it) + '</span></li>';
          }).join("") + '</ul>';
        } else if (sec.text) {
          html += '<p>' + escapeHTML(sec.text) + '</p>';
        }
        html += '</section>';
      });
      html += '</div>';
    }

    if (t.motto) {
      var ar = hasArabic(t.motto);
      html += '<p class="bio__motto"' + (ar ? '' : ' lang="en" dir="ltr"') + '>' + escapeHTML(t.motto) + '</p>';
    }
    html += '<a class="btn btn--gold bio__register" href="' + escapeHTML(registerUrl) + '">سجّل ابنك في ' + escapeHTML(t.subject) + '</a>';
    return html + '</div>';
  }

  /* ---------- نافذة النبذة التعريفية ---------- */
  function setupBio() {
    var dialog = document.getElementById("bio-dialog");
    var content = document.getElementById("bio-content");
    if (!dialog || !content || !grid) return;
    var lastTrigger = null;
    var canModal = typeof dialog.showModal === "function";

    function open(index, trigger) {
      var t = teachers[index];
      if (!t) return;
      var key = keyOf(t);
      content.setAttribute("data-subject", key);
      content.innerHTML =
        '<button type="button" class="bio__close" data-close aria-label="إغلاق النبذة">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
        '</button>' +
        '<aside class="bio__side">' +
          '<div class="bio__frame"><span class="teacher__glow" aria-hidden="true"></span>' + visualHTML(t, key) + '</div>' +
          '<span class="bio__icon" aria-hidden="true">' + ICONS[key] + '</span>' +
          '<div class="bio__id">' +
            '<h3 class="bio__name" id="bio-name">' + escapeHTML(t.fullName || t.name) + '</h3>' +
            '<p class="teacher__subject">' + escapeHTML(t.subject) + '</p>' +
          '</div>' +
          '<p class="bio__stages"><span class="teacher__stages-label">' + STAGES_ICON + 'المراحل الدراسية</span>' +
            '<span>' + escapeHTML(t.stages) + '</span></p>' +
        '</aside>' +
        bodyHTML(t);
      lastTrigger = trigger || null;
      if (canModal) { dialog.showModal(); } else { dialog.setAttribute("open", ""); }
      document.documentElement.classList.add("has-dialog");
      var closeBtn = content.querySelector(".bio__close");
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      if (canModal && dialog.open) { dialog.close(); } else { dialog.removeAttribute("open"); onClosed(); }
    }
    function onClosed() {
      document.documentElement.classList.remove("has-dialog");
      if (lastTrigger) lastTrigger.focus();
    }

    grid.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-bio]");
      if (btn) open(parseInt(btn.getAttribute("data-bio"), 10), btn);
    });
    dialog.addEventListener("click", function (e) {
      // الضغط على زر الإغلاق أو على الخلفية خارج البطاقة
      if (e.target.closest("[data-close]") || e.target === dialog) close();
    });
    dialog.addEventListener("close", onClosed);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !canModal && dialog.hasAttribute("open")) close();
    });
  }

  /* ---------- الظهور التدريجي ---------- */
  function setupReveal() {
    var items = document.querySelectorAll(".reveal, .teacher");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- الترويسة عند التمرير ---------- */
  function setupHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var ticking = false;
    function update() {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* توحيد رابط التسجيل في كل الأزرار من ملف data.js */
  document.querySelectorAll("[data-register]").forEach(function (a) { a.href = registerUrl; });

  renderCards();
  renderFilters();
  setupReveal();
  setupHeader();
  setupBio();

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
