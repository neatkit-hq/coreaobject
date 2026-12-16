/* Corea Object showroom — language switcher (EN · KO · JA · ZH · FR · ES) */
(function () {
  "use strict";

  var I18N = window.COREA_I18N || {};
  var HTML_LANG = { en: "en", ko: "ko", ja: "ja", zh: "zh-Hans", "zh-tw": "zh-Hant", fr: "fr", es: "es", th: "th", vi: "vi" };
  var SHOP_LOCALE = { en: "en", ko: "kr", ja: "jp", zh: "en", "zh-tw": "en", fr: "en", es: "en", th: "en", vi: "en" };
  var OG_LOCALE = { en: "en_US", ko: "ko_KR", ja: "ja_JP", zh: "zh_CN", "zh-tw": "zh_TW", fr: "fr_FR", es: "es_ES", th: "th_TH", vi: "vi_VN" };
  var STORAGE_KEY = "coreaobject.lang";
  var current = "en";

  function nodes(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function shopBase(lang) {
    return "https://marpple.shop/" + (SHOP_LOCALE[lang] || "en") + "/coreaobject";
  }

  function readStoredLang() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function storeLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* storage may be blocked in some contexts — the page still works */
    }
  }

  function applyLanguage(lang, options) {
    if (!I18N[lang]) lang = "en";
    var save = !options || options.save !== false;
    var d = I18N[lang];
    current = lang;

    document.documentElement.setAttribute("lang", HTML_LANG[lang] || lang);
    document.documentElement.setAttribute("translate", "yes");
    document.documentElement.setAttribute("data-lang", lang);

    if (d["meta.title"]) document.title = d["meta.title"];
    var metaDesc = document.getElementById("metaDesc");
    if (metaDesc && d["meta.desc"]) metaDesc.setAttribute("content", d["meta.desc"]);
    var ogTitle = document.getElementById("ogTitle");
    if (ogTitle && d["meta.title"]) ogTitle.setAttribute("content", d["meta.title"]);
    var ogDesc = document.getElementById("ogDesc");
    if (ogDesc && d["meta.desc"]) ogDesc.setAttribute("content", d["meta.desc"]);
    var ogLocale = document.getElementById("ogLocale");
    if (ogLocale) ogLocale.setAttribute("content", OG_LOCALE[lang] || "en_US");

    nodes("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (Object.prototype.hasOwnProperty.call(d, key)) el.textContent = d[key];
    });

    nodes("[data-alt-key]").forEach(function (el) {
      var key = el.getAttribute("data-alt-key");
      if (Object.prototype.hasOwnProperty.call(d, key)) el.setAttribute("alt", d[key]);
    });

    nodes("[data-aria-key]").forEach(function (el) {
      var key = el.getAttribute("data-aria-key");
      if (Object.prototype.hasOwnProperty.call(d, key)) el.setAttribute("aria-label", d[key]);
    });

    var base = shopBase(lang);
    nodes(".shop-link").forEach(function (a) {
      a.setAttribute("href", base);
    });

    nodes(".product-link").forEach(function (a) {
      var key = a.getAttribute("data-product-key");
      var id = a.getAttribute("data-id");
      a.setAttribute("href", base + "/products/" + id);
      if (key && d[key + ".title"]) {
        a.setAttribute("aria-label", d[key + ".title"] + " — " + d["ui.view"]);
      }
    });

    var select = document.getElementById("langSelect");
    if (select && select.value !== lang) select.value = lang;

    if (save) storeLang(lang);

    document.documentElement.setAttribute("data-ready", "true");
  }

  function init() {
    var select = document.getElementById("langSelect");

    var lang = null;
    try {
      lang = new URLSearchParams(window.location.search).get("lang");
    } catch (e) {
      lang = null;
    }
    if (!lang || !I18N[lang]) lang = readStoredLang();
    if (!lang || !I18N[lang]) lang = "en";

    applyLanguage(lang, { save: false });

    if (select) {
      select.addEventListener("change", function () {
        applyLanguage(select.value);
      });
    }

    var header = document.getElementById("siteHeader");
    function onScroll() {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.__coreaobject = {
    applyLanguage: applyLanguage,
    current: function () { return current; }
  };
})();
