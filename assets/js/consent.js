/*
 * Consent-first Google Analytics 4 loader, shared by secotron.eu, docs.secotron.eu
 * and thomas.geens.be.
 *
 * Usage: <script src="/consent.js" data-ga="G-XXXXXXX" data-privacy="/privacy/" defer></script>
 *
 * Google's script is only loaded after the visitor clicks "Accept". The choice is kept in
 * localStorage ("sx-consent": "granted" | "denied"); nothing is stored before a choice.
 * Any element with [data-consent-settings] reopens the banner.
 */
(function () {
  "use strict";
  var me = document.currentScript;
  var GA = me && me.getAttribute("data-ga");
  var PRIVACY = (me && me.getAttribute("data-privacy")) || "/privacy/";
  var KEY = "sx-consent";
  if (!GA) return;

  var nl =
    (document.documentElement.lang || "").toLowerCase().indexOf("nl") === 0;
  var T = nl
    ? {
        text: "Deze site telt bezoeken met Google Analytics, alleen als u akkoord gaat. Geen advertenties.",
        accept: "Akkoord",
        decline: "Weigeren",
        more: "Privacy",
        label: "Cookie-instellingen",
      }
    : {
        text: "This site counts visits with Google Analytics, only if you agree. No ads.",
        accept: "Accept",
        decline: "Decline",
        more: "Privacy",
        label: "Cookie settings",
      };

  function get() {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  }
  function set(v) {
    try {
      localStorage.setItem(KEY, v);
    } catch (e) {}
  }

  var loaded = false;
  function loadGA() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA, { anonymize_ip: true });
    var s = document.createElement("script");
    s.async = true;
    s.src =
      "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA);
    document.head.appendChild(s);
  }

  function clearGACookies() {
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (name === "_ga" || name.indexOf("_ga_") === 0) {
        var host = location.hostname;
        var parts = host.split(".");
        var domains = [host, "." + host];
        if (parts.length > 2) domains.push("." + parts.slice(-2).join("."));
        domains.forEach(function (d) {
          document.cookie =
            name +
            "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=" +
            d;
        });
        document.cookie =
          name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
      }
    });
  }

  var bar;
  function css() {
    if (document.getElementById("sx-consent-css")) return;
    var st = document.createElement("style");
    st.id = "sx-consent-css";
    st.textContent =
      ".sx-consent{position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:2147483000;max-width:40rem;margin:0 auto;" +
      "display:flex;flex-wrap:wrap;align-items:center;gap:.75rem 1rem;padding:.9rem 1.1rem;border-radius:12px;" +
      "background:#151a35;color:#e4e6eb;border:1px solid rgba(62,146,204,.35);box-shadow:0 10px 30px rgba(0,0,0,.35);" +
      "font:14px/1.45 system-ui,-apple-system,'Segoe UI',sans-serif}" +
      ".sx-consent p{margin:0;flex:1 1 16rem}.sx-consent a{color:#b9dcf3}" +
      ".sx-consent .sx-b{display:flex;gap:.5rem}" +
      ".sx-consent button{cursor:pointer;border-radius:8px;padding:.45rem .9rem;font:inherit;font-weight:600;border:1px solid #3e92cc}" +
      ".sx-consent .sx-ok{background:#3e92cc;color:#0a0e27}.sx-consent .sx-no{background:transparent;color:#e4e6eb}" +
      "@media print{.sx-consent{display:none}}";
    document.head.appendChild(st);
  }

  function close() {
    if (bar) {
      bar.remove();
      bar = null;
    }
  }

  function open() {
    if (bar) return;
    css();
    bar = document.createElement("div");
    bar.className = "sx-consent";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", T.label);
    var p = document.createElement("p");
    p.textContent = T.text + " ";
    var a = document.createElement("a");
    a.href = PRIVACY;
    a.textContent = T.more;
    p.appendChild(a);
    var b = document.createElement("div");
    b.className = "sx-b";
    var no = document.createElement("button");
    no.type = "button";
    no.className = "sx-no";
    no.textContent = T.decline;
    var ok = document.createElement("button");
    ok.type = "button";
    ok.className = "sx-ok";
    ok.textContent = T.accept;
    no.addEventListener("click", function () {
      set("denied");
      clearGACookies();
      close();
      if (loaded) location.reload();
    });
    ok.addEventListener("click", function () {
      set("granted");
      close();
      loadGA();
    });
    b.appendChild(no);
    b.appendChild(ok);
    bar.appendChild(p);
    bar.appendChild(b);
    document.body.appendChild(bar);
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-consent-settings]");
    if (t) {
      e.preventDefault();
      open();
    }
  });

  function start() {
    var c = get();
    if (c === "granted") loadGA();
    else if (c !== "denied") open();
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();
