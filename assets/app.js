/* Forgia site — language switch, navigation, copy buttons, tabs, reveal */
(function () {
  "use strict";

  var STORE_KEY = "forgia.lang";
  var lang = "it";

  function readLang() {
    try {
      var fromUrl = new URLSearchParams(window.location.search).get("lang");
      if (fromUrl === "it" || fromUrl === "en") {
        localStorage.setItem(STORE_KEY, fromUrl);
        return fromUrl;
      }
      var saved = localStorage.getItem(STORE_KEY);
      if (saved === "it" || saved === "en") return saved;
    } catch (e) { /* private mode */ }
    return "it";
  }

  function rememberOriginals() {
    document.querySelectorAll("[data-en]").forEach(function (el) {
      if (el.dataset.it === undefined) el.dataset.it = el.innerHTML;
    });
    document.querySelectorAll("[data-en-content]").forEach(function (el) {
      if (el.dataset.itContent === undefined) el.dataset.itContent = el.getAttribute("content") || "";
    });
    document.querySelectorAll("[data-en-placeholder]").forEach(function (el) {
      if (el.dataset.itPlaceholder === undefined) el.dataset.itPlaceholder = el.getAttribute("placeholder") || "";
    });
    document.querySelectorAll("[data-en-aria-label]").forEach(function (el) {
      if (el.dataset.itAriaLabel === undefined) el.dataset.itAriaLabel = el.getAttribute("aria-label") || "";
    });
    document.querySelectorAll("[data-en-title]").forEach(function (el) {
      if (el.dataset.itTitle === undefined) el.dataset.itTitle = el.getAttribute("title") || "";
    });
    document.querySelectorAll("[data-en-href]").forEach(function (el) {
      if (el.dataset.itHref === undefined) el.dataset.itHref = el.getAttribute("href") || "";
    });
  }

  function applyLang(next) {
    lang = next === "en" ? "en" : "it";
    document.documentElement.lang = lang;
    document.documentElement.setAttribute("data-lang", lang);

    document.querySelectorAll("[data-en]").forEach(function (el) {
      el.innerHTML = lang === "en" ? el.dataset.en : el.dataset.it;
    });
    document.querySelectorAll("[data-en-content]").forEach(function (el) {
      el.setAttribute("content", lang === "en" ? el.dataset.enContent : el.dataset.itContent);
    });
    document.querySelectorAll("[data-en-placeholder]").forEach(function (el) {
      el.setAttribute("placeholder", lang === "en" ? el.dataset.enPlaceholder : el.dataset.itPlaceholder);
    });
    document.querySelectorAll("[data-en-aria-label]").forEach(function (el) {
      el.setAttribute("aria-label", lang === "en" ? el.dataset.enAriaLabel : el.dataset.itAriaLabel);
    });
    document.querySelectorAll("[data-en-title]").forEach(function (el) {
      el.setAttribute("title", lang === "en" ? el.dataset.enTitle : el.dataset.itTitle);
    });
    document.querySelectorAll("[data-en-href]").forEach(function (el) {
      el.setAttribute("href", lang === "en" ? el.dataset.enHref : el.dataset.itHref);
    });

    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      var active = btn.getAttribute("data-lang-btn") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* ignore */ }
  }

  function setupLang() {
    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.getAttribute("data-lang-btn"));
      });
    });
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
      btn.addEventListener("click", function () {
        var target = document.querySelector(btn.getAttribute("data-copy"));
        if (!target) return;
        copyText(target.innerText).then(function (ok) {
          btn.textContent = ok
            ? (lang === "en" ? (btn.dataset.copiedEn || "Copied") : (btn.dataset.copiedIt || "Copiato"))
            : (lang === "en" ? "Press Ctrl+C" : "Premi Ctrl+C");
          btn.classList.toggle("is-copied", ok);
          window.setTimeout(function () {
            btn.textContent = lang === "en" ? (btn.dataset.en || "Copy") : (btn.dataset.it || "Copia");
            btn.classList.remove("is-copied");
          }, 1900);
        });
      });
    });
  }

  function setupTabs() {
    document.querySelectorAll("[data-tabs]").forEach(function (group) {
      var buttons = group.querySelectorAll("[data-tab]");
      var panels = group.querySelectorAll("[data-panel]");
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
    rememberOriginals();
    setupLang();
    setupNav();
    setupCopy();
    setupTabs();
    setupReveal();
    setupYear();
    applyLang(readLang());
  });
})();
