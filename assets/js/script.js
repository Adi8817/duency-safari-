/* ============================================================
   DUENCY FOR SAFARI — interactions
   ============================================================ */
(function () {
  "use strict";

  var WA_NUMBER = "918984315274"; // WhatsApp
  function waLink(msg) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg || "Hi DUENCY, I'm a safari business owner and I'd like a free consultation about my website.");
  }

  /* ---- East African (+ relevant) country dial codes ---- */
  var COUNTRIES = [
    { c: "Kenya", f: "🇰🇪", d: "+254" },
    { c: "Tanzania", f: "🇹🇿", d: "+255" },
    { c: "Uganda", f: "🇺🇬", d: "+256" },
    { c: "Burundi", f: "🇧🇮", d: "+257" },
    { c: "Rwanda", f: "🇷🇼", d: "+250" },
    { c: "South Africa", f: "🇿🇦", d: "+27" },
    { c: "Ethiopia", f: "🇪🇹", d: "+251" },
    { c: "Zambia", f: "🇿🇲", d: "+260" },
    { c: "Zimbabwe", f: "🇿🇼", d: "+263" },
    { c: "Botswana", f: "🇧🇼", d: "+267" },
    { c: "Mozambique", f: "🇲🇿", d: "+258" },
    { c: "Malawi", f: "🇲🇼", d: "+265" },
    { c: "DR Congo", f: "🇨🇩", d: "+243" },
    { c: "Somalia", f: "🇸🇴", d: "+252" },
    { c: "South Sudan", f: "🇸🇸", d: "+211" },
    { c: "Namibia", f: "🇳🇦", d: "+264" }
  ];

  function populateCountrySelects() {
    var sels = document.querySelectorAll(".country-code");
    sels.forEach(function (sel) {
      COUNTRIES.forEach(function (o) {
        var opt = document.createElement("option");
        opt.value = o.d;
        opt.textContent = o.f + " " + o.d;
        opt.setAttribute("data-c", o.c);
        sel.appendChild(opt);
      });
    });
  }

  /* ---- WhatsApp links ---- */
  function wireWhatsApp() {
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.setAttribute("href", waLink(a.getAttribute("data-wa-msg")));
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
    });
  }

  /* ---- Smooth scroll to form ---- */
  function wireScrollLinks() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        if (id.length < 2) return;
        var t = document.querySelector(id);
        if (t) { e.preventDefault(); t.scrollIntoView({ behavior: "smooth", block: "start" }); }
      });
    });
  }

  /* ---- Header scroll state ---- */
  function wireHeader() {
    var h = document.querySelector(".site-header");
    if (!h) return;
    function on() { h.classList.toggle("scrolled", window.scrollY > 30); }
    on();
    window.addEventListener("scroll", on, { passive: true });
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

  /* ---- Form validation + success ---- */
  function validateField(field) {
    var input = field.querySelector("input, select, textarea");
    if (!input) return true;
    var val = (input.value || "").trim();
    var ok = true;
    if (input.hasAttribute("required") && !val) ok = false;
    if (ok && input.type === "tel" && val && val.replace(/\D/g, "").length < 6) ok = false;
    field.classList.toggle("err", !ok);
    return ok;
  }

  function wireForms() {
    document.querySelectorAll("form.lead-form-el").forEach(function (form) {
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
        // get first name for personalization
        var fn = form.querySelector('[name="firstName"]');
        var name = fn && fn.value ? fn.value.trim() : "";
        var shell = form.closest(".form-card-host") || form.parentElement;
        var success = shell.querySelector(".form-success");
        form.style.display = "none";
        if (success) {
          var nameSlot = success.querySelector(".success-name");
          if (nameSlot) nameSlot.textContent = name ? (name + ", ") : "";
          success.classList.add("show");
          success.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });
  }

  /* ---- Portfolio drag-to-scroll ---- */
  function wirePortfolio() {
    var s = document.querySelector(".portfolio-scroll");
    if (!s) return;
    var down = false, startX = 0, startScroll = 0;
    s.addEventListener("mousedown", function (e) { down = true; startX = e.pageX; startScroll = s.scrollLeft; s.style.cursor = "grabbing"; });
    window.addEventListener("mouseup", function () { down = false; s.style.cursor = ""; });
    s.addEventListener("mousemove", function (e) { if (!down) return; e.preventDefault(); s.scrollLeft = startScroll - (e.pageX - startX); });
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
    populateCountrySelects();
    wireWhatsApp();
    wireScrollLinks();
    wireHeader();
    wireReveal();
    wireForms();
    wirePortfolio();
    wireFaq();
    setYear();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
