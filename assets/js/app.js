/* Corea Object showroom — language switcher (EN · KO · JA · ZH · FR · ES · TH · VI)
   + temporary shop state while the Marpple Shop store is under review.

   ── SHOP STATUS ─────────────────────────────────────────────────────────────
   Marpple Shop rejected the first application and the strengthened
   re-application is under review (submitted 2026-12-18, 2–5 business days).
   Until `https://marpple.shop/kr/coreaobject` answers again, every shop and
   product button is shown as "opening soon" and opens a short notice instead
   of a 404 page.

   TO REOPEN (≈1 minute): set SHOP_OPEN to true below, commit and push.
   Nothing else needs to change — each product keeps its Marpple product ID in
   `data-id` on its `.product-link` elements in index.html, and the shop URL is
   rebuilt from the language map below exactly as before.
   ───────────────────────────────────────────────────────────────────────── */
(function () {
  "use strict";

  var SHOP_OPEN = false;

  var I18N = window.COREA_I18N || {};
  var HTML_LANG = { en: "en", ko: "ko", ja: "ja", zh: "zh-Hans", "zh-tw": "zh-Hant", fr: "fr", es: "es", th: "th", vi: "vi" };
  var SHOP_LOCALE = { en: "en", ko: "kr", ja: "jp", zh: "en", "zh-tw": "en", fr: "en", es: "en", th: "en", vi: "en" };
  var OG_LOCALE = { en: "en_US", ko: "ko_KR", ja: "ja_JP", zh: "zh_CN", "zh-tw": "zh_TW", fr: "fr_FR", es: "es_ES", th: "th_TH", vi: "vi_VN" };
  var STORAGE_KEY = "coreaobject.lang";
  var current = "en";
  var toastTimer = null;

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

  /* The element whose text carries the button label: the link itself (footer)
     or the inner span (header, hero, visit, cards). */
  function labelTarget(a) {
    if (a.hasAttribute("data-i18n")) return a;
    return a.querySelector("[data-i18n]");
  }

  function rememberLabels() {
    nodes(".shop-link, .product-link").forEach(function (a) {
      if (a.hasAttribute("data-label-key")) return;
      var el = labelTarget(a);
      if (el && el.getAttribute("data-i18n")) {
        a.setAttribute("data-label-key", el.getAttribute("data-i18n"));
      }
    });
  }

  function showToast(lang) {
    var toast = document.getElementById("shopToast");
    if (!toast) return;
    var d = I18N[lang || current] || I18N.en || {};
    toast.textContent = d["ui.soonToast"] || "";
    toast.hidden = false;
    /* force reflow so the transition runs when the toast is shown again */
    void toast.offsetWidth;
    toast.classList.add("is-on");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-on");
      window.setTimeout(function () { toast.hidden = true; }, 260);
    }, 3600);
  }

  /* Swaps the label keys and URLs between "shop open" and "under review",
     before the generic i18n pass fills in the text. */
  function applyShopState(lang) {
    var base = shopBase(lang);
    var open = SHOP_OPEN === true;

    rememberLabels();

    nodes(".shop-link").forEach(function (a) {
      var el = labelTarget(a);
      var key = a.getAttribute("data-label-key");
      if (open) {
        a.setAttribute("href", base);
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener");
        a.removeAttribute("aria-disabled");
        a.removeAttribute("role");
        a.removeAttribute("tabindex");
        a.classList.remove("is-soon");
        if (el && key) el.setAttribute("data-i18n", key);
      } else {
        a.removeAttribute("href");
        a.removeAttribute("target");
        a.setAttribute("role", "link");
        a.setAttribute("tabindex", "0");
        a.setAttribute("aria-disabled", "true");
        a.classList.add("is-soon");
        if (el) el.setAttribute("data-i18n", "ui.soon");
      }
    });

    nodes(".product-link").forEach(function (a) {
      var el = labelTarget(a);
      var key = a.getAttribute("data-label-key");
      var id = a.getAttribute("data-id");
      if (open) {
        a.setAttribute("href", base + "/products/" + id);
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener");
        a.removeAttribute("aria-disabled");
        a.removeAttribute("role");
        a.removeAttribute("tabindex");
        a.classList.remove("is-soon");
        if (el && key) el.setAttribute("data-i18n", key);
      } else {
        a.removeAttribute("href");
        a.removeAttribute("target");
        a.setAttribute("role", "link");
        a.setAttribute("tabindex", "0");
        a.setAttribute("aria-disabled", "true");
        a.classList.add("is-soon");
        if (el) el.setAttribute("data-i18n", "ui.soon");
      }
    });

    nodes(".card").forEach(function (card) {
      var badge = card.querySelector(".card__soon");
      if (open) {
        card.classList.remove("is-soon");
        if (badge) badge.parentNode.removeChild(badge);
        return;
      }
      card.classList.add("is-soon");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "card__soon";
        badge.setAttribute("data-i18n", "ui.soonBadge");
        card.insertBefore(badge, card.firstChild);
      }
      badge.setAttribute("data-i18n", "ui.soonBadge");
    });

    var band = document.getElementById("shopStatus");
    if (band) band.hidden = open;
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

    /* Shop buttons and product cards first, so the i18n pass below fills in
       whatever label the current shop state asks for. */
    applyShopState(lang);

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

    /* Product card labels: the title plus the current action wording. */
    var action = SHOP_OPEN === true ? (d["ui.view"] || "") : (d["ui.soon"] || "");
    nodes(".card").forEach(function (card) {
      var key = card.getAttribute("data-key");
      if (!key || !d[key + ".title"]) return;
      nodes(".product-link", card).forEach(function (a) {
        a.setAttribute("aria-label", d[key + ".title"] + " — " + action);
      });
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

    /* While the shop is closed the buttons explain themselves instead of
       leading to a 404 page. */
    function soonTarget(event) {
      var el = event.target;
      while (el && el !== document) {
        if (el.classList && (el.classList.contains("shop-link") || el.classList.contains("product-link")) && el.classList.contains("is-soon")) {
          return el;
        }
        el = el.parentNode;
      }
      return null;
    }
    document.addEventListener("click", function (event) {
      var target = soonTarget(event);
      if (!target) return;
      event.preventDefault();
      showToast();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return;
      var target = soonTarget(event);
      if (!target) return;
      event.preventDefault();
      showToast();
    });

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
    current: function () { return current; },
    shopOpen: function () { return SHOP_OPEN === true; }
  };
})();
