/* ============================================================
   DUENCY FOR SAFARI — interactions
   ============================================================ */
(function () {
  "use strict";

  // tells the CSS that scripts are running: scroll effects and slider controls depend on it
  document.documentElement.classList.add("js");

  /* ---- Header scroll state ---- */
  function wireHeader() {
    var h = document.querySelector(".site-header");
    if (!h) return;
    function on() { h.classList.toggle("scrolled", window.scrollY > 30); }
    on();
    window.addEventListener("scroll", on, { passive: true });
  }

  /* ---- Mobile menu ---- */
  function wireNav() {
    var h = document.querySelector(".site-header");
    var btn = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!h || !btn || !nav) return;
    function set(open) {
      h.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    btn.addEventListener("click", function () { set(!h.classList.contains("menu-open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    document.addEventListener("click", function (e) { if (!h.contains(e.target)) set(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && h.classList.contains("menu-open")) { set(false); btn.focus(); }
    });
  }

  /* ---- Scroll reveal ---- */
  function wireReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---- Forms: check the fields, send, then confirm ---- */
  function validateField(field) {
    var ok = true;
    // a field can hold several inputs: the phone field has a country code and a number
    field.querySelectorAll("input, select, textarea").forEach(function (input) {
      var val = input.value.trim();
      if (input.required && !val) ok = false;
      if (input.type === "tel" && val && val.replace(/\D/g, "").length < 6) ok = false;
    });
    field.classList.toggle("err", !ok);
    return ok;
  }

  // succeeds only when the email service confirms it received the enquiry
  function send(form) {
    var url = form.getAttribute("action");
    if (!url) return Promise.reject(new Error("Email delivery is not connected yet"));
    return fetch(url, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok || String(data.success || data.ok) !== "true") throw new Error("Enquiry not accepted");
        });
      });
  }
  function confirmSent(form) {
    var success = form.parentElement.querySelector(".form-success");
    var name = form.elements.firstName.value.trim();
    success.querySelector(".success-name").textContent = name ? name + ", " : "";
    form.hidden = true;
    success.classList.add("show");
    success.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function wireForms() {
    document.querySelectorAll("form.lead-form-el").forEach(function (form) {
      var error = form.querySelector(".form-error"), button = form.querySelector("[type=submit]");
      form.noValidate = true; // the messages in the HTML replace the browser's own
      // live clear errors
      form.querySelectorAll("input, select, textarea").forEach(function (input) {
        input.addEventListener("input", function () {
          var f = input.closest(".field");
          if (f && f.classList.contains("err")) validateField(f);
        });
        input.addEventListener("change", function () {
          var f = input.closest(".field");
          if (f && f.classList.contains("err")) validateField(f);
        });
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var fields = form.querySelectorAll(".field");
        var allOk = true, firstBad = null;
        fields.forEach(function (f) {
          var ok = validateField(f);
          if (!ok && !firstBad) firstBad = f;
          if (!ok) allOk = false;
        });
        if (!allOk) {
          if (firstBad) firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        error.hidden = true;
        button.disabled = true;
        send(form).then(function () { confirmSent(form); }, function () { error.hidden = false; })
          .then(function () { button.disabled = false; });
      });
    });
  }

  /* ---- Hero portfolio slider ---- */
  function wireHeroSlider() {
    var root = document.querySelector(".hero-visual");
    if (!root) return;
    var slides = Array.prototype.slice.call(root.querySelectorAll(".hero-slide"));
    var url = root.querySelector(".slide-url");
    if (slides.length < 2) return;
    var DELAY = 4500; // time per website, in milliseconds
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var current = 0, timer = null, hovered = false, focused = false;

    var dots = root.querySelectorAll(".slide-dot");
    dots.forEach(function (d, i) { d.addEventListener("click", function () { show(i); play(); }); });

    function show(i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) {
        s.classList.toggle("is-active", n === current);
        dots[n].setAttribute("aria-current", n === current ? "true" : "false");
      });
      if (url) url.textContent = slides[current].getAttribute("data-url");
    }
    function stop() { clearInterval(timer); timer = null; }
    function play() {
      stop();
      if (still || hovered || focused || document.hidden) return;
      timer = setInterval(function () { show(current + 1); }, DELAY);
    }

    root.querySelector(".slide-prev").addEventListener("click", function () { show(current - 1); play(); });
    root.querySelector(".slide-next").addEventListener("click", function () { show(current + 1); play(); });
    // pause for a mouse only: a tap on a phone must not leave the slider paused
    root.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hovered = true; stop(); } });
    root.addEventListener("pointerleave", function () { hovered = false; play(); });
    // pause while someone moves through the controls with the keyboard
    root.addEventListener("focusin", function (e) { focused = e.target.matches(":focus-visible"); if (focused) stop(); });
    root.addEventListener("focusout", function () { focused = false; play(); });
    document.addEventListener("visibilitychange", play);
    // swipe on touch screens
    var startX = 0, startY = 0;
    root.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
    root.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - startX, dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { show(current + (dx < 0 ? 1 : -1)); play(); }
    }, { passive: true });

    show(0);
    play();
  }

  /* ---- Portfolio carousel: autoplay, arrows, dots, swipe and drag ---- */
  function wirePortfolio() {
    document.querySelectorAll(".portfolio-scroll").forEach(wireCarousel);
  }
  function wireCarousel(s) {
    var root = s.closest(".pf-carousel");

    // drag with a mouse (touch screens scroll natively)
    var down = false, startX = 0, startScroll = 0;
    s.addEventListener("mousedown", function (e) { down = true; startX = e.pageX; startScroll = s.scrollLeft; s.classList.add("dragging"); });
    window.addEventListener("mouseup", function () { if (!down) return; down = false; settle(); });
    s.addEventListener("mousemove", function (e) { if (!down) return; e.preventDefault(); s.scrollLeft = startScroll - (e.pageX - startX); });
    // letting go of a drag over a link must not open it
    s.addEventListener("click", function (e) { if (Math.abs(e.pageX - startX) > 6 && e.detail) { e.preventDefault(); } }, true);

    if (!root) return;
    var dots = root.querySelectorAll(".slide-dot");
    var DELAY = Number(root.getAttribute("data-delay")) || 4500; // time per move, in milliseconds
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var index = 0, stops = 0, timer = null, settling = null;
    var manual = root.hasAttribute("data-manual"); // no autoplay, so visitors can read
    var hovered = false, focused = false, touching = false, inView = !("IntersectionObserver" in window);

    function step() {
      var c = s.children;
      return c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : s.clientWidth;
    }
    function mark() {
      dots.forEach(function (d, n) {
        d.setAttribute("aria-current", n === index ? "true" : "false");
      });
    }
    // one dot per position: spare ones are hidden when the number of cards in view changes
    function build() {
      var n = Math.round((s.scrollWidth - s.clientWidth) / step()) + 1;
      if (n !== stops) {
        stops = n;
        root.classList.toggle("all-in-view", n < 2);
        dots.forEach(function (d, i) { d.hidden = i >= stops; });
      }
      index = Math.min(index, stops - 1);
      s.scrollLeft = index * step();
      mark();
    }
    function go(i) {
      index = (i + stops) % stops;
      mark();
      s.scrollTo({ left: index * step(), behavior: still ? "auto" : "smooth" });
    }
    function settle() {
      go(Math.max(0, Math.min(stops - 1, Math.round(s.scrollLeft / step()))));
      setTimeout(function () { if (!down) s.classList.remove("dragging"); }, 500);
      play();
    }
    function stop() { clearInterval(timer); timer = null; }
    function play() {
      stop();
      if (manual || still || hovered || focused || touching || down || !inView || document.hidden || stops < 2) return;
      timer = setInterval(function () { go(index + 1); }, DELAY);
    }

    dots.forEach(function (d, i) { d.addEventListener("click", function () { go(i); play(); }); });
    root.querySelector(".pf-prev").addEventListener("click", function () { go(index - 1); play(); });
    root.querySelector(".pf-next").addEventListener("click", function () { go(index + 1); play(); });
    root.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hovered = true; stop(); } });
    root.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { hovered = false; play(); } });
    root.addEventListener("focusin", function (e) { focused = e.target.matches(":focus-visible"); if (focused) stop(); });
    root.addEventListener("focusout", function () { focused = false; play(); });
    s.addEventListener("touchstart", function () { touching = true; stop(); }, { passive: true });
    ["touchend", "touchcancel"].forEach(function (t) {
      s.addEventListener(t, function () { touching = false; play(); }, { passive: true });
    });
    // after a swipe, match the dots to the card that is showing
    s.addEventListener("scroll", function () {
      clearTimeout(settling);
      settling = setTimeout(function () {
        if (down) return;
        index = Math.max(0, Math.min(stops - 1, Math.round(s.scrollLeft / step())));
        mark();
      }, 150);
    }, { passive: true });
    document.addEventListener("visibilitychange", play);
    window.addEventListener("resize", build);
    if (!inView) {
      new IntersectionObserver(function (en) { inView = en[en.length - 1].isIntersecting; play(); }, { threshold: 0.3 }).observe(root);
    }
    build();
    play();
  }

  /* ---- WhatsApp screenshots: open full size ---- */
  function wireFeedback() {
    var box = document.querySelector(".fb-zoom");
    if (!box || !box.showModal) return;
    var big = box.querySelector("img");
    document.querySelectorAll(".fb-card").forEach(function (card) {
      card.addEventListener("click", function (e) {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return; // end of a drag, or a new tab
        e.preventDefault();
        var img = card.querySelector("img");
        big.src = img.currentSrc || img.src;
        big.alt = img.alt;
        box.showModal();
      });
    });
    box.addEventListener("click", function (e) { if (e.target !== big) box.close(); });
  }

  /* ---- Team gallery: full-screen photo viewer ---- */
  function wireTeam() {
    var box = document.querySelector(".team-viewer");
    var links = Array.prototype.slice.call(document.querySelectorAll(".team-gallery .team-photo"));
    if (!box || !box.showModal || !links.length) return; // the links still open each photo
    var img = box.querySelector("img"), count = box.querySelector(".tv-count");
    var page = document.documentElement;
    var index = 0, x0 = null, y0 = 0, swiped = false;

    function preload(n) { new Image().src = links[(n + links.length) % links.length].href; }
    function show(n) {
      index = (n + links.length) % links.length;
      var link = links[index], small = link.querySelector("img");
      img.classList.add("loading");
      img.onload = function () { img.classList.remove("loading"); };
      img.onerror = function () { img.onerror = null; img.src = small.src; }; // no full-size file: use the small one
      img.src = link.href;
      img.alt = small.alt;
      count.textContent = index + 1 + " / " + links.length;
      preload(index + 1);
      preload(index - 1);
    }
    function open(n) {
      // keep the page still behind the viewer, without a jump when the scrollbar goes
      var bar = window.innerWidth - page.clientWidth;
      page.style.overflow = "hidden";
      if (bar) document.body.style.paddingRight = bar + "px";
      show(n);
      box.showModal();
    }
    function close() {
      if (box.classList.contains("closing")) return;
      box.classList.add("closing");
      setTimeout(function () { box.close(); }, 200);
    }

    links.forEach(function (link, n) {
      link.addEventListener("click", function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        open(n);
      });
    });
    box.querySelector(".tv-prev").addEventListener("click", function () { show(index - 1); });
    box.querySelector(".tv-next").addEventListener("click", function () { show(index + 1); });
    box.querySelector(".tv-close").addEventListener("click", close);
    box.addEventListener("click", function (e) {
      if (swiped) { swiped = false; return; }
      if (e.target !== img && !e.target.closest("button")) close();
    });
    box.addEventListener("cancel", function (e) { e.preventDefault(); close(); }); // Esc key
    box.addEventListener("close", function () {
      box.classList.remove("closing");
      page.style.overflow = "";
      document.body.style.paddingRight = "";
    });
    box.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
    });
    box.addEventListener("touchstart", function (e) {
      swiped = false;
      x0 = e.touches.length === 1 ? e.touches[0].clientX : null; // two fingers: zoom, not swipe
      y0 = e.touches[0].clientY;
    }, { passive: true });
    box.addEventListener("touchmove", function (e) {
      if (e.touches.length === 1 && e.cancelable) e.preventDefault(); // the page must not scroll or bounce
    }, { passive: false });
    box.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        swiped = true;
        show(index + (dx < 0 ? 1 : -1));
        setTimeout(function () { swiped = false; }, 400);
      }
    }, { passive: true });
  }

  /* ---- Testimonial videos: carousel, players load on click only ---- */
  function wireVideos() {
    var root = document.querySelector(".yt-carousel");
    if (!root) return;
    var track = root.querySelector(".yt-track"), slides = track.children;
    var dots = root.querySelectorAll(".slide-dot");
    var DELAY = 5500; // time per video, in milliseconds
    var YT = "https://www.youtube.com";
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var index = 0, timer = null, settling = null;
    var watching = false; // a video was started on the current slide
    var hovered = false, focused = false, touching = false, inView = !("IntersectionObserver" in window);

    function step() { return slides[1].offsetLeft - slides[0].offsetLeft; }
    function player(n) { return slides[n].querySelector("iframe"); }
    function send(frame, msg) { frame.contentWindow.postMessage(JSON.stringify(msg), YT); }

    // pause a video when its slide is left; if the player never answered, unload it so no sound can continue
    function pause(n) {
      var f = player(n);
      if (!f.src) return;
      if (f.ytReady) send(f, { event: "command", func: "pauseVideo", args: [] });
      else unload(n);
    }
    function unload(n) {
      var f = player(n);
      f.removeAttribute("src");
      f.ytReady = false;
      f.hidden = true;
      slides[n].querySelector(".yt-play").hidden = false;
    }
    function load(n) {
      var f = player(n);
      f.src = f.getAttribute("data-src") + "&origin=" + encodeURIComponent(location.origin);
      f.hidden = false;
      slides[n].querySelector(".yt-play").hidden = true;
      f.focus({ preventScroll: true });
    }
    function show(n) {
      if (n !== index) { pause(index); index = n; watching = false; }
      dots.forEach(function (d, k) {
        d.setAttribute("aria-current", k === index ? "true" : "false");
      });
    }
    function go(n) {
      show((n + slides.length) % slides.length);
      track.scrollTo({ left: index * step(), behavior: still ? "auto" : "smooth" });
    }
    function stop() { clearInterval(timer); timer = null; }
    function play() {
      stop();
      if (still || watching || hovered || focused || touching || !inView || document.hidden) return;
      timer = setInterval(function () { go(index + 1); }, DELAY);
    }

    Array.prototype.forEach.call(slides, function (slide, n) {
      var link = slide.querySelector(".yt-play"), img = link.querySelector("img");
      link.addEventListener("click", function (e) {
        if (link.blocked || e.ctrlKey || e.metaKey || e.shiftKey) return; // opens on YouTube
        e.preventDefault();
        go(n);
        watching = true;
        stop();
        load(n);
      });
      function failed() { img.classList.add("failed"); }
      if (img.complete && !img.naturalWidth) failed();
      img.addEventListener("error", failed);
      dots[n].addEventListener("click", function () { go(n); play(); });
      var f = player(n);
      f.addEventListener("load", function () { if (f.src) send(f, { event: "listening", id: n }); });
    });

    // messages from the YouTube players: hold the carousel while a video is in use, move on when it ends
    window.addEventListener("message", function (e) {
      if (e.origin !== YT) return;
      for (var n = 0; n < slides.length; n++) {
        var f = player(n), data;
        if (!f.src || f.contentWindow !== e.source) continue;
        try { data = JSON.parse(e.data); } catch (err) { return; }
        f.ytReady = true;
        var state = data.event === "onStateChange" ? data.info : data.info && data.info.playerState;
        if (state === 1) {
          if (n === index) { watching = true; stop(); }
          else pause(n); // finished loading after its slide was left
        } else if (state === 0 && n === index) { watching = false; focused = false; play(); }
        return;
      }
    });
    // if this site blocks the embedded player, offer the video on YouTube instead
    document.addEventListener("securitypolicyviolation", function (e) {
      if (!/^(frame|child|default)-src/.test(e.effectiveDirective) || e.blockedURI.indexOf(YT) !== 0) return;
      Array.prototype.forEach.call(slides, function (slide, n) {
        if (!player(n).src) return;
        unload(n);
        slide.querySelector(".yt-play").blocked = true;
        slide.querySelector(".yt-blocked").hidden = false;
      });
    });

    root.querySelector(".yt-prev").addEventListener("click", function () { go(index - 1); play(); });
    root.querySelector(".yt-next").addEventListener("click", function () { go(index + 1); play(); });
    root.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hovered = true; stop(); } });
    root.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { hovered = false; play(); } });
    root.addEventListener("focusin", function (e) { focused = e.target.matches(":focus-visible"); if (focused) stop(); });
    root.addEventListener("focusout", function () { focused = false; play(); });
    track.addEventListener("touchstart", function () { touching = true; stop(); }, { passive: true });
    ["touchend", "touchcancel"].forEach(function (t) {
      track.addEventListener(t, function () { touching = false; play(); }, { passive: true });
    });
    // after a swipe, match the dots to the video that is showing
    track.addEventListener("scroll", function () {
      clearTimeout(settling);
      settling = setTimeout(function () {
        var n = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / step())));
        if (n !== index) { show(n); play(); }
      }, 150);
    }, { passive: true });
    document.addEventListener("visibilitychange", play);
    window.addEventListener("resize", function () { track.scrollLeft = index * step(); });
    if (!inView) {
      new IntersectionObserver(function (en) { inView = en[en.length - 1].isIntersecting; play(); }, { threshold: 0.3 }).observe(root);
    }
    show(0);
    play();
  }

  /* ---- FAQ: close siblings when one opens ---- */
  function wireFaq() {
    var items = document.querySelectorAll(".faq-item");
    items.forEach(function (it) {
      it.addEventListener("toggle", function () {
        if (it.open) {
          items.forEach(function (other) { if (other !== it) other.open = false; });
        }
      });
    });
  }

  /* ---- Year ---- */
  function setYear() {
    var y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();
  }

  function init() {
    wireHeader();
    wireNav();
    wireReveal();
    wireForms();
    wireHeroSlider();
    wirePortfolio();
    wireVideos();
    wireFeedback();
    wireTeam();
    wireFaq();
    setYear();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
