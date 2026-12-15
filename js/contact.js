/* ==========================================================================
   contact.js — v8.5 "Get in touch" section and social links
   --------------------------------------------------------------------------
   Fill in CONTACT below. Any entry left empty is hidden on the page, both
   in the contact card and in the footer icons. The form has no server: it
   opens the visitor's email app with the message ready to send to
   CONTACT.email (the form is hidden until an email is set).
   ========================================================================== */
(function (FM) {
  "use strict";

  var CONTACT = {
    email: "",                                          // e.g. hello@example.com
    instagram: "",                                      // handle without @
    telegram: "",                                       // handle without @
    linkedin: "",                                       // full profile URL
    youtube: "",                                        // full channel URL
    github: "https://github.com/simsunhub/fitmacro"     // full URL
  };
  FM.CONTACT = CONTACT;   // FM.contact.render() re-draws after a change

  var ICONS = { email: "mail", instagram: "instagram", telegram: "send", linkedin: "linkedin", youtube: "youtube", github: "github" };
  var NAMES = { email: "Email", instagram: "Instagram", telegram: "Telegram", linkedin: "LinkedIn", youtube: "YouTube", github: "GitHub" };

  function clean(v) { return String(v || "").trim().replace(/^@/, ""); }

  /** href + visible text for one entry, or null when it is empty. */
  function linkFor(key) {
    var v = clean(CONTACT[key]);
    if (!v) return null;
    switch (key) {
      case "email": return { href: "mailto:" + v, text: v };
      case "instagram": return { href: "https://instagram.com/" + v, text: "@" + v };
      case "telegram": return { href: "https://t.me/" + v, text: "@" + v };
      default: return { href: v, text: v.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") };
    }
  }

  function t(s) { return FM.i18n ? FM.i18n.t(s) : s; }

  function renderList() {
    document.querySelectorAll("[data-contact]").forEach(function (li) {
      var l = linkFor(li.getAttribute("data-contact"));
      li.hidden = !l;
      if (!l) return;
      var a = li.querySelector("a");
      a.href = l.href;
      li.querySelector("[data-contact-text]").textContent = l.text;
    });
  }

  function renderFooter() {
    var box = document.getElementById("footerSocial");
    if (!box) return;
    box.innerHTML = "";
    Object.keys(ICONS).forEach(function (key) {
      var l = linkFor(key);
      if (!l) return;
      var a = document.createElement("a");
      a.className = "social-icon si-" + key;
      a.href = l.href;
      if (key !== "email") { a.target = "_blank"; a.rel = "noopener"; }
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
