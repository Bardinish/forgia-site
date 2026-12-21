/* Forgia site — navigation, copy buttons, tabs, reveal, language redirects */
(function () {
  "use strict";

  var LANGS = ["it", "en", "fr", "es"];
  var pageLang = (document.documentElement.lang || "it").toLowerCase();
  if (LANGS.indexOf(pageLang) === -1) pageLang = "it";

  /* Old links such as ?lang=en still work: jump to the localized page. */
  function forwardLangQuery() {
    var requested;
    try {
      requested = new URLSearchParams(window.location.search).get("lang");
    } catch (e) { return; }
    if (!requested || LANGS.indexOf(requested) === -1 || requested === pageLang) return;
    var alt = document.querySelector('link[rel="alternate"][hreflang="' + requested + '"]');
    if (!alt || !alt.href) return;
    var target = new URL(alt.href);
    window.location.replace(target.pathname + (window.location.hash || ""));
  }

  function setupNav() {
    var toggle = document.querySelector(".nav-toggle");
    var links = document.querySelector(".nav-links");
    if (!toggle || !links) return;

    function close() {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    document.addEventListener("click", function (e) {
      if (!links.contains(e.target) && !toggle.contains(e.target)) close();
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(fallback);
    }
    return Promise.resolve(fallback());

    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove();
      return ok;
    }
  }

  function setupCopy() {
    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      var label = btn.textContent;
      btn.addEventListener("click", function () {
        var target = document.querySelector(btn.getAttribute("data-copy"));
        if (!target) return;
        copyText(target.innerText).then(function (ok) {
          btn.textContent = ok
            ? (btn.dataset.copied || label)
            : (btn.dataset.copyFail || label);
          btn.classList.toggle("is-copied", ok);
          window.setTimeout(function () {
            btn.textContent = label;
            btn.classList.remove("is-copied");
          }, 1900);
        });
      });
    });
  }

  function setupTabs() {
    document.querySelectorAll("[data-tabs]").forEach(function (group) {
      var buttons = group.querySelectorAll("[data-tab]");
      var scope = group.closest("section") || document;
      var panels = Array.prototype.filter.call(scope.querySelectorAll("[data-panel]"), function (p) {
        return p.closest("[data-tabs]") === null;
      });
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var name = btn.getAttribute("data-tab");
          buttons.forEach(function (b) {
            var on = b === btn;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-selected", on ? "true" : "false");
          });
          panels.forEach(function (p) {
            p.hidden = p.getAttribute("data-panel") !== name;
          });
        });
      });
    });
  }

  function setupVideoSubtitles() {
    var langs = ["it", "en", "fr", "es"];
    var siteLang = (document.documentElement.lang || "it").toLowerCase();
    var initial = langs.indexOf(siteLang) !== -1 ? siteLang : "en";

    document.querySelectorAll(".video-wrap").forEach(function (wrap) {
      var video = wrap.querySelector("video");
      var select = wrap.querySelector(".video-sub-select");
      if (!video || !select || !video.textTracks) return;

      function apply(lang) {
        for (var i = 0; i < video.textTracks.length; i++) {
          var t = video.textTracks[i];
          var on = lang !== "off" && (t.language || t.srclang) === lang;
          t.mode = on ? "showing" : "disabled";
        }
      }

      select.value = initial;
      apply(initial);
      select.addEventListener("change", function () { apply(select.value); });
      video.addEventListener("loadedmetadata", function () { apply(select.value); });
    });
  }

  function setupReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  function setupYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* registration and deletion forms (registrati / privacy): one JSON POST to Formspree, only on submit */
  function setupRegForms() {
    var EMAIL = /^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/;
    document.querySelectorAll("form.reg-form").forEach(function (form) {
      function show(which) {
        form.querySelectorAll(".reg-msg").forEach(function (m) { m.hidden = m.getAttribute("data-msg") !== which; });
      }
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var email = (form.elements.email.value || "").trim();
        if (!EMAIL.test(email)) { show("email"); form.elements.email.focus(); return; }
        var consent = form.elements.consent;
        if (consent && !consent.checked) { show("consent"); consent.focus(); return; }
        var request = form.getAttribute("data-request") || "register";
        var now = new Date().toISOString();
        var data = { email: email, language: pageLang, request: request, source: "site", _gotcha: form.elements._gotcha.value };
        if (request === "register") {
          data.name = (form.elements.name.value || "").trim();
          data.company = (form.elements.company.value || "").trim();
          data.consent = "yes";
          data.consent_at = now;
          data._subject = "Forgia: nuova registrazione (sito)";
        } else {
          data.requested_at = now;
          data._subject = "Forgia: richiesta di cancellazione (sito)";
        }
        var btn = form.querySelector("button[type=submit]");
        if (btn) btn.disabled = true;
        show("");
        fetch(form.getAttribute("action"), {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data)
        }).then(function (r) {
          if (!r.ok) throw new Error(String(r.status));
          show("ok");
          form.querySelectorAll("input").forEach(function (i) { if (i.type === "checkbox") i.checked = false; else i.value = ""; });
        }).catch(function () {
          show("error");
        }).then(function () {
          if (btn) btn.disabled = false;
        });
      });
    });
  }


  document.addEventListener("DOMContentLoaded", function () {
    forwardLangQuery();
    setupNav();
    setupCopy();
    setupTabs();
    setupVideoSubtitles();
    setupReveal();
    setupYear();
    setupRegForms();
  });
})();
