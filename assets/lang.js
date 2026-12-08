(function () {
  var STORAGE_KEY = "teralab.lang";

  function preferredLang() {
    var saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (e) {}
    if (saved) return saved;
    var languages = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || "en"];
    for (var i = 0; i < languages.length; i++) {
      var code = String(languages[i] || "").toLowerCase();
      if (code.indexOf("ja") === 0) return "ja";
      if (code.indexOf("en") === 0) return "en";
    }
    return "en";
  }

  function isCrawler() {
    return /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|whatsapp|telegram/i.test(
      navigator.userAgent || ""
    );
  }

  function alternateMap() {
    var links = document.querySelectorAll('link[rel="alternate"][hreflang]');
    var map = {};
    for (var i = 0; i < links.length; i++) {
      var lang = links[i].getAttribute("hreflang");
      var href = links[i].getAttribute("href");
      if (!lang || !href || lang === "x-default") continue;
      map[lang.toLowerCase()] = href;
    }
    return map;
  }

  function absoluteUrl(href) {
    try {
      return new URL(href, window.location.href).href;
    } catch (e) {
      return href;
    }
  }

  function currentPageLang() {
    return (document.documentElement.lang || "en").toLowerCase().slice(0, 2);
  }

  function maybeRedirect() {
    if (isCrawler()) return;
    var map = alternateMap();
    if (!map.en && !map.ja) return;
    var want = preferredLang();
    var target = map[want] || map.en;
    if (!target) return;
    var targetAbs = absoluteUrl(target);
    if (targetAbs === window.location.href) return;
    // Same path language already matches
    if (want === currentPageLang() && map[want] && absoluteUrl(map[want]) === window.location.href) {
      return;
    }
    // Only auto-redirect when the preferred language page differs from current URL
    if (absoluteUrl(map[currentPageLang()] || "") === window.location.href && want === currentPageLang()) {
      return;
    }
    if (want !== currentPageLang() && map[want]) {
      window.location.replace(absoluteUrl(map[want]));
    }
  }

  function bindSwitcher() {
    var nodes = document.querySelectorAll("[data-lang-switch]");
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].addEventListener("click", function (ev) {
        var lang = ev.currentTarget.getAttribute("data-lang-switch");
        if (!lang) return;
        try {
          localStorage.setItem(STORAGE_KEY, lang);
        } catch (e) {}
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      bindSwitcher();
      maybeRedirect();
    });
  } else {
    bindSwitcher();
    maybeRedirect();
  }
})();
