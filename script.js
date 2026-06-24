/* ============================================================
   DUENCY FOR SAFARI — interactions
   ============================================================ */
(function () {
  "use strict";

  var WA_NUMBER = "918984315274"; // WhatsApp
  function waLink(msg) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg || "Hi DUENCY, I'm a safari business owner and I'd like a free consultation about my website.");
  }

  /* ---- WhatsApp links ---- */
  function wireWhatsApp() {
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.setAttribute("href", waLink(a.getAttribute("data-wa-msg")));
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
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
    wireWhatsApp();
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
