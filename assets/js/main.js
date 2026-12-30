/* ==========================================================================
   من الصفر إلى الواحد — interactions
   Vanilla JS, no dependencies. Loaded with `defer`.
   ========================================================================== */
(function () {
  "use strict";

  var isAr = (document.documentElement.lang || "").indexOf("ar") === 0;
  var L = isAr
    ? { open: "فتح القائمة", close: "إغلاق القائمة" }
    : { open: "Open menu", close: "Close menu" };

  /* ---- Preloader: cycle the service names, then fade out ---- */
  var pre = document.getElementById("preloader");
  if (pre && document.documentElement.classList.contains("no-splash")) {
    if (pre.parentNode) pre.parentNode.removeChild(pre);
    pre = null;
  }
  if (pre) {
    var preHidden = false;
    var hidePre = function () {
      if (preHidden) return;            // idempotent: sequence / safety may both fire
      preHidden = true;
      pre.classList.add("is-done");
      setTimeout(function () { if (pre.parentNode) pre.parentNode.removeChild(pre); }, 600);
    };

    // Never gate the splash on `window.load`. That event waits for every
    // subresource — including GTM, gtag and the ad pixels — so a slow tag
    // container used to hold the page black for as long as it took to load
    // (measured: load at 2.9s, content visible at 3.1s). The splash is brand
    // dressing, not a loading indicator: it runs on its own clock and lifts
    // whether or not third-party script has finished.
    var safety = setTimeout(hidePre, 2200);
    var done = function () { clearTimeout(safety); hidePre(); };

    var items = pre.querySelectorAll(".preloader__svc-item");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!items.length || reduce) {
      if (items.length) items[0].classList.add("is-active");
      done();
    } else {
      var i = 0, STEP = 150;
      var advance = function () {
        items[i].classList.add("is-active");
        if (i > 0) items[i - 1].classList.remove("is-active");
        i++;
        if (i < items.length) setTimeout(advance, STEP);
        else setTimeout(done, 150);
      };
      advance();
    }
  }

  /* ---- Side navigation drawer ---- */
  var toggle = document.querySelector(".menu-fab");
  var drawer = document.getElementById("site-drawer");
  var scrim = document.querySelector(".drawer-scrim");
  var setNav = function () {};

  if (toggle && drawer && scrim) {
    // Make everything except the drawer/scrim inert while the menu is open, so
    // the background can't be reached by keyboard or assistive tech.
    var setBackgroundInert = function (on) {
      Array.prototype.forEach.call(document.body.children, function (el) {
        if (el === drawer || el === scrim) return;
        if (on) el.setAttribute("inert", "");
        else el.removeAttribute("inert");
      });
    };
    setNav = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? L.close : L.open);
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      scrim.classList.toggle("is-open", open);
      document.body.classList.toggle("drawer-open", open);
      setBackgroundInert(open);
      if (open) {
        var first = drawer.querySelector("a, button");
        if (first) first.focus();
      }
    };
    // Keep Tab focus cycling inside the open drawer (belt-and-braces with inert).
    drawer.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });
    // scrim + close button + any link inside close the drawer
    document.querySelectorAll("[data-drawer-close]").forEach(function (el) {
      el.addEventListener("click", function () { setNav(false); toggle.focus(); });
    });
    drawer.addEventListener("click", function (e) {
      var link = e.target.closest("a");
      if (!link) return;
      setNav(false);
      // "Home": when the hero is on this page, scroll to it instead of reloading.
      if (link.hasAttribute("data-home-link") && document.getElementById("hero")) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (window.history && history.replaceState) history.replaceState(null, "", link.getAttribute("href"));
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setNav(false);
        toggle.focus();
      }
    });
  }

  /* ---- قوائم التنقل المنسدلة (disclosure) — الخدمات وهجمات الفدية ----
     نمط W3C APG للتنقّل: زرّ حقيقي بـaria-expanded يُظهر لوحة hidden. على الحاسوب
     يفتح المرور بالمؤشر بعد 120ms ويغلق بعد مغادرة العنصر واللوحة معًا بـ200ms،
     ولا يُغلق ما دام تركيز لوحة المفاتيح داخلها. Escape يغلق ويعيد التركيز إلى
     الزرّ دون أن يغلق الدرج كلّه. فتح قائمة يغلق شقيقتها في الحاوية نفسها. */
  var disclosures = Array.prototype.slice.call(document.querySelectorAll("[data-disclosure]"));
  if (disclosures.length) {
    var hoverCapable = !!(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
    var keyboardMode = false;
    document.addEventListener("keydown", function (e) { if (e.key === "Tab") keyboardMode = true; }, true);
    document.addEventListener("pointerdown", function () { keyboardMode = false; }, true);

    var parts = function (item) {
      var btn = item.querySelector("button[aria-controls]");
      return { btn: btn, panel: btn && document.getElementById(btn.getAttribute("aria-controls")) };
    };
    // اللوحة عريضة (حتى 760px)؛ قرب حافة الشاشة تُزاح أفقيًّا لتبقى كاملة داخلها.
    var keepInView = function (panel) {
      panel.style.translate = "";
      var r = panel.getBoundingClientRect(), pad = 16, dx = 0;
      if (r.left < pad) dx = pad - r.left;
      else if (r.right > window.innerWidth - pad) dx = (window.innerWidth - pad) - r.right;
      if (dx) panel.style.translate = Math.round(dx) + "px 0";
    };
    var setDisclosure = function (item, open, byUser) {
      var p = parts(item);
      if (!p.btn || !p.panel) return;
      if ((p.btn.getAttribute("aria-expanded") === "true") === open) return;
      p.btn.setAttribute("aria-expanded", String(open));
      p.panel.hidden = !open;
      item.classList.toggle("is-open", open);
      if (!open) return;
      disclosures.forEach(function (other) {
        if (other !== item && other.parentNode === item.parentNode) setDisclosure(other, false);
      });
      if (item.closest(".nav")) keepInView(p.panel);
      // حدث داخلي تلتقطه طبقة القياس؛ لا يُرسل شيئًا بنفسه.
      if (byUser) item.dispatchEvent(new CustomEvent("z2o:disclosure-open", { bubbles: true, detail: { kind: item.getAttribute("data-disclosure"), toggle: p.btn } }));
    };
    window.z2oCloseDisclosures = function (scope) {
      disclosures.forEach(function (item) { if (!scope || scope.contains(item)) setDisclosure(item, false); });
    };

    disclosures.forEach(function (item) {
      var p = parts(item);
      if (!p.btn || !p.panel) return;
      var inNav = !!item.closest(".nav");
      var openTimer = null, closeTimer = null;
      var clearTimers = function () { clearTimeout(openTimer); clearTimeout(closeTimer); openTimer = closeTimer = null; };

      p.btn.addEventListener("click", function () {
        clearTimers();
        setDisclosure(item, p.btn.getAttribute("aria-expanded") !== "true", true);
      });
      item.addEventListener("keydown", function (e) {
        if ((e.key === "Escape" || e.key === "Esc") && p.btn.getAttribute("aria-expanded") === "true") {
          e.preventDefault();
          e.stopPropagation();          // لا يصل إلى مستمع إغلاق الدرج
          setDisclosure(item, false);
          p.btn.focus();
        }
      });
      if (!inNav) return;

      // التركيز غادر العنصر كلّه (Tab إلى رابط خارجه) ← تُغلق.
      item.addEventListener("focusout", function (e) {
        if (!e.relatedTarget || item.contains(e.relatedTarget)) return;
        setDisclosure(item, false);
      });
      if (!hoverCapable) return;
      item.addEventListener("pointerenter", function (e) {
        if (e.pointerType !== "mouse") return;
        clearTimeout(closeTimer); closeTimer = null;
        if (p.btn.getAttribute("aria-expanded") === "true") return;
        openTimer = setTimeout(function () { setDisclosure(item, true, true); }, 120);
      });
      item.addEventListener("pointerleave", function (e) {
        if (e.pointerType !== "mouse") return;
        clearTimeout(openTimer); openTimer = null;
        closeTimer = setTimeout(function () {
          if (keyboardMode && item.contains(document.activeElement)) return;
          setDisclosure(item, false);
        }, 200);
      });
    });

    // نقرة خارج قوائم الشريط العلوي تغلقها.
    document.addEventListener("click", function (e) {
      disclosures.forEach(function (item) {
        if (item.closest(".nav") && !item.contains(e.target)) setDisclosure(item, false);
      });
    });
    // حين ينزلق الشريط العلوي بعيدًا بعد الهيرو لا تبقى لوحته معلّقة في الفراغ.
    window.addEventListener("scroll", function () {
      if (document.body.classList.contains("past-hero")) window.z2oCloseDisclosures(document.querySelector(".nav") || document.body);
    }, { passive: true });
  }

  /* ---- FAQ accordion (accessible disclosure) ---- */
  var faqPanel = function (btn) {
    return document.getElementById(btn.getAttribute("aria-controls")) || btn.nextElementSibling;
  };
  document.querySelectorAll(".faq-row__q").forEach(function (btn) {
    var panel = faqPanel(btn);
    if (!panel) return;
    panel.hidden = true; // collapsed to start (JS-enhanced; no-JS keeps it open)
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      if (open) {
        panel.style.maxHeight = panel.scrollHeight + "px";
        requestAnimationFrame(function () { panel.style.maxHeight = "0px"; });
        btn.setAttribute("aria-expanded", "false");
        var onEnd = function (e) {
          if (e.propertyName !== "max-height") return;
          panel.removeEventListener("transitionend", onEnd);
          if (btn.getAttribute("aria-expanded") === "false") {
            panel.hidden = true;          // drop from the a11y tree once collapsed
            panel.style.maxHeight = "";
          }
        };
        panel.addEventListener("transitionend", onEnd);
      } else {
        panel.hidden = false;             // re-enter the a11y tree, then animate open
        panel.style.maxHeight = "0px";
        requestAnimationFrame(function () { panel.style.maxHeight = panel.scrollHeight + "px"; });
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });
  window.addEventListener("resize", function () {
    document.querySelectorAll('.faq-row__q[aria-expanded="true"]').forEach(function (btn) {
      var panel = faqPanel(btn);
      if (panel && !panel.hidden) panel.style.maxHeight = panel.scrollHeight + "px";
    });
  });

  /* ---- Header ↔ floating burger: full header inside the hero, only the
     floating circular burger once scrolled past it. State lives on <body>. ---- */
  var header = document.querySelector(".site-header");
  var fab = toggle && toggle.classList.contains("menu-fab") ? toggle : null;
  var pastHero = false;

  function setPastHero(next) {
    if (next === pastHero) return;
    pastHero = next;
    document.body.classList.toggle("past-hero", pastHero);
    if (!pastHero && toggle && toggle.getAttribute("aria-expanded") === "true") setNav(false);
    updateFab();
  }

  var hero = document.querySelector(".hero");
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      setPastHero(!entries[0].isIntersecting);
    }, { rootMargin: "-72px 0px 0px 0px", threshold: 0 }).observe(hero);
  } else {
    /* Blog pages have no .hero. Without this branch the state never flipped:
       the header stayed up forever and the burger never appeared, leaving the
       drawer with no key on desktop. Forcing the burger visible in CSS fixed
       the symptom and broke the rule — header and burger are alternatives,
       never siblings, and the blog was showing both stacked.
       A scroll threshold reproduces exactly what the observer gives on the
       site: the full header at the top of the page, the burger once you have
       moved past it. One component, one behaviour, everywhere. */
    var swapAt = 120;
    var onScroll = function () { setPastHero(window.scrollY > swapAt); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---- Burger auto-contrast: invert against the section behind it ---- */
  var bands = [];
  function collectBands() { // .blog-body is the blog's single content band. Without it the loop found
    // no band there and fell through to the "dark" default — right by luck,
    // not by rule. Naming it makes the same answer deliberate.
    bands = Array.prototype.slice.call(document.querySelectorAll("main > section, .blog-body, footer.footer")); }
  function bandTheme(el) {
    if (el.classList.contains("section--light")) return "light";
    if (el.classList.contains("section--accent")) return "accent";
    return "dark"; // hero, dark sections, footer
  }
  function updateFab() {
    if (!fab || !pastHero) return;
    if (!bands.length) collectBands();
    var r = fab.getBoundingClientRect();
    var cy = r.top + r.height / 2;
    var theme = "dark";
    for (var i = 0; i < bands.length; i++) {
      var b = bands[i].getBoundingClientRect();
      if (b.top <= cy && b.bottom >= cy) { theme = bandTheme(bands[i]); break; }
    }
    // over light/accent → dark burger; over dark → light burger (inverse of bg)
    var onLight = theme === "light" || theme === "accent";
    fab.classList.toggle("on-light", onLight);
    fab.classList.toggle("on-dark", !onLight);
  }

  if (fab) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { updateFab(); ticking = false; });
    }, { passive: true });
    window.addEventListener("resize", function () { collectBands(); updateFab(); });
  }

  /* ---- Magnetic floating burger (pointer devices only) ----
     This used to live in anim.js and lean on GSAP's quickTo. anim.js and GSAP
     are deliberately not shipped to the blog — 115 KB for animation the blog
     does not have — so the burger there sat inert while the same button on the
     site followed the cursor. It is part of the shared chrome, so its behaviour
     belongs in the shared file.
     No GSAP needed: each mousemove sets a new transform target and the CSS
     transition on .menu-fab eases toward it, which is what quickTo was doing.
     rAF-coalesced so a burst of mousemove events costs one style write. */
  if (fab && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var mx = 0, my = 0, magnetQueued = false;
    function applyMagnet() {
      magnetQueued = false;
      fab.style.transform = mx || my ? "translate(" + mx + "px, " + my + "px)" : "";
    }
    function queueMagnet() {
      if (magnetQueued) return;
      magnetQueued = true;
      requestAnimationFrame(applyMagnet);
    }
    fab.addEventListener("mousemove", function (e) {
      var r = fab.getBoundingClientRect();
      mx = (e.clientX - r.left - r.width / 2) * 0.3;
      my = (e.clientY - r.top - r.height / 2) * 0.4;
      queueMagnet();
    });
    fab.addEventListener("mouseleave", function () { mx = my = 0; queueMagnet(); });
  }

  /* Header shadow only matters while it's visible (inside the hero) */
  if (header) {
    window.addEventListener("scroll", function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    }, { passive: true });
  }

  /* ---- مؤشّر الأقسام على جنب الصفحة ----
     عصا عمودية ثابتة: خانة لكل قسم، تمتلئ مع التمرير فتُري القارئ أين هو. أثناء
     التمرير يظهر اسم القسم الحالي بجانبها، والمرور عليها بالمؤشّر (أو الوصول
     إليها بلوحة المفاتيح) يفتح أسماء الأقسام كلها، والنقر ينقل إلى القسم.

     تُبنى هنا لا في المولّد: الملف نفسه تشحنه المدونة، فيأخذ المقال مؤشّره من
     عناوينه بلا قالب ثانٍ. الاسم من data-rail، وإلا فعنوان القسم. على شاشات
     اللمس مؤشّر فقط (inert): لا مرور هناك، وهدف بعرض 8 بكسل على الحافة يُخطف
     منه السحب. لا نلمس عنوان الصفحة (history): GA4 يعدّ تغيّره مشاهدة صفحة. */
  (function () {
    var main = document.querySelector("main");
    if (!main) return;
    var T = isAr ? { nav: "أقسام الصفحة", top: "أعلى الصفحة" } : { nav: "On this page", top: "Top of page" };
    var text = function (el) { return el ? el.textContent.replace(/\s+/g, " ").trim().replace(/\.$/, "") : ""; };
    var shown = function (el) { return el.getClientRects().length > 0; };
    var all = function (sel, root) { return Array.prototype.slice.call((root || main).querySelectorAll(sel)); };

    var nameOf = function (sec) {
      if (sec.getAttribute("data-rail")) return sec.getAttribute("data-rail");
      var title = text(document.getElementById(sec.getAttribute("aria-labelledby")) || sec.querySelector("h2"));
      if (title && title.length <= 44) return title;
      return text(sec.querySelector(".eyebrow")) || title || sec.getAttribute("aria-label") || "";
    };
    // القسم الأول هو المقدّمة: اسمه «أعلى الصفحة» وعنوانه عنوان الصفحة نفسها.
    var items = all("section").filter(function (s) { return !s.parentNode.closest("section"); }).slice(1)
      .map(function (s) { return { el: s, name: nameOf(s), gap: 0 }; });
    // صفحة بلا أقسام كافية (مقال، سياسة الخصوصية): عناوينها هي الأقسام.
    if (items.length < 2) {
      items = all("h2").filter(function (h) { return !h.closest(".footer") && !h.querySelector("a") && shown(h); })
        .map(function (h) { return { el: h, name: text(h), gap: 32 }; });
    }
    items = items.filter(function (it, i) { return it.name && !(i && it.name === items[i - 1].name); });
    if (items.length < 2) return;
    items.unshift({ el: main, name: T.top, top: true });

    var rail = document.createElement("nav");
    rail.className = "page-rail";
    rail.setAttribute("aria-label", T.nav);
    rail.style.setProperty("--n", items.length);
    var list = document.createElement("ul");
    list.className = "page-rail__list";
    items.forEach(function (it, i) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      var tick = document.createElement("span");
      var name = document.createElement("span");
      if (!it.el.id) it.el.id = "section-" + i;
      a.className = "page-rail__link";
      a.href = "#" + it.el.id;
      a.setAttribute("aria-label", it.name);
      tick.className = "page-rail__tick";
      name.className = "page-rail__name";
      name.setAttribute("aria-hidden", "true");
      name.textContent = it.name;
      a.appendChild(tick);
      a.appendChild(name);
      li.appendChild(a);
      list.appendChild(li);
      it.li = li;
      it.link = a;
      it.label = name;
      a.addEventListener("click", function (e) {
        e.preventDefault();
        window.scrollTo(0, it.top ? 0 : Math.round(it.el.getBoundingClientRect().top + window.scrollY - it.gap));
        // من لوحة المفاتيح (detail 0): القراءة تكمل من القسم لا من المؤشّر.
        if (e.detail === 0 && !it.top) {
          it.el.setAttribute("tabindex", "-1");
          it.el.focus({ preventScroll: true });
        }
      });
    });
    rail.appendChild(list);
    document.body.appendChild(rail);

    var pointer = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 901px)");
    // اللوحة بعرض أطول اسم فيها، وسقفها 360 بكسل من CSS (وما زاد عنه يُختصر).
    var setMode = function () {
      list.toggleAttribute("inert", !pointer.matches);
      if (!pointer.matches) return;
      rail.style.removeProperty("--panel");
      var widest = Math.max.apply(null, items.map(function (it) { return it.label.offsetWidth; }));
      rail.style.setProperty("--panel", widest + 20 + "px");
    };
    requestAnimationFrame(setMode);
    if (pointer.addEventListener) pointer.addEventListener("change", setMode);

    var current = null, queued = false, quiet = null;
    var update = function () {
      queued = false;
      var vh = window.innerHeight;
      var y = window.scrollY;
      var left = document.documentElement.scrollHeight - vh - y;
      /* خطّ القراءة: خُمس الشاشة، يبدأ من صفر في أول الصفحة وينزل إلى أسفل
         الشاشة في آخرها، فتبدأ العصا فارغة وتنتهي ممتلئة مهما قصر آخر قسم. */
      var line = Math.max(Math.min(y, vh * 0.2), vh - left);
      var live = items.filter(function (it) {
        var on = it.top || shown(it.el);          // بحث الأسئلة يخفي أقسامًا
        if (it.li.hidden === on) it.li.hidden = !on;
        return on;
      });
      var tops = live.map(function (it) { return it.top ? -y : it.el.getBoundingClientRect().top - it.gap - 2; });
      tops.push(main.getBoundingClientRect().bottom);
      var at = 0;
      for (var i = 1; i < live.length; i++) if (tops[i] <= line) at = i;
      live.forEach(function (it, i) {
        var p = i < at ? 1 : i > at ? 0 : Math.max(0, Math.min(1, (line - tops[i]) / Math.max(1, tops[i + 1] - tops[i])));
        it.link.style.setProperty("--p", p.toFixed(3));
      });
      if (current !== live[at]) {
        if (current) current.link.removeAttribute("aria-current");
        current = live[at];
        current.link.setAttribute("aria-current", "true");
      }
    };
    var queue = function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };
    window.addEventListener("scroll", function () {
      queue();
      rail.classList.add("is-moving");
      clearTimeout(quiet);
      quiet = setTimeout(function () { rail.classList.remove("is-moving"); }, 1100);
    }, { passive: true });
    window.addEventListener("resize", queue);
    queue();
  })();

  /* ---- Contact form → POSTs to send.php (PHP mail on the host) ---------- */
  var form = document.getElementById("caseForm");
  if (form) {
    var statusEl = document.getElementById("formStatus");
    var titleEl = statusEl && statusEl.querySelector(".cform__status-title");
    var bodyEl = statusEl && statusEl.querySelector(".cform__status-body");
    var submitBtn = form.querySelector(".cform__submit");
    var submitLabel = submitBtn && submitBtn.querySelector(".cform__submit-label");
    var submitText = submitLabel ? submitLabel.textContent : "";
    var attr = function (n) { return form.getAttribute(n) || ""; };

    var showStatus = function (ok, title, body) {
      if (!statusEl) return;
      statusEl.hidden = false;
      statusEl.classList.toggle("is-error", !ok);
      if (titleEl) titleEl.textContent = title || "";
      if (bodyEl) bodyEl.textContent = body || "";
      statusEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
    };

    var setBusy = function (on) {
      if (!submitBtn || !submitLabel) return;
      submitBtn.disabled = on;
      submitLabel.textContent = on ? attr("data-sending") : submitText;
    };

    /* رسائل التحقق بلغة الصفحة عند كل حقل بدل فقاعة المتصفح. noValidate يُضبط
       هنا لا في HTML: من يزور بلا JavaScript يبقى له تحقّق المتصفح. وبدونه كان
       المتصفح يوقف submit قبل أن يصل إلينا، فلا يُسجَّل form_error أصلًا. */
    form.noValidate = true;
    var fieldMsg = function (el) {
      var v = el.validity;
      if (v.valueMissing || !el.value.trim()) return attr("data-msg-required");
      if (el.type === "email") return attr("data-msg-email");
      if (el.type === "tel") return attr("data-msg-phone");
      return attr("data-msg-short");
    };
    var markField = function (el) {
      var id = el.id + "-err";
      var box = document.getElementById(id);
      // حقل مطلوب فيه مسافات فقط يجتاز required في المتصفح ويرفضه الخادم.
      var bad = !el.validity.valid || (el.required && !el.value.trim());
      if (bad) {
        if (!box) {
          box = document.createElement("p");
          box.className = "field__err";
          box.id = id;
          el.insertAdjacentElement("afterend", box);
        }
        box.textContent = fieldMsg(el);
        el.setAttribute("aria-invalid", "true");
        el.setAttribute("aria-describedby", id);
      } else if (box) {
        box.parentNode.removeChild(box);
        el.removeAttribute("aria-invalid");
        el.removeAttribute("aria-describedby");
      }
      return !bad;
    };
    var checked = Array.prototype.filter.call(form.elements, function (el) {
      return el.id && el.willValidate && el.name !== "website" && /^(?:INPUT|SELECT|TEXTAREA)$/.test(el.tagName);
    });
    var recheck = function (e) {
      if (e.target.getAttribute("aria-invalid") === "true") markField(e.target);
    };
    form.addEventListener("input", recheck);
    form.addEventListener("change", recheck);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var invalid = checked.filter(function (el) { return !markField(el); });
      if (invalid.length) {
        invalid[0].focus();
        if (window.z2oTrack) window.z2oTrack("form_error", form, { error_kind: "validation" });
        return;
      }
      setBusy(true);
      if (statusEl) statusEl.hidden = true;

      fetch(attr("action") || "/send.php", {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      })
        .then(function (res) {
          return res.json().catch(function () { return null; })
            .then(function (data) { return { ok: res.ok, data: data }; });
        })
        .then(function (r) {
          if (r.ok && r.data && r.data.success) {
            showStatus(true, attr("data-ok-title"), (r.data && r.data.message) || attr("data-ok-body"));
            // generate_lead بعد نجاح الخادم لا عند الضغط: الضغطة نيّة، والردّ
            // الناجح طلبٌ وصل فعلًا. وقياسه عند الضغط يضخّم الرقم بكل محاولة
            // فاشلة ويجعل الحدث الرئيسي في GA4 يكذب.
            if (window.z2oTrack) window.z2oTrack("generate_lead", form);
            form.reset();
          } else {
            showStatus(false, attr("data-err-title"), (r.data && r.data.message) || attr("data-err-body"));
            if (window.z2oTrack) window.z2oTrack("form_error", form, { error_kind: "server" });
          }
        })
        .catch(function () {
          // network/host unreachable — the WhatsApp button on this page is the fallback
          showStatus(false, attr("data-err-title"), attr("data-err-body"));
          if (window.z2oTrack) window.z2oTrack("form_error", form, { error_kind: "network" });
        })
        .then(function () { setBusy(false); });
    });
  }

  /* ---- Footer local-time clock (English numerals, 24h) ---- */
  var timeEl = document.getElementById("localTime");
  if (timeEl && window.Intl) {
    var tz = timeEl.getAttribute("data-tz") || "Asia/Riyadh";
    var fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit", minute: "2-digit", hour12: false,
      timeZone: tz, timeZoneName: "short"
    });
    var tick = function () { timeEl.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 20000);
  }
})();
