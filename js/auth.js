/* ==========================================================================
   auth.js — client-side authentication & per-user session management
   --------------------------------------------------------------------------
   Simulates a multi-user auth layer in localStorage until a backend/DB is
   connected. Each account gets its own isolated data key in store.js:
     fitmacro-users   → [{ id, name, email, salt, hash, rSalt, rHash, createdAt, isDemo }]
     (rSalt/rHash: hashed one-person recovery code used by "Forgot password")
     fitmacro-session → { userId, createdAt }
     fitmacro-state:<userId> → that user's meals, workouts, water, weights

   Includes a pre-seeded Demo account (demo@fitmacro.app / demo1234) so
   anyone can explore the full 7-day sample tracker in one click.
   ========================================================================== */
(function (FM) {
  "use strict";

  var USERS_KEY = "fitmacro-users";
  var SESSION_KEY = "fitmacro-session";
  var DEMO_USER = {
    id: "demo",
    name: "Demo Student",
    email: "demo@fitmacro.app",
    pass: "demo1234",
    isDemo: true
  };

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      // Private mode or storage quota exceeded
    }
  }

  /** Lightweight deterministic salted hash (works on both HTTPS and file://). */
  function hashPassword(password, salt) {
    var str = salt + "::" + String(password);
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }

  /* Recovery code: shown once, stored only as a salted hash. No server, so
     this code is the only way to reset a forgotten password. */
  var CODE_ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function makeCode() {
    var out = "", rnd = new Uint32Array(8);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(rnd);
    else for (var j = 0; j < 8; j++) rnd[j] = Math.floor(Math.random() * 4294967296);
    for (var i = 0; i < 8; i++) {
      out += CODE_ABC[rnd[i] % CODE_ABC.length];
      if (i === 3) out += "-";
    }
    return out;
  }
  function normCode(code) {
    return String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }
  function setRecovery(user) {
    var code = makeCode();
    user.rSalt = uid();
    user.rHash = hashPassword(normCode(code), user.rSalt);
    return code;
  }

  function uid() {
    return "u_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function cleanEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function getUsers() {
    var list = readJSON(USERS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function saveUsers(list) {
    writeJSON(USERS_KEY, list);
  }

  function ensureDemoUser() {
    var users = getUsers();
    var exists = users.some(function (u) { return u.id === DEMO_USER.id; });
    if (!exists) {
      var salt = "fm_demo_salt";
      users.push({
        id: DEMO_USER.id,
        name: DEMO_USER.name,
        email: DEMO_USER.email,
        salt: salt,
        hash: hashPassword(DEMO_USER.pass, salt),
        createdAt: Date.now(),
        isDemo: true
      });
      saveUsers(users);
    }
  }

  function publicUser(u) {
    if (!u) return null;
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      isDemo: !!u.isDemo
    };
  }

  function setSession(userId) {
    writeJSON(SESSION_KEY, { userId: userId, createdAt: Date.now() });
  }

  function currentUser() {
    ensureDemoUser();
    var sess = readJSON(SESSION_KEY, null);
    if (!sess || !sess.userId) return null;
    var u = getUsers().find(function (x) { return x.id === sess.userId; });
    return publicUser(u);
  }

  function initials(name) {
    var parts = String(name || "U").trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  }

  function register(data) {
    ensureDemoUser();
    var name = String(data.name || "").trim();
    var email = cleanEmail(data.email);
    var password = String(data.password || "");

    if (name.length < 2) return { ok: false, error: "Please enter your name (at least 2 characters)." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Please enter a valid email address." };
    if (password.length < 6) return { ok: false, error: "Password must be at least 6 characters." };

    var users = getUsers();
    if (users.some(function (u) { return cleanEmail(u.email) === email; })) {
      return { ok: false, error: "An account with this email already exists. Try logging in." };
    }

    var salt = uid();
    var user = {
      id: uid(),
      name: name,
      email: email,
      salt: salt,
      hash: hashPassword(password, salt),
      createdAt: Date.now(),
      isDemo: false
    };
    var code = setRecovery(user);
    users.push(user);
    saveUsers(users);
    setSession(user.id);
    return { ok: true, user: publicUser(user), recoveryCode: code };
  }

  function login(data) {
    ensureDemoUser();
    var email = cleanEmail(data.email);
    var password = String(data.password || "");
    var user = getUsers().find(function (u) { return cleanEmail(u.email) === email; });
    if (!user || user.hash !== hashPassword(password, user.salt)) {
      return { ok: false, error: "Incorrect email or password." };
    }
    setSession(user.id);
    return { ok: true, user: publicUser(user) };
  }

  /** Reset a forgotten password with the account's recovery code. */
  function resetPassword(data) {
    ensureDemoUser();
    var email = cleanEmail(data.email);
    var password = String(data.password || "");
    var users = getUsers();
    var user = users.find(function (u) { return cleanEmail(u.email) === email; });
    if (!user) return { ok: false, error: "No account with this email in this browser." };
    if (user.isDemo) return { ok: false, error: "The demo account password is demo1234." };
    if (!user.rHash) return { ok: false, error: "This account has no recovery code. It was created before codes existed." };
    if (user.rHash !== hashPassword(normCode(data.code), user.rSalt)) {
      return { ok: false, error: "That recovery code doesn't match this account." };
    }
    if (password.length < 6) return { ok: false, error: "Password must be at least 6 characters." };
    user.salt = uid();
    user.hash = hashPassword(password, user.salt);
    saveUsers(users);
    setSession(user.id);
    return { ok: true, user: publicUser(user) };
  }

  /** Make a new recovery code for the signed-in user (the old one stops working). */
  function newRecoveryCode() {
    var sess = readJSON(SESSION_KEY, null);
    var users = getUsers();
    var user = sess && users.find(function (u) { return u.id === sess.userId; });
    if (!user || user.isDemo) return null;
    var code = setRecovery(user);
    saveUsers(users);
    return code;
  }

  function loginDemo() {
    ensureDemoUser();
    setSession(DEMO_USER.id);
    return { ok: true, user: currentUser() };
  }

  function logout() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  function requireAuth() {
    if (currentUser()) return true;
    window.location.replace("index.html?auth=login");
    return false;
  }

  function storageKey() {
    var u = currentUser();
    return u ? "fitmacro-state:" + u.id : "fitmacro-state";
  }

  ensureDemoUser();

  FM.auth = {
    DEMO_EMAIL: DEMO_USER.email,
    DEMO_PASS: DEMO_USER.pass,
    currentUser: currentUser,
    initials: initials,
    register: register,
    login: login,
    resetPassword: resetPassword,
    newRecoveryCode: newRecoveryCode,
    loginDemo: loginDemo,
    logout: logout,
    requireAuth: requireAuth,
    storageKey: storageKey
  };
})(window.FitMacro = window.FitMacro || {});
