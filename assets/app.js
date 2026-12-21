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

  document.addEventListener("DOMContentLoaded", function () {
    forwardLangQuery();
    setupNav();
    setupCopy();
    setupTabs();
    setupVideoSubtitles();
    setupReveal();
    setupYear();
  });
})();
