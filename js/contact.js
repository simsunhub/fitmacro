/* ==========================================================================
   contact.js — v8.6 "Get in touch" section and social links
   --------------------------------------------------------------------------
   Fill in CONTACT below. Any entry left empty is hidden on the page, both
   in the contact card and in the footer icons. The form has no server: it
   opens the visitor's email app with the message ready to send to
   CONTACT.email (the form is hidden until an email is set).
   ========================================================================== */
(function (FM) {
  "use strict";

  // v8.6: template values. Replace them with real ones; a "#" link keeps a
  // row visible but goes nowhere, an empty string hides the row.
  var CONTACT = {
    email: "hello@example.com",                                   // real address here
    phone: { text: "+90 500 000 00 00", href: "#" },             // e.g. "tel:+905000000000"
    instagram: { text: "@fitmacro", href: "#" },                  // e.g. "https://instagram.com/yourname"
    telegram: { text: "@fitmacro", href: "#" },                   // e.g. "https://t.me/yourname"
    tiktok: { text: "@fitmacro", href: "#" },
    youtube: { text: "FitMacro", href: "#" },
    linkedin: { text: "FitMacro", href: "#" }
  };
  FM.CONTACT = CONTACT;   // FM.contact.render() re-draws after a change

  var ICONS = { email: "mail", phone: "phone", instagram: "instagram", telegram: "send", tiktok: "music-2", youtube: "youtube", linkedin: "linkedin" };
  var NAMES = { email: "Email", phone: "Phone", instagram: "Instagram", telegram: "Telegram", tiktok: "TikTok", youtube: "YouTube", linkedin: "LinkedIn" };

  function clean(v) { return String(v || "").trim().replace(/^@/, ""); }

  /** href + visible text for one entry, or null when it is empty. */
  function linkFor(key) {
    var v = CONTACT[key];
    if (v && typeof v === "object") return v.text ? { href: v.href || "#", text: v.text, dead: !v.href || v.href === "#" } : null;
    v = clean(v);
    if (!v) return null;
    if (key === "email") return { href: "mailto:" + v, text: v };
    if (key === "phone") return { href: "tel:" + v.replace(/[^\d+]/g, ""), text: v };
    return { href: v, text: v.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") };
  }

  /** template links ("#") stay put instead of jumping to the top of the page */
  function wire(a, l) {
    a.href = l.href;
    if (l.dead) { a.removeAttribute("target"); a.addEventListener("click", function (e) { e.preventDefault(); }); }
  }

  function t(s) { return FM.i18n ? FM.i18n.t(s) : s; }

  function renderList() {
    document.querySelectorAll("[data-contact]").forEach(function (li) {
      var l = linkFor(li.getAttribute("data-contact"));
      li.hidden = !l;
      if (!l) return;
      wire(li.querySelector("a"), l);
      li.querySelector("[data-contact-text]").textContent = l.text;
    });
  }

  function renderFooter() {
    var box = document.getElementById("footerSocial");
    if (!box) return;
    box.innerHTML = "";
    Object.keys(ICONS).forEach(function (key) {
      if (key === "phone") return;          // footer row holds email + social only
      var l = linkFor(key);
      if (!l) return;
      var a = document.createElement("a");
      a.className = "social-icon si-" + key;
      if (key !== "email" && key !== "phone") { a.target = "_blank"; a.rel = "noopener"; }
      wire(a, l);
      a.setAttribute("aria-label", NAMES[key]);
      a.title = NAMES[key];
      a.innerHTML = '<i data-lucide="' + ICONS[key] + '"></i>';
      box.appendChild(a);
    });
  }

  function setupForm() {
    var form = document.getElementById("contactForm");
    if (!form) return;
    var to = clean(CONTACT.email);
    var card = form.closest(".contact-card");
    var col = card && card.parentElement;
    if (!to) {           // nothing to send to yet: show only the "Find us" card
      if (col) col.hidden = true;
      var other = document.querySelector(".card-social");
      var otherCol = other && other.closest("[class*='col-']");
      if (otherCol) otherCol.className = "col-12 col-lg-8 mx-auto";
      return;
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.classList.add("was-validated");
      if (!form.checkValidity()) return;
      var name = document.getElementById("cName").value.trim();
      var from = document.getElementById("cEmail").value.trim();
      var msg = document.getElementById("cMessage").value.trim();
      var subject = "FitMacro: " + t("message from") + " " + name;
      var body = msg + "\n\n— " + name + " <" + from + ">";
      window.location.href = "mailto:" + encodeURIComponent(to) +
        "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      var status = document.getElementById("contactStatus");
      if (status) status.textContent = t("Your email app should open now.");
    });
  }

  function init() {
    renderList();
    renderFooter();
    setupForm();
    if (window.lucide) window.lucide.createIcons();
  }

  FM.contact = { render: function () { renderList(); renderFooter(); if (window.lucide) window.lucide.createIcons(); } };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(window.FitMacro = window.FitMacro || {});
