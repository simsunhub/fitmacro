/* ==========================================================================
   landing.js — public intro page interactions, auth modal & theme toggle
   ========================================================================== */
(function (FM) {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var authModal = null;

  /* ---------- Theme toggle (shared fitmacro-theme key with app.html) ---------- */
  function syncThemeButton() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    var btn = $("themeToggle");
    if (!btn) return;
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0c0c0d" : "#ffffff");
  }

  function toggleTheme() {
    var root = document.documentElement;
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.classList.add("theme-switching");
    root.setAttribute("data-theme", next);
    root.setAttribute("data-bs-theme", next);
    try { localStorage.setItem("fitmacro-theme", next); } catch (e) {}
    syncThemeButton();
    setTimeout(function () { root.classList.remove("theme-switching"); }, 400);
  }

  /* ---------- Auth modal tabs & state ---------- */
  function setMode(mode) {
    var isSignup = mode === "signup", isReset = mode === "reset", isCode = mode === "code";
    var tabs = document.querySelector(".auth-tabs");
    if (tabs) tabs.hidden = isReset || isCode;
    $("resetForm").hidden = !isReset;
    $("recoveryPanel").hidden = !isCode;
    ["authOr", "authDemoBtn", "authDemoNote"].forEach(function (id) { if ($(id)) $(id).hidden = isReset || isCode; });
    $("tabLogin").classList.toggle("is-active", !isSignup);
    $("tabSignup").classList.toggle("is-active", isSignup);
    $("tabLogin").setAttribute("aria-selected", String(!isSignup));
    $("tabSignup").setAttribute("aria-selected", String(isSignup));
    $("loginForm").hidden = isSignup || isReset || isCode;
    $("signupForm").hidden = !isSignup;
    $("authTitle").textContent = isCode ? "Save your recovery code" : isReset ? "Reset your password"
      : isSignup ? "Create your account" : "Welcome back";
    $("authSub").textContent = isCode
      ? "Your account is ready. Keep this code to reset your password later."
      : isReset ? "Enter your email, the recovery code you saved at sign-up, and a new password."
      : isSignup ? "Your meals, workouts and progress stay saved under your own profile."
      : "Sign in to open your personal FitMacro tracker.";
    clearError();
  }

  function showError(msg) {
    var box = $("authError");
    box.textContent = msg;
    box.hidden = false;
  }

  function clearError() {
    var box = $("authError");
    box.textContent = "";
    box.hidden = true;
  }

  function openAuth(mode) {
    if (FM.auth.currentUser()) {
      window.location.href = "app.html";
      return;
    }
    setMode(mode || "login");
    $("loginForm").classList.remove("was-validated");
    $("signupForm").classList.remove("was-validated");
    $("resetForm").classList.remove("was-validated");
    authModal.show();
  }

  /* ---------- Update navbar / CTAs if user is already logged in ---------- */
  function syncSessionUI() {
    var user = FM.auth.currentUser();
    var guest = $("navGuest");
    var authed = $("navAuthed");
    var heroGuest = $("heroGuestActions");
    var heroAuthed = $("heroAuthedActions");
    if (guest) { guest.hidden = !!user; guest.classList.toggle("d-none", !!user); }
    if (authed) { authed.hidden = !user; authed.classList.toggle("d-none", !user); }
    if (heroGuest) { heroGuest.hidden = !!user; heroGuest.classList.toggle("d-none", !!user); }
    if (heroAuthed) { heroAuthed.hidden = !user; heroAuthed.classList.toggle("d-none", !user); }
    if (user && $("landingUserInitials")) {
      $("landingUserInitials").textContent = FM.auth.initials(user.name);
      if ($("landingUserName")) $("landingUserName").textContent = user.name;
      if ($("landingUserEmail")) $("landingUserEmail").textContent = user.email;
    }
    var resCta = $("resultsCta");
    if (resCta) resCta.textContent = user ? "Open tracker" : "Start your log";
  }

  function bind() {
    if ($("themeToggle")) $("themeToggle").addEventListener("click", toggleTheme);

    document.querySelectorAll("[data-auth]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openAuth(btn.dataset.auth);
      });
    });

    document.querySelectorAll("[data-demo-login]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        FM.auth.loginDemo();
        window.location.href = "app.html";
      });
    });

    document.querySelectorAll("[data-action='logout']").forEach(function (btn) {
      btn.addEventListener("click", function () {
        FM.auth.logout();
        syncSessionUI();
      });
    });

    $("tabLogin").addEventListener("click", function () { setMode("login"); $("lEmail").focus(); });
    $("tabSignup").addEventListener("click", function () { setMode("signup"); $("sName").focus(); });

    // Password show/hide toggles
    document.querySelectorAll("[data-toggle-pass]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var input = $(btn.dataset.togglePass);
        if (!input) return;
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      });
    });

    $("loginForm").addEventListener("submit", function (evt) {
      evt.preventDefault();
      clearError();
      var form = $("loginForm");
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        var bad = form.querySelector(":invalid");
        if (bad) bad.focus();
        return;
      }
      var res = FM.auth.login({
        email: $("lEmail").value,
        password: $("lPassword").value
      });
      if (!res.ok) { showError(res.error); return; }
      window.location.href = "app.html";
    });

    $("signupForm").addEventListener("submit", function (evt) {
      evt.preventDefault();
      clearError();
      var form = $("signupForm");
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        var bad = form.querySelector(":invalid");
        if (bad) bad.focus();
        return;
      }
      var res = FM.auth.register({
        name: $("sName").value,
        email: $("sEmail").value,
        password: $("sPassword").value
      });
      if (!res.ok) { showError(res.error); return; }
      $("recoveryCode").textContent = res.recoveryCode;
      setMode("code");
      syncSessionUI();
    });

    $("forgotLink").addEventListener("click", function () {
      setMode("reset");
      if ($("lEmail").value) $("rEmail").value = $("lEmail").value;
      $("rEmail").focus();
    });
    $("backToLogin").addEventListener("click", function () { setMode("login"); $("lEmail").focus(); });

    $("resetForm").addEventListener("submit", function (evt) {
      evt.preventDefault();
      clearError();
      var form = $("resetForm");
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        var bad = form.querySelector(":invalid");
        if (bad) bad.focus();
        return;
      }
      var res = FM.auth.resetPassword({
        email: $("rEmail").value,
        code: $("rCode").value,
        password: $("rPassword").value
      });
      if (!res.ok) { showError(res.error); return; }
      window.location.href = "app.html";
    });

    $("copyRecovery").addEventListener("click", function () {
      var code = $("recoveryCode").textContent, btn = $("copyRecovery");
      function done() { $("copyRecoveryText").textContent = "Copied"; }
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, function () {});
    });
    $("recoveryDone").addEventListener("click", function () { window.location.href = "app.html"; });
    $("authModal").addEventListener("hidden.bs.modal", function () {
      if (!$("recoveryPanel").hidden) window.location.href = "app.html";
    });

    $("authModal").addEventListener("shown.bs.modal", function () {
      var target = $("signupForm").hidden ? $("lEmail") : $("sName");
      if (target) target.focus();
    });
  }

  function start() {
    authModal = new bootstrap.Modal($("authModal"));
    syncThemeButton();
    syncSessionUI();
    bind();
    if (window.lucide) window.lucide.createIcons({ attrs: { width: 16, height: 16, "stroke-width": 1.75 } });

    // Open auth modal automatically if redirected from app.html (?auth=login or ?auth=signup)
    try {
      var params = new URLSearchParams(window.location.search);
      var req = params.get("auth");
      if ((req === "login" || req === "signup") && !FM.auth.currentUser()) {
        openAuth(req);
      }
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})(window.FitMacro = window.FitMacro || {});
