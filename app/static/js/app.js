/* MNH Discharge Records - single-page app, no build step.
   All user data is inserted via textContent / DOM APIs, never innerHTML. */
"use strict";

/* ---------- Icons (vendored from Phosphor Icons, MIT license) ---------- */

const ICONS = {
  caret: '<svg width="12" height="12" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M48 96l80 80 80-80"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M224 128a8 8 0 0 1-8 8h-80v80a8 8 0 0 1-16 0v-80H40a8 8 0 0 1 0-16h80V40a8 8 0 0 1 16 0v80h80a8 8 0 0 1 8 8Z"/></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M229.66 218.34l-50.07-50.06a88.11 88.11 0 1 0-11.31 11.31l50.06 50.07a8 8 0 0 0 11.32-11.32ZM40 112a72 72 0 1 1 72 72a72.08 72.08 0 0 1-72-72Z"/></svg>',
  "arrow-left": '<svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M224 128a8 8 0 0 1-8 8H59.31l58.35 58.34a8 8 0 0 1-11.32 11.32l-72-72a8 8 0 0 1 0-11.32l72-72a8 8 0 0 1 11.32 11.32L59.31 120H216a8 8 0 0 1 8 8Z"/></svg>',
  trash: '<svg width="15" height="15" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216 48h-40v-8a24 24 0 0 0-24-24h-48a24 24 0 0 0-24 24v8H40a8 8 0 0 0 0 16h8v144a16 16 0 0 0 16 16h128a16 16 0 0 0 16-16V64h8a8 8 0 0 0 0-16ZM96 40a8 8 0 0 1 8-8h48a8 8 0 0 1 8 8v8H96Zm96 168H64V64h128Zm-80-104v64a8 8 0 0 1-16 0v-64a8 8 0 0 1 16 0Zm48 0v64a8 8 0 0 1-16 0v-64a8 8 0 0 1 16 0Z"/></svg>',
  sparkle: '<svg width="15" height="15" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M197.58 129.06l-51.61-19l-19-51.65a15.92 15.92 0 0 0-29.88 0L78.07 110l-51.65 19a15.92 15.92 0 0 0 0 29.88L78 178l19 51.62a15.92 15.92 0 0 0 29.88 0L146 178l51.65-19a15.92 15.92 0 0 0 0-29.88ZM140.39 163a15.87 15.87 0 0 0-9.43 9.43l-19 51.46L93 172.39a15.87 15.87 0 0 0-9.39-9.39l-51.46-19l51.46-19a15.87 15.87 0 0 0 9.39-9.39l19-51.46l19 51.46a15.87 15.87 0 0 0 9.39 9.39l51.46 19ZM144 40a8 8 0 0 1 8-8h16V16a8 8 0 0 1 16 0v16h16a8 8 0 0 1 0 16h-16v16a8 8 0 0 1-16 0V48h-16a8 8 0 0 1-8-8Zm104 48a8 8 0 0 1-8 8h-8v8a8 8 0 0 1-16 0v-8h-8a8 8 0 0 1 0-16h8v-8a8 8 0 0 1 16 0v8h8a8 8 0 0 1 8 8Z"/></svg>',
  copy: '<svg width="15" height="15" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216 32H88a8 8 0 0 0-8 8v40H40a8 8 0 0 0-8 8v128a8 8 0 0 0 8 8h128a8 8 0 0 0 8-8v-40h40a8 8 0 0 0 8-8V40a8 8 0 0 0-8-8Zm-56 176H48V96h112Zm48-48h-32V88a8 8 0 0 0-8-8H96V48h112Z"/></svg>',
  user: '<svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M230.92 212c-15.23-26.33-38.7-45.21-66.09-54.16a72 72 0 1 0-73.66 0c-27.39 8.94-50.86 27.82-66.09 54.16a8 8 0 1 0 13.85 8c18.84-32.56 52.14-52 89.07-52s70.23 19.44 89.07 52a8 8 0 1 0 13.85-8ZM72 96a56 56 0 1 1 56 56a56.06 56.06 0 0 1-56-56Z"/></svg>',
  "sign-out": '<svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M112 216a8 8 0 0 1-8 8H48a16 16 0 0 1-16-16V48a16 16 0 0 1 16-16h56a8 8 0 0 1 0 16H48v160h56a8 8 0 0 1 8 8Zm109.66-93.66l-40-40a8 8 0 0 0-11.32 11.32L196.69 120H104a8 8 0 0 0 0 16h92.69l-26.35 26.34a8 8 0 0 0 11.32 11.32l40-40a8 8 0 0 0 0-11.32Z"/></svg>',
};

// Line icons drawn on the same 256 grid.
for (const [name, shape] of Object.entries({
  draft: '<path d="M92 216H40v-52L168 36l52 52zM136 68l52 52"/>',
  records: '<path d="M88 64h128M88 128h128M88 192h128M44 64h1M44 128h1M44 192h1"/>',
  users: '<circle cx="96" cy="100" r="44"/><path d="M24 204c14-34 40-52 72-52s58 18 72 52M164 58a44 44 0 0 1 0 84M196 158c17 8 29 24 36 46"/>',
  clock: '<circle cx="128" cy="128" r="96"/><path d="M128 72v56h48"/>',
  key: '<circle cx="168" cy="88" r="48"/><path d="M134 122l-90 90M72 184l28 28"/>',
  print: '<path d="M64 80V40h128v40M64 176H32V80h192v96h-32M64 144h128v72H64z"/>',
  save: '<path d="M40 40h132l44 44v132H40zM80 216v-68h96v68M88 40v40h64"/>',
  close: '<path d="M200 56L56 200M200 200L56 56"/>',
  open: '<path d="M216 104V40h-64M136 120l80-80M184 144v64H48V72h64"/>',
  swap: '<path d="M176 48l32 32-32 32M48 80h160M80 208l-32-32 32-32M208 176H48"/>',
  warning: '<path d="M128 36l104 180H24zM128 104v48M128 184v1"/>',
  calendar: '<path d="M40 56h176v152H40zM40 104h176M88 32v40M168 32v40M96 156l24 22 42-42"/>',
  check: '<path d="M40 144l56 56L224 72"/>',
  female: '<circle cx="128" cy="92" r="60"/><path d="M128 152v80M92 194h72"/>',
  male: '<circle cx="104" cy="152" r="60"/><path d="M146 110l70-70M156 40h60v60"/>',
})) {
  ICONS[name] = '<svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" ' +
    'stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + shape + "</svg>";
}

function renderIcons(root) {
  (root || document).querySelectorAll("[data-icon]").forEach((span) => {
    const svg = ICONS[span.dataset.icon];
    if (svg) span.innerHTML = svg; // trusted constant strings only
  });
}

/* ---------- Small DOM helpers ---------- */

const $ = (id) => document.getElementById(id);

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined) node.setAttribute(k, v);
  }
  for (const child of children) {
    if (child === null || child === undefined) continue;
    node.append(child);
  }
  return node;
}

function iconEl(name) {
  const span = el("span");
  span.innerHTML = ICONS[name] || "";
  span.style.lineHeight = "0";
  return span;
}

// An icon standing in for a word: the word shows on hover and is read aloud.
function iconLabel(name, label, className) {
  const span = iconEl(name);
  span.className = "icon-label " + (className || "");
  span.title = label;
  span.setAttribute("role", "img");
  span.setAttribute("aria-label", label);
  return span;
}

// "♀ b. 26 Feb 2023": the sex as an icon, then the other details as text.
function patientDetails(patient, details, separator) {
  const label = { F: "Female", M: "Male" }[patient.sex];
  const text = [label ? null : patient.sex, ...details].filter(Boolean).join(separator);
  if (!label) return [text || "No details on file"];
  return [iconLabel(label.toLowerCase(), label, "is-sex"), text];
}

function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

function toast(message, isError) {
  const host = $("toast-host");
  const node = el("div", {
    class: "toast" + (isError ? " toast-error" : ""), role: isError ? "alert" : "status", text: message,
  });
  host.append(node);
  setTimeout(() => node.remove(), isError ? Math.max(5200, message.length * 70) : 2600);
}

function fmtDate(iso) {
  if (!iso) return "";
  // A bare date would be read as UTC, which is the day before in the Americas.
  const d = new Date(iso.length === 10 ? iso + "T00:00" : iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    .replace("Sept", "Sep"); // as on the printed card
}

// A date of birth as dd/mm/yy: "2023-02-26" gives "26/02/23".
function fmtDob(iso) {
  const [, year, month, day] = /^\d\d(\d\d)-(\d\d)-(\d\d)/.exec(iso || "") || [];
  return day ? day + "/" + month + "/" + year : "";
}

// Server timestamps are naive UTC ("2026-09-13T10:22:01"); mark them so the
// browser shows local time.
function fmtDateTime(iso) {
  if (!iso) return "";
  const d = new Date(/[zZ]|[+-]\d\d:\d\d$/.test(iso) ? iso : iso + "Z");
  if (Number.isNaN(d.getTime())) return "";
  return fmtDate(d) + ", " + d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function showError(id, message) {
  const node = $(id);
  node.textContent = message || "";
  node.classList.toggle("hidden", !message);
}

// A disabled button drops the keyboard focus; hand it back once the work is done.
function returnFocus(node) {
  if (node && node.isConnected && !node.disabled && document.activeElement === document.body) node.focus();
}

async function withBusy(button, task) {
  if (!button || button.disabled) return undefined;
  const focused = document.activeElement;
  button.disabled = true;
  try {
    return await task();
  } finally {
    button.disabled = false;
    returnFocus(focused);
  }
}

async function guardedSubmit(form, task) {
  if (form.dataset.busy === "1") return;
  form.dataset.busy = "1";
  const buttons = form.querySelectorAll('button[type="submit"]');
  buttons.forEach((b) => { b.disabled = true; });
  try {
    await task();
  } finally {
    delete form.dataset.busy;
    buttons.forEach((b) => { b.disabled = false; });
  }
}

/* ---------- API ---------- */

// "body.treatment_items.0.drug: String should have…" in the words on the screen.
function validationMessage(problem) {
  const key = String((problem.loc || []).filter((part) => typeof part === "string").pop() || "");
  const column = TX_COLUMNS.find(([name]) => name === key);
  const label = document.querySelector('label[for="f-' + key + '"], label[for="pp-' + key + '"]');
  const name = column ? column[1] : label ? label.textContent.trim() : key.replace(/_/g, " ");
  const longest = /at most (\d+) character/.exec(problem.msg);
  const text = longest ? "use " + longest[1] + " characters or fewer"
    : problem.msg.replace(/^Value error, /, "");
  return (name ? name[0].toUpperCase() + name.slice(1) + ": " : "") + text;
}

async function api(path, options) {
  const opts = options || {};
  if (opts.json !== undefined) {
    opts.method = opts.method || "POST";
    opts.headers = Object.assign({ "Content-Type": "application/json" }, opts.headers);
    opts.body = JSON.stringify(opts.json);
    delete opts.json;
  }
  let res;
  try {
    res = await fetch(path, opts);
  } catch (_) {
    throw new Error("The server could not be reached. Check the internet connection and try again.");
  }
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const data = await res.json();
      if (typeof data.detail === "string") detail = data.detail;
      else if (Array.isArray(data.detail) && data.detail[0]) {
        detail = validationMessage(data.detail[0]);
      }
    } catch (_) { /* keep statusText */ }
    if (res.status === 401 && !path.startsWith("/api/auth/login")) {
      handleUnauthenticated();
      detail = "Signed out. Sign in and try again.";
    }
    const err = new Error(detail);
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) return null;
  return res.json();
}

/* ---------- App state ---------- */

const state = {
  user: null,           // logged-in user from /api/auth/me
  previousUser: null,
  focusBeforeLogin: null, // where to return after signing back in
  booted: false,        // app views wired up (once, after first login)
  recordId: null,       // saved record id, null = unsaved new record
  viewSeq: 0,           // counts page changes, so a late response never fills the wrong page
  recordLoading: false, // the form is waiting for its record: no edits, save or print
  savePromise: null,    // the save in progress; leaving the page waits for it
  recordDeleted: false, // editor is showing a soft-deleted record (read-only)
  patient: null,        // locked patient object, null = creating a new patient
  profilePatient: null, // patient shown on the profile view
  dirty: false,
  editSeq: 0,           // counts edits, so typing during a save stays unsaved
  listHash: "#/",       // the page Back returns to from a record
  pageHash: "#/",       // address of the page on screen
  editorHash: "",       // address of the open form, restored if leaving is cancelled
  profileEdits: 0,      // counts profile edits, so typing during a save stays unsaved
  profileDirty: false,  // unsaved edits on the patient profile
  autoAge: "",          // the age last filled in from the date of birth
  listLimit: 30,        // records shown on the home list
  matchAvailable: true, // set false when /api/match reports the model is down
  lastMatchKey: "",
  matchRequestSeq: 0,    // guards against out-of-order responses overwriting newer ones
  matchPanelCollapsed: localStorage.getItem("mnh:matchPanelCollapsed") === "1",
  audit: { shown: 0, nextBeforeId: null, params: {}, loading: false, seq: 0 },
  draft: { enabled: false, busy: false, seq: 0, result: null }, // AI course-in-hospital draft
  patientSeq: 0,        // guards the patient list the same way
  followUpSeq: 0,       // guards the follow-up list the same way
  listSeq: 0,           // guards the home list against out-of-order search responses
  dxCodes: [],          // ICD-10-CM codes chosen for this record: [{code, title}]
  copiedDoses: [],      // medicines copied in from other patients: [{weight, age, rows, advice}]
  dosesCheckedAt: null, // this patient's weight when "Doses checked" was pressed
  codeSeq: 0,           // guards code suggestions against out-of-order responses
};

const isAdmin = () => Boolean(state.user && state.user.role === "admin");

const SCALAR_FIELDS = [
  "ipd_number", "ward", "age_at_admission", "weight", "height",
  "diagnosis", "history",
  "examination_findings", "temperature", "pulse", "bp", "resp_rate",
  "spo2", "throat_findings", "respiratory_system", "cvs_system",
  "abdominal_exam", "cns_system", "investigations", "course_in_hospital",
  "advice", "follow_up_notes", "doctor_name",
];
const DATE_FIELDS = ["admission_date", "discharge_date", "follow_up_date"];
// Checkbox signs: ticked saves "yes", unticked saves "no".
const SIGN_FIELDS = [
  "pallor", "icterus", "rash", "cyanosis", "meningeal_signs", "dehydration_signs",
];

/* ---------- Authentication ---------- */

function setUser(user) {
  state.user = user;
  const admin = isAdmin();
  if (user) {
    $("user-name").textContent = user.display_name;
    $("menu-name").textContent = user.display_name;
    $("user-role").textContent = user.role === "admin" ? "Admin" : "Staff";
    $("user-role").classList.toggle("is-admin", admin);
  }
  document.querySelectorAll(".admin-only").forEach((node) => node.classList.toggle("hidden", !admin));
}

function setBackgroundInert(inert) {
  $("appbar").inert = inert;
  $("page").inert = inert;
}

function showLogin(resume) {
  document.querySelectorAll("dialog[open]").forEach((dlg) => dlg.close());
  state.focusBeforeLogin = resume ? document.activeElement : null;
  $("login-resume").classList.toggle("hidden", !resume);
  $("login-resume-work").classList.toggle("hidden", !(resume && unsavedView()));
  showError("login-error", "");
  $("login-password").value = "";
  if (!resume) {
    $("appbar").classList.add("hidden");
    $("page").classList.add("hidden");
    $("login-username").value = "";
  } else if (state.previousUser && !$("login-username").value) {
    $("login-username").value = state.previousUser.username;
  }
  setBackgroundInert(true);
  $("login-overlay").classList.remove("hidden");
  ($("login-username").value ? $("login-password") : $("login-username")).focus();
}

function hideLogin() {
  $("login-overlay").classList.add("hidden");
  setBackgroundInert(false);
  $("appbar").classList.remove("hidden");
  $("page").classList.remove("hidden");
  returnFocusAfterLogin();
}

function returnFocusAfterLogin() {
  const node = state.focusBeforeLogin;
  state.focusBeforeLogin = null;
  if (node && node.isConnected && node !== document.body) node.focus();
}

function handleUnauthenticated() {
  const wasSignedIn = Boolean(state.user);
  if (wasSignedIn) {
    state.previousUser = { id: state.user.id, username: state.user.username };
    state.user = null;
    showLogin(true);
  } else if ($("login-overlay").classList.contains("hidden")) {
    showLogin(false);
  }
}

function bootErrorMessage(err) {
  if (err && err.status) {
    return "The server could not check your session (" + err.message +
      "). Wait a minute, then sign in or reload the page.";
  }
  return "Could not reach the server. Check the internet connection, then reload the page.";
}

async function submitLogin(event) {
  event.preventDefault();
  const username = $("login-username").value.trim();
  const password = $("login-password").value;
  if (!username || !password) {
    showError("login-error", "Enter your username and password.");
    return;
  }
  $("login-submit").disabled = true;
  showError("login-error", "");
  let user;
  try {
    user = await api("/api/auth/login", { json: { username, password } });
  } catch (err) {
    showError("login-error", err.status ? err.message : bootErrorMessage(err));
    $("login-password").value = "";
    $("login-password").focus();
    return;
  } finally {
    $("login-submit").disabled = false;
  }
  const resuming = !$("login-resume").classList.contains("hidden");
  if (resuming && state.previousUser && user.id !== state.previousUser.id) {
    state.dirty = false;
    state.profileDirty = false;
    location.replace("/");
    return;
  }
  setUser(user);
  hideLogin();
  if (!state.booted) {
    startApp();
  } else if (resuming) {
    if (unsavedView()) toast("Signed in again. Press Save to keep your changes.");
    else route();
  }
}

async function logout() {
  if (unsavedView()) {
    const ok = await confirmDialog(
      "Discard unsaved changes?",
      "This page has changes that are not saved. Signing out now throws them away.",
      "Sign out anyway", true,
    );
    if (!ok) return;
  }
  await withBusy($("btn-logout"), async () => {
    try { await api("/api/auth/logout", { method: "POST" }); } catch (_) { }
    state.user = null;
    state.dirty = false;
    state.profileDirty = false;
    location.replace("/");
  });
}

async function submitPasswordChange(event) {
  event.preventDefault();
  const current = $("pw-current").value;
  const fresh = $("pw-new").value;
  if (fresh.length < 12) { showError("pw-error", "New password must be at least 12 characters."); return; }
  if (fresh !== $("pw-repeat").value) { showError("pw-error", "The new passwords do not match."); return; }
  await guardedSubmit($("form-password"), async () => {
    try {
      await api("/api/auth/password", { json: { current_password: current, new_password: fresh } });
    } catch (err) {
      showError("pw-error", err.message);
      return;
    }
    $("dlg-password").close();
    toast("Password changed. Other devices were signed out.");
  });
}

/* ---------- Dialog helpers ---------- */

function openDialog(id, onOpen) {
  const dlg = $(id);
  dlg.querySelectorAll(".field-error").forEach((n) => n.classList.add("hidden"));
  dlg.querySelectorAll("input").forEach((i) => { i.value = ""; });
  if (onOpen) onOpen(dlg);
  dlg.showModal();
  const first = dlg.querySelector("input, select");
  if (first) first.focus();
}

let confirmResolver = null;

// Resolves true (OK), false (cancelled) or "alt" (the optional third button).
function confirmDialog(title, message, okLabel, danger, altLabel) {
  if (confirmResolver) { confirmResolver(false); confirmResolver = null; }
  $("confirm-title").textContent = title;
  $("confirm-message").textContent = message;
  const ok = $("confirm-ok");
  ok.textContent = okLabel || "Confirm";
  ok.className = danger ? "btn-danger" : "btn-primary";
  $("confirm-alt").textContent = altLabel || "";
  $("confirm-alt").classList.toggle("hidden", !altLabel);
  return new Promise((resolve) => {
    confirmResolver = resolve;
    $("dlg-confirm").showModal();
    ok.focus();
  });
}

function wireDialogs() {
  document.querySelectorAll("dialog.dialog").forEach((dlg) => {
    dlg.querySelectorAll("[data-close]").forEach((btn) => btn.addEventListener("click", () => dlg.close()));
    // Only a press that starts on the backdrop closes: a text selection may end there.
    let pressed = null;
    dlg.addEventListener("mousedown", (e) => { pressed = e.target; });
    dlg.addEventListener("click", (e) => { if (e.target === dlg && pressed === dlg) dlg.close(); });
  });
  $("form-confirm").addEventListener("submit", (e) => {
    e.preventDefault();
    $("dlg-confirm").close();
    if (confirmResolver) { confirmResolver(true); confirmResolver = null; }
  });
  $("confirm-alt").addEventListener("click", () => {
    const resolve = confirmResolver;
    confirmResolver = null;
    $("dlg-confirm").close();
    if (resolve) resolve("alt");
  });
  $("dlg-confirm").addEventListener("close", () => {
    // The event arrives late: by then the dialog may be asking something else.
    if (!$("dlg-confirm").open && confirmResolver) { confirmResolver(false); confirmResolver = null; }
  });
  $("form-password").addEventListener("submit", submitPasswordChange);
  $("form-user").addEventListener("submit", submitNewUser);
  $("form-reset").addEventListener("submit", submitResetPassword);
}

/* ---------- Routing ---------- */

const VIEWS = ["view-home", "view-editor", "view-patients", "view-patient", "view-follow-ups", "view-users", "view-audit"];

function showView(id) {
  state.viewSeq += 1;
  for (const view of VIEWS) $(view).classList.toggle("hidden", view !== id);
  const mark = (nav, on) => {
    if (on) $(nav).setAttribute("aria-current", "page");
    else $(nav).removeAttribute("aria-current");
  };
  mark("nav-records", id === "view-home");
  mark("nav-patients", id === "view-patients" || id === "view-patient");
  mark("nav-follow-ups", id === "view-follow-ups");
  mark("nav-users", id === "view-users");
  mark("nav-audit", id === "view-audit");
  window.scrollTo(0, 0);
  // Keyboard and screen-reader users start at the new page's title.
  const title = $(id).querySelector("h1");
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
}

function route() {
  if (!state.user) return;
  const hash = location.hash.replace(/^#\/?/, "");
  state.pageHash = location.hash || "#/";
  if (!hash.startsWith("record/")) state.listHash = state.pageHash;
  if (hash === "record/new") showEditor(null, null);
  else if (/^record\/new\/\d+$/.test(hash)) showEditor(null, Number(hash.split("/")[2]));
  else if (/^record\/\d+$/.test(hash)) showEditor(Number(hash.split("/")[1]), null);
  else if (hash === "patients") showPatients();
  else if (/^patient\/\d+$/.test(hash)) showPatientProfile(Number(hash.split("/")[1]));
  else if (hash === "follow-ups") showFollowUps();
  else if (hash === "users" && isAdmin()) showUsers();
  else if (hash === "audit" && isAdmin()) showAudit();
  else showHome();
}

// The open form with unsaved edits, if there is one.
function unsavedView() {
  if (!$("view-editor").classList.contains("hidden") &&
      (state.dirty || unfinishedDates("record-form").length)) {
    return { hash: state.editorHash, save: saveRecord };
  }
  if (!$("view-patient").classList.contains("hidden") && state.profilePatient &&
      (state.profileDirty || unfinishedDates("patient-form").length)) {
    return { hash: "#/patient/" + state.profilePatient.id, save: savePatientProfile };
  }
  return null;
}

// A date with parts missing reads as empty, so it would be dropped without a word.
function unfinishedDates(formId) {
  return [...$(formId).querySelectorAll('input[type="date"], input[type="datetime-local"]')]
    .filter((input) => input.validity.badInput && input.offsetParent);
}

function datesFinished(formId) {
  const [input] = unfinishedDates(formId);
  if (!input) return true;
  toast(input.type === "date" ? "Finish this date, or clear it, before saving."
    : "Finish this date and time, or clear it, before saving.", true);
  input.focus();
  return false;
}

// One save at a time; pressing Save again, or leaving, waits for the same one.
function trackSave(save) {
  if (!state.savePromise) {
    state.savePromise = save().finally(() => { state.savePromise = null; });
  }
  return state.savePromise;
}

// Asks before unsaved edits are lost. Resolves true when it is safe to leave.
async function confirmLeave() {
  if ($("dlg-confirm").open) return false;
  if (state.savePromise) await state.savePromise;
  const view = unsavedView();
  if (!view) return true;
  const answer = await confirmDialog(
    "Save your changes first?", "This page has changes that are not saved.",
    "Save and leave", false, "Discard changes",
  );
  if (!answer) return false;
  if (answer === true && !(await view.save())) return false;
  state.dirty = false;
  state.profileDirty = false;
  for (const id of ["record-form", "patient-form"]) {
    for (const input of unfinishedDates(id)) input.value = "";
  }
  return true;
}

function go(hash) {
  if (location.hash === hash) route();
  else location.hash = hash;
}

async function navigate(hash) {
  if (await confirmLeave()) go(hash);
}

// Back, Forward and typed addresses arrive here with the address already changed.
async function onHashChange() {
  const view = unsavedView();
  if (!view && !state.savePromise) { route(); return; }
  const target = location.hash || "#/";
  const here = view ? view.hash : state.pageHash;
  if (target === here) return;
  history.replaceState(null, "", here);
  if (state.user && (await confirmLeave())) go(target);
}

/* ---------- Home view ---------- */

async function showHome() {
  showView("view-home");
  loadBackupStatus();
  await loadRecordList($("home-search").value.trim());
}

async function loadBackupStatus() {
  try {
    const status = await api("/api/backup/status");
    $("backup-status").textContent = status.last_backup
      ? "Last automatic backup: " + fmtDateTime(status.last_backup) +
        " (" + status.backup_count + " kept)"
      : "No backup yet. The first automatic backup runs shortly after the app starts.";
  } catch (_) {
    $("backup-status").textContent = "";
  }
}

const visitDate = (r) => fmtDate(r.discharge_date || r.admission_date) || "No date";

function restoreButton(label, onclick) {
  return el("span", { class: "r-actions" },
    el("button", {
      class: "btn-secondary", type: "button",
      onclick: (e) => { e.stopPropagation(); withBusy(e.currentTarget, onclick); },
    }, label));
}

function listRow(deleted, openLabel, onOpen, ...cells) {
  if (!deleted) {
    return el("button", { class: "record-row", type: "button", onclick: onOpen }, ...cells);
  }
  return el("div", { class: "record-row is-deleted has-actions" },
    el("button", { class: "row-open", type: "button", "aria-label": openLabel, onclick: onOpen }),
    ...cells);
}

// Where a search hit matched, as shown on its row.
const SEARCH_SECTION_LABELS = {
  patient_name: "Name", diagnosis: "Diagnosis", history: "History",
  examination: "Examination", investigations: "Investigations",
  course: "Course in hospital", medicines: "Medicines", advice: "Advice",
};

function snippetEl(parts) {
  return el("span", { class: "r-snippet" },
    ...parts.map((p) => (p.hit ? el("mark", { text: p.text })
      : document.createTextNode(p.text.replace(/\s*\n\s*/g, " \u00b7 ")))));
}

// Search over every live record: words typed (keyword index) first, then a
// few records related only by meaning, under their own heading.
async function loadSearchResults(query, seq) {
  const list = $("home-list");
  const section = $("home-search-section").value;
  let result;
  try {
    const params = new URLSearchParams({ q: query, section });
    result = await api("/api/search?" + params.toString());
  } catch (err) {
    if (seq !== state.listSeq) return;
    list.replaceChildren(el("div", { class: "empty-state" },
      el("div", { class: "e-title", text: "Search failed" }),
      el("div", { text: err.message })));
    return;
  }
  if (seq !== state.listSeq) return; // a newer keystroke's search owns the list
  const nodes = [];
  if (result.note) nodes.push(el("div", { class: "list-note", text: result.note }));
  let dividerShown = false;
  for (const hit of result.hits) {
    if (!hit.keyword && !dividerShown) {
      dividerShown = true;
      nodes.push(el("div", {
        class: "list-divider",
        text: "Related by meaning (no exact word match)",
      }));
    }
    const r = hit.record;
    const row = listRow(false, "Open record for " + r.patient_name,
      () => navigate("#/record/" + r.id),
      el("span", { class: "r-name", text: r.patient_name }),
      el("span", { class: "r-dx", text: r.diagnosis || "No diagnosis recorded" }),
      el("span", {
        class: "chip chip-muted r-where",
        text: SEARCH_SECTION_LABELS[hit.section] || hit.section,
        title: hit.keyword ? "Matched the words you typed here" : "Related in meaning to your search",
      }),
      el("span", { class: "r-date", text: visitDate(r) }),
      hit.snippet.length && hit.snippet.map((p) => p.text).join("").trim() !== (r.diagnosis || "").trim()
        ? snippetEl(hit.snippet) : null, // the diagnosis is already on the row
    );
    row.classList.add("is-hit");
    nodes.push(row);
  }
  if (!result.hits.length) {
    nodes.push(el("div", { class: "empty-state" },
      el("div", { class: "e-title", text: "No records match “" + query + "”" }),
      el("div", { text: "Try fewer words, another spelling, or All fields." })));
  }
  list.replaceChildren(...nodes);
}

async function loadRecordList(query) {
  const list = $("home-list");
  const showDeleted = isAdmin() && $("home-show-deleted").checked;
  // One filter at a time: sections apply to a search, drafts to the plain list.
  $("home-search-section").classList.toggle("hidden", !query || showDeleted);
  $("home-drafts-wrap").classList.toggle("hidden", Boolean(query) || showDeleted);
  const draftsOnly = !query && !showDeleted && $("home-drafts").checked;
  const seq = ++state.listSeq;
  list.replaceChildren(
    ...Array.from({ length: 4 }, () => el("div", { class: "skeleton-row" }))
  );
  if (query && !showDeleted) {
    await loadSearchResults(query, seq);
    return;
  }
  let records;
  try {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (showDeleted) params.set("deleted", "true");
    if (draftsOnly) params.set("status", "draft");
    params.set("limit", String(state.listLimit));
    const qs = params.toString();
    records = await api("/api/records" + (qs ? "?" + qs : ""));
  } catch (err) {
    if (seq !== state.listSeq) return;
    list.replaceChildren(el("div", { class: "empty-state" },
      el("div", { class: "e-title", text: "Could not load records" }),
      el("div", { text: err.message })));
    return;
  }
  if (seq !== state.listSeq) return;
  if (!records.length) {
    const title = showDeleted ? "No deleted records"
      : draftsOnly ? "No drafts left to finish"
      : query ? "No records match “" + query + "”" : "No discharge records yet";
    const hint = showDeleted ? "Deleted records can be restored from this list."
      : draftsOnly ? "Every record is marked final."
      : query ? "Check the spelling of the patient's name."
      : "Use the New discharge button above to create the first one.";
    list.replaceChildren(el("div", { class: "empty-state" },
      el("div", { class: "e-title", text: title }),
      el("div", { text: hint })));
    return;
  }
  list.replaceChildren(...records.map((r) =>
    listRow(Boolean(r.deleted_at), "Open deleted record for " + r.patient_name,
      () => navigate("#/record/" + r.id),
      el("span", { class: "r-name", text: r.patient_name }),
      el("span", { class: "r-dx", text: r.diagnosis || "No diagnosis recorded" }),
      r.deleted_at
        ? restoreButton("Restore", () => restoreRecord(r.id))
        : el("span", { class: "r-chip" },
            r.status === "draft" ? iconLabel("draft", "Draft", "is-draft") : null),
      el("span", { class: "r-date", text: visitDate(r) }),
    )
  ));
  if (records.length < state.listLimit) return;
  list.append(state.listLimit < 200
    ? el("div", { class: "table-footer" }, el("button", {
        class: "btn-ghost", type: "button",
        onclick: async () => {
          state.listLimit = state.listLimit < 100 ? 100 : 200;
          await loadRecordList(query);
          const row = list.children[records.length]; // the first of the new ones
          if (row) (row.matches("button") ? row : row.querySelector("button")).focus();
        },
      }, "Show more"))
    : el("div", { class: "table-footer muted", text: "Showing the latest 200. Search to find older records." }));
}

/* ---------- Patients list + profile ---------- */

async function showPatients() {
  showView("view-patients");
  await loadPatientList($("patients-search").value.trim());
}

async function loadPatientList(query) {
  const list = $("patients-list");
  const seq = ++state.patientSeq;
  const showDeleted = isAdmin() && $("patients-show-deleted").checked;
  list.replaceChildren(
    ...Array.from({ length: 4 }, () => el("div", { class: "skeleton-row" }))
  );
  let patients;
  try {
    const params = new URLSearchParams();
    params.set("limit", "200");
    if (query) params.set("q", query);
    if (showDeleted) params.set("deleted", "true");
    const qs = params.toString();
    patients = await api("/api/patients" + (qs ? "?" + qs : ""));
    if (seq !== state.patientSeq) return;
  } catch (err) {
    if (seq !== state.patientSeq) return;
    list.replaceChildren(el("div", { class: "empty-state" },
      el("div", { class: "e-title", text: "Could not load patients" }),
      el("div", { text: err.message })));
    return;
  }
  if (!patients.length) {
    const title = showDeleted ? "No deleted patients"
      : query ? "No patients match “" + query + "”" : "No patients yet";
    const hint = showDeleted ? "Deleted patients can be restored from this list."
      : query ? "Check the spelling of the patient's name."
      : "Patients are created with their first discharge record.";
    list.replaceChildren(el("div", { class: "empty-state" },
      el("div", { class: "e-title", text: title }),
      el("div", { text: hint })));
    return;
  }
  list.replaceChildren(...patients.map((p) =>
    listRow(Boolean(p.deleted_at), "Open deleted patient " + p.name,
      () => navigate("#/patient/" + p.id),
      el("span", { class: "r-name", text: p.name }),
      el("span", { class: "r-dx" },
        ...patientDetails(p, [p.dob ? "b. " + fmtDob(p.dob) : "", p.chronic_conditions], " · ")),
      p.deleted_at ? restoreButton("Restore", () => restorePatient(p.id)) : null,
    )
  ));
  if (patients.length === 200) {
    list.append(el("div", { class: "table-footer muted", text: "Showing 200 patients. Search to find others." }));
  }
}

/* ---------- Follow-ups ---------- */

const FOLLOW_UP_LIMIT = 100;
const OVERDUE_SHOWN = 5; // the rest open on request, so old ones never bury this week

function localDay(offset) {
  const d = new Date();
  d.setDate(d.getDate() + (offset || 0));
  const pad = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

async function showFollowUps() {
  showView("view-follow-ups");
  await loadFollowUps();
}

async function loadFollowUps() {
  const list = $("follow-ups-list");
  const showSeen = $("follow-ups-show-seen").checked;
  const today = localDay();
  const seq = ++state.followUpSeq;
  const fetchRows = (show) => api("/api/records/follow-ups?" +
    new URLSearchParams({ show, today, limit: FOLLOW_UP_LIMIT }));
  const empty = (title, hint) => list.replaceChildren(el("div", { class: "empty-state" },
    el("div", { class: "e-title", text: title }), el("div", { text: hint })));
  list.replaceChildren(
    ...Array.from({ length: 4 }, () => el("div", { class: "skeleton-row" }))
  );
  let results;
  try {
    results = await Promise.all((showSeen ? ["seen"] : ["overdue", "upcoming"]).map(fetchRows));
  } catch (err) {
    if (seq === state.followUpSeq) empty("Could not load follow-ups", err.message);
    return;
  }
  if (seq !== state.followUpSeq) return;
  if (!results.some((rows) => rows.length)) {
    if (showSeen) empty("Nobody marked as seen yet", "Children marked as seen are kept in this list.");
    else empty("No follow-ups waiting", "Records with a follow-up date appear here.");
    return;
  }

  const nodes = [];
  const group = (title, rows, shown) => {
    if (!rows.length) return;
    nodes.push(el("div", { class: "list-divider", text: title }));
    nodes.push(...rows.slice(0, shown || rows.length).map(followUpRow));
    if (!shown || rows.length <= shown) return;
    const rest = el("div", { class: "table-footer" }, el("button", {
      class: "btn-ghost", type: "button",
      onclick: () => {
        const more = rows.slice(shown).map(followUpRow);
        rest.replaceWith(...more);
        more[0].querySelector("button").focus();
      },
    }, "Show " + (rows.length - shown) + " more overdue"));
    nodes.push(rest);
  };
  if (showSeen) {
    group("Seen", results[0]);
  } else {
    const [overdue, upcoming] = results;
    const week = localDay(7);
    group("Overdue", overdue, OVERDUE_SHOWN);
    group("Today", upcoming.filter((f) => f.follow_up_date === today));
    group("Next 7 days", upcoming.filter((f) => f.follow_up_date > today && f.follow_up_date <= week));
    group("Later", upcoming.filter((f) => f.follow_up_date > week));
  }
  if (results.some((rows) => rows.length === FOLLOW_UP_LIMIT)) {
    nodes.push(el("div", {
      class: "table-footer muted",
      text: "Showing the " + FOLLOW_UP_LIMIT + (showSeen ? " most recent." : " closest to today."),
    }));
  }
  list.replaceChildren(...nodes);
}

function followUpRow(f) {
  let seen = Boolean(f.seen_at);
  const button = el("button", { type: "button" });
  const row = el("div", { class: "record-row has-actions is-follow-up" },
    el("button", {
      class: "row-open", type: "button", "aria-label": "Open record for " + f.patient_name,
      onclick: () => navigate("#/record/" + f.record_id),
    }),
    el("span", { class: "r-name", text: f.patient_name }),
    el("span", {
      class: "r-dx",
      text: [f.follow_up_notes, f.diagnosis].filter(Boolean).join(" · ") || "No diagnosis recorded",
    }),
    el("span", { class: "r-chip" },
      f.status === "draft" ? iconLabel("draft", "Draft", "is-draft") : null),
    el("span", { class: "r-date", text: fmtDate(f.follow_up_date) }),
    el("span", { class: "r-actions" }, button));

  const paint = () => {
    row.classList.toggle("is-seen", seen);
    button.className = seen ? "btn-ghost" : "btn-secondary";
    button.replaceChildren(...(seen ? ["Undo"] : [iconEl("check"), "Seen"]));
    button.setAttribute("aria-label",
      seen ? "Undo seen for " + f.patient_name : "Mark " + f.patient_name + " as seen");
  };
  button.addEventListener("click", () => withBusy(button, async () => {
    try {
      await api("/api/records/" + f.record_id + "/follow-up", { method: "PUT", json: { seen: !seen } });
      seen = !seen;
      paint();
    } catch (err) {
      toast("Could not update the follow-up: " + err.message, true);
    }
  }));
  paint();
  return row;
}

async function fetchPossiblyDeleted(path) {
  // Normal fetch first; an admin retries with include_deleted to open a
  // soft-deleted item read-only.
  try {
    return await api(path);
  } catch (err) {
    if (err.status === 404 && isAdmin()) {
      return api(path + (path.includes("?") ? "&" : "?") + "include_deleted=true");
    }
    throw err;
  }
}

function setProfileDisabled(disabled) {
  for (const key of PATIENT_FIELDS) $("pp-" + key).disabled = disabled;
  $("btn-save-patient").disabled = disabled;
  $("btn-new-for-patient").disabled = disabled;
  $("view-patient").classList.toggle("is-read-only", Boolean(disabled && state.profilePatient && state.profilePatient.deleted_at));
}

async function showPatientProfile(patientId) {
  showView("view-patient");
  const seq = state.viewSeq;
  state.profilePatient = null;
  setProfileDisabled(true);
  for (const key of PATIENT_FIELDS) $("pp-" + key).value = "";
  $("patient-title").textContent = "Patient";
  $("patient-save-status").textContent = "";
  $("patient-visits").replaceChildren();
  state.profileDirty = false;
  $("patient-deleted-banner").classList.add("hidden");
  $("btn-delete-patient").classList.add("hidden");
  $("btn-restore-patient").classList.add("hidden");
  let patient, records;
  try {
    patient = await fetchPossiblyDeleted("/api/patients/" + patientId);
    const deleted = Boolean(patient.deleted_at);
    records = await api("/api/patients/" + patientId + "/records" + (deleted ? "?include_deleted=true" : ""));
    if (seq !== state.viewSeq) return;
  } catch (err) {
    if (seq !== state.viewSeq) return;
    toast("Could not open patient: " + err.message, true);
    navigate("#/patients");
    return;
  }
  state.profilePatient = patient;
  const deleted = Boolean(patient.deleted_at);
  $("patient-title").textContent = patient.name;
  for (const key of PATIENT_FIELDS) setFieldValue("pp-" + key, patient[key]);
  setProfileDisabled(deleted);
  if (deleted) {
    $("patient-deleted-banner").textContent =
      "This patient was deleted on " + fmtDateTime(patient.deleted_at) + ". The profile is read-only until restored.";
    $("patient-deleted-banner").classList.remove("hidden");
    $("btn-restore-patient").classList.toggle("hidden", !isAdmin());
  } else {
    $("btn-delete-patient").classList.toggle("hidden", !isAdmin());
  }

  const visits = $("patient-visits");
  if (!records.length) {
    visits.replaceChildren(el("div", { class: "muted", text: "No discharge records yet." }));
    return;
  }
  visits.replaceChildren(...records.map((r) =>
    el("button", {
      class: "record-row" + (r.deleted_at ? " is-deleted" : ""), type: "button",
      onclick: () => navigate("#/record/" + r.id),
    },
      el("span", { class: "r-name", text: visitDate(r) }),
      el("span", { class: "r-dx", text: r.diagnosis || "No diagnosis recorded" }),
      r.deleted_at ? iconLabel("trash", "Deleted", "is-deleted")
        : r.status === "draft" ? iconLabel("draft", "Draft", "is-draft") : null,
    )
  ));
}

const PATIENT_FIELDS = ["name", "sex", "dob", "chronic_conditions", "past_history"];

const savePatientProfile = () => trackSave(doSavePatientProfile);

async function doSavePatientProfile() {
  const patient = state.profilePatient;
  if (!patient || patient.deleted_at) return false;
  const json = {};
  for (const key of PATIENT_FIELDS) json[key] = $("pp-" + key).value.trim() || null;
  if (!json.name) {
    toast("Enter the patient's name before saving.", true);
    $("pp-name").focus();
    return false;
  }
  if (!datesFinished("patient-form")) return false;
  const seq = state.viewSeq;
  const edits = state.profileEdits;
  const focused = document.activeElement;
  $("btn-save-patient").disabled = true;
  $("patient-save-status").textContent = "Saving…";
  try {
    const updated = await api("/api/patients/" + patient.id, {
      method: "PUT", json,
    });
    toast("Details saved");
    if (seq !== state.viewSeq) return true;
    state.profilePatient = updated;
    $("patient-title").textContent = updated.name;
    state.profileDirty = state.profileEdits !== edits;
    $("patient-save-status").textContent = state.profileDirty ? "Unsaved changes" : "Saved";
    return true;
  } catch (err) {
    $("patient-save-status").textContent = "Not saved";
    toast("Save failed: " + err.message, true);
    return false;
  } finally {
    if (seq === state.viewSeq) {
      $("btn-save-patient").disabled = false;
      returnFocus(focused);
    }
  }
}

async function deletePatient() {
  const patient = state.profilePatient;
  if (!patient) return;
  const ok = await confirmDialog(
    "Delete " + patient.name + "?",
    "The patient and all their discharge records are hidden everywhere, including the similar-cases panel. Nothing is erased: an administrator can restore them from the Patients list.",
    "Delete patient", true,
  );
  if (!ok) return;
  try {
    await api("/api/patients/" + patient.id, { method: "DELETE" });
    state.profileDirty = false;
    toast("Patient deleted");
    navigate("#/patients");
  } catch (err) {
    toast("Delete failed: " + err.message, true);
  }
}

async function restorePatient(patientId) {
  try {
    await api("/api/patients/" + patientId + "/restore", { method: "POST" });
    toast("Patient restored");
    route();
  } catch (err) {
    toast("Restore failed: " + err.message, true);
  }
}

/* ---------- Treatment tables ---------- */

const TX_COLUMNS = [
  ["drug", "Medicine"],
  ["dose", "Dose"],
  ["route", "Route"],
  ["frequency", "Frequency"],
  ["duration", "Duration"],
  ["instructions", "Instructions"],
];

// Longest text the server accepts in each box.
const TX_MAX = { drug: 200, dose: 60, route: 30, frequency: 60, duration: 60, instructions: 300 };

function txHeaderRow() {
  const row = el("div", { class: "tx-row tx-header-row" });
  for (const [, label] of TX_COLUMNS) row.append(el("span", { class: "tx-head", text: label }));
  row.append(el("span"));
  return row;
}

function addTxRow(containerId, values) {
  const container = $(containerId);
  if (!container.querySelector(".tx-header-row")) container.append(txHeaderRow());
  const row = el("div", { class: "tx-row" });
  const TX_PRESET_LISTS = {
    route: "route-presets", frequency: "freq-presets", instructions: "instructions-presets",
  };
  for (const [key, label] of TX_COLUMNS) {
    row.append(el("input", {
      type: "text", "data-tx": key, "aria-label": label, placeholder: label, maxlength: TX_MAX[key],
      value: (values && values[key]) || "",
      list: TX_PRESET_LISTS[key] || null,
      title: (values && values[key]) || null, // readable in full when the box is narrow
      oninput: (e) => { e.target.title = e.target.value; markDirty(); renderDoseCheck(); },
    }));
  }
  row.append(el("button", {
    class: "btn-danger-ghost btn-icon", type: "button", title: "Remove line",
    "aria-label": "Remove line",
    onclick: () => {
      const next = row.nextElementSibling;
      row.remove();
      (next ? next.querySelector("input") : container.nextElementSibling).focus();
      renderDoseCheck();
      markDirty();
    },
  }, iconEl("trash")));
  row.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.target.tagName !== "INPUT") return;
    e.preventDefault();
    const inputs = [...row.querySelectorAll("input")];
    const next = inputs[inputs.indexOf(e.target) + 1];
    if (next) next.focus();
    else if (inputs[0].value.trim()) {
      (row.nextElementSibling || addTxRow(containerId)).querySelector("input").focus();
    }
  });
  container.append(row);
  return row;
}

function readTxTable(containerId, category) {
  const items = [];
  $(containerId).querySelectorAll(".tx-row:not(.tx-header-row)").forEach((row) => {
    const item = { category };
    let hasDrug = false;
    row.querySelectorAll("input[data-tx]").forEach((input) => {
      const v = input.value.trim();
      item[input.dataset.tx] = v || null;
      if (input.dataset.tx === "drug" && v) hasDrug = true;
    });
    if (hasDrug) items.push(item);
  });
  return items;
}

function fillTxTable(containerId, items) {
  $(containerId).replaceChildren();
  for (const item of items) addTxRow(containerId, item);
}

// Lines with a dose or other detail but no medicine name, which can't be saved.
function firstUnnamedTxRow() {
  return [...document.querySelectorAll("#record-form .tx-row:not(.tx-header-row)")].find((row) => {
    const [drug, ...others] = row.querySelectorAll("input");
    return !drug.value.trim() && others.some((input) => input.value.trim());
  });
}

/* ---------- Age from date of birth ---------- */

function ageOn(dob, day) {
  const from = /^(\d{4})-(\d\d)-(\d\d)/.exec(dob || "");
  const to = /^(\d{4})-(\d\d)-(\d\d)/.exec(day || "");
  if (!from || !to) return "";
  const [y1, m1, d1] = from.slice(1).map(Number);
  const [y2, m2, d2] = to.slice(1).map(Number);
  const days = Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
  const months = (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
  if (days < 0 || months > 120 * 12) return "";
  if (months < 1) return days + " d";
  return months < 24 ? months + " m" : Math.floor(months / 12) + " y";
}

// Fills the age at admission, but never replaces one that was typed.
function fillAge() {
  const field = $("f-age_at_admission");
  if (field.value.trim() && field.value !== state.autoAge) return;
  const dob = state.patient ? state.patient.dob : $("p-dob").value;
  state.autoAge = ageOn(dob, $("f-admission_date").value);
  field.value = state.autoAge;
}

/* ---------- Patient picker ---------- */

function lockPatient(patient) {
  state.patient = patient;
  $("pl-name").textContent = patient.name;
  $("pl-meta").replaceChildren(
    ...patientDetails(patient, [patient.dob ? "b. " + fmtDob(patient.dob) : ""], ", "));
  $("patient-locked").classList.remove("hidden");
  $("patient-editor").classList.add("hidden");
  hideSuggestions();
  scheduleMatch();
}

function unlockPatient() {
  const previous = state.patient;
  state.patient = null;
  $("patient-locked").classList.add("hidden");
  $("patient-editor").classList.remove("hidden");
  $("btn-keep-patient").classList.toggle("hidden", !previous);
  if (previous) {
    $("btn-keep-patient").textContent = "Keep " + previous.name;
    $("btn-keep-patient").onclick = () => { lockPatient(previous); fillAge(); };
  }
  $("p-name").focus();
  fillAge(); // the age filled in was the previous child's
  markDirty();
}

function hideSuggestions() {
  $("patient-suggestions").classList.add("hidden");
}

const suggestPatients = debounce(async () => {
  const q = $("p-name").value.trim();
  const box = $("patient-suggestions");
  if (q.length < 2) { hideSuggestions(); return; }
  let patients;
  try {
    patients = await api("/api/patients?q=" + encodeURIComponent(q));
  } catch (_) { hideSuggestions(); return; }
  // The list belongs to a name still being typed, not to one already left.
  if (state.patient || $("p-name").value.trim() !== q || document.activeElement !== $("p-name")) return;
  if (!patients.length) { hideSuggestions(); return; }
  box.replaceChildren(...patients.slice(0, 8).map((p) =>
    el("button", { type: "button", onclick: () => { lockPatient(p); fillAge(); markDirty(); } },
      el("span", { text: p.name }),
      p.sex || p.dob
        ? el("span", { class: "ps-meta" }, ...patientDetails(p, [p.dob ? fmtDob(p.dob) : ""], ", "))
        : null,
    )
  ));
  box.classList.remove("hidden");
}, 250);

/* ---------- Editor ---------- */

function setSaveStatus(text) {
  const saved = text === "All changes saved";
  $("save-status").replaceChildren(saved ? iconLabel("check", text, "is-ok") : text);
}

function markDirty() {
  if (state.recordDeleted) return;
  state.editSeq += 1;
  if (!state.dirty) {
    state.dirty = true;
    setSaveStatus("Unsaved changes");
  }
  scheduleMatch();
}

// Older records can hold a choice the list no longer offers; show it rather than lose it.
function setFieldValue(id, value) {
  const field = $(id);
  if (field.tagName === "SELECT") {
    field.querySelectorAll("[data-kept]").forEach((option) => option.remove());
    if (value && ![...field.options].some((option) => option.value === value)) {
      field.append(el("option", { value, text: value, "data-kept": "" }));
    }
  }
  field.value = value || "";
}

function setFormReadOnly(readOnly) {
  $("record-form").querySelectorAll("input, select, textarea, button").forEach((node) => {
    node.disabled = readOnly;
  });
  for (const id of ["btn-save", "btn-export-pdf", "f-status", "btn-toggle-match"]) $(id).disabled = readOnly;
  $("record-form").classList.toggle("is-read-only", readOnly && state.recordDeleted); // not while loading
}

function updateEditorAdminButtons() {
  const saved = state.recordId !== null;
  $("btn-change-patient").classList.toggle("hidden", saved); // a saved record stays with its patient
  $("btn-delete-record").classList.toggle("hidden", !(isAdmin() && saved && !state.recordDeleted));
  $("btn-restore-record").classList.toggle("hidden", !(isAdmin() && saved && state.recordDeleted));
}

function clearForm() {
  hideDraftPanel();
  state.patient = null;
  state.recordLoading = false;
  state.matchRequestSeq += 1;
  $("pl-name").textContent = "";
  $("pl-meta").textContent = "";
  state.dxCodes = [];
  state.copiedDoses = [];
  state.dosesCheckedAt = null;
  state.autoAge = "";
  renderDoseCheck();
  state.codeSeq += 1;
  $("dx-code-search").value = "";
  $("dx-suggest").replaceChildren();
  renderDxChips();
  setFormReadOnly(false);
  state.recordDeleted = false;
  $("record-deleted-banner").classList.add("hidden");
  for (const key of SCALAR_FIELDS) setFieldValue("f-" + key, "");
  for (const key of DATE_FIELDS) $("f-" + key).value = "";
  for (const key of SIGN_FIELDS) $("f-" + key).checked = false;
  $("f-status").value = "draft";
  updateStatusChip();
  ["p-name", "p-dob"].forEach((id) => { $(id).value = ""; });
  $("p-sex").value = "";
  fillTxTable("tx-hospital", []);
  fillTxTable("tx-discharge", []);
  addTxRow("tx-hospital");
  addTxRow("tx-discharge");
  $("match-list").replaceChildren();
  $("match-panel-wrap").classList.add("hidden");
  $("editor-layout").classList.remove("has-panel");
  state.lastMatchKey = "";
  clearNameError();
}

function clearNameError() {
  $("err-p-name").classList.add("hidden");
  $("p-name").classList.remove("input-invalid");
  $("p-name").removeAttribute("aria-invalid");
}

function setRecordLoading(loading) {
  state.recordLoading = loading;
  setFormReadOnly(loading);
}

async function showEditor(recordId, patientId) {
  showView("view-editor");
  const seq = state.viewSeq;
  clearForm();
  state.recordId = recordId;
  state.editorHash = location.hash;
  state.dirty = false;
  setSaveStatus("");
  updateEditorAdminButtons();

  if (recordId === null) {
    $("editor-title").textContent = "New discharge";
    unlockPatient();
    if (patientId) {
      // "New discharge for this patient": lock and prefill from the profile.
      setRecordLoading(true);
      let patient = null;
      try {
        patient = await api("/api/patients/" + patientId);
      } catch (err) {
        if (seq === state.viewSeq) toast("Could not load patient: " + err.message, true);
      }
      if (seq !== state.viewSeq) return;
      setRecordLoading(false);
      if (patient) {
        lockPatient(patient);
        $("editor-title").textContent = "New discharge · " + patient.name;
      }
    }
    state.dirty = false;
    setSaveStatus("");
    prefillDoctor();
    return;
  }

  $("editor-title").textContent = "Discharge record";
  setSaveStatus("Loading…");
  setRecordLoading(true);
  let record;
  try {
    record = await fetchPossiblyDeleted("/api/records/" + recordId);
    if (seq !== state.viewSeq) return;
  } catch (err) {
    if (seq !== state.viewSeq) return;
    toast("Could not open record: " + err.message, true);
    navigate("#/");
    return;
  }
  setRecordLoading(false);
  $("editor-title").textContent = record.patient.name;
  lockPatient(record.patient);
  for (const key of SCALAR_FIELDS) setFieldValue("f-" + key, record[key]);
  for (const key of SIGN_FIELDS) $("f-" + key).checked = record[key] === "yes";
  state.dxCodes = (record.diagnosis_codes || []).map((c) => ({ code: c.code, title: c.title }));
  renderDxChips();
  $("f-admission_date").value = (record.admission_date || "").slice(0, 16);
  $("f-discharge_date").value = (record.discharge_date || "").slice(0, 16);
  $("f-follow_up_date").value = record.follow_up_date || "";
  $("f-status").value = record.status;
  fillTxTable("tx-hospital", record.treatment_items.filter((t) => t.category === "hospital"));
  fillTxTable("tx-discharge", record.treatment_items.filter((t) => t.category === "discharge"));
  if (!$("tx-hospital").children.length) addTxRow("tx-hospital");
  if (!$("tx-discharge").children.length) addTxRow("tx-discharge");
  updateStatusChip();
  state.dirty = false;
  if (record.deleted_at) {
    state.recordDeleted = true;
    $("record-deleted-banner").textContent =
      "This record was deleted on " + fmtDateTime(record.deleted_at) + ". It is read-only until restored.";
    $("record-deleted-banner").classList.remove("hidden");
    setFormReadOnly(true);
    setSaveStatus("Deleted");
    updateEditorAdminButtons();
    return;
  }
  setSaveStatus("All changes saved");
  updateEditorAdminButtons();
  scheduleMatch();
}

async function prefillDoctor() {
  const seq = state.viewSeq;
  try {
    const clinic = await api("/api/clinic");
    if (seq === state.viewSeq && clinic.doctor_name && !$("f-doctor_name").value) {
      $("f-doctor_name").value = clinic.doctor_name;
    }
  } catch (_) { /* optional prefill only */ }
}

function updateStatusChip() {
  $("f-status").classList.toggle("is-draft", $("f-status").value === "draft");
}

function collectRecordPayload() {
  const payload = {};
  for (const key of SCALAR_FIELDS) {
    const v = $("f-" + key).value.trim();
    payload[key] = v || null;
  }
  for (const key of DATE_FIELDS) {
    payload[key] = $("f-" + key).value || null;
  }
  for (const key of SIGN_FIELDS) {
    payload[key] = $("f-" + key).checked ? "yes" : "no";
  }
  payload.status = $("f-status").value;
  payload.diagnosis_codes = state.dxCodes.map((c) => ({ code: c.code }));
  payload.treatment_items = [
    ...readTxTable("tx-hospital", "hospital"),
    ...readTxTable("tx-discharge", "discharge"),
  ];
  return payload;
}

async function ensurePatient() {
  if (state.patient) return state.patient;
  const name = $("p-name").value.trim();
  if (!name) {
    $("err-p-name").textContent = "Enter the patient's name before saving.";
    $("err-p-name").classList.remove("hidden");
    $("p-name").classList.add("input-invalid");
    $("p-name").setAttribute("aria-invalid", "true");
    $("p-name").focus();
    throw new Error("Patient name is required");
  }
  clearNameError();
  const patient = await api("/api/patients", {
    json: {
      name,
      sex: $("p-sex").value || null,
      dob: $("p-dob").value || null,
    },
  });
  lockPatient(patient);
  return patient;
}

// Resolves true once the record is saved.
const saveRecord = () => trackSave(doSaveRecord);

async function doSaveRecord() {
  if (state.recordLoading || state.recordDeleted) return false;
  if (!datesFinished("record-form")) return false;
  const unnamed = firstUnnamedTxRow();
  if (unnamed) {
    toast("One medicine line has no medicine name. Add the name or remove the line.", true);
    unnamed.querySelector("input").focus();
    return false;
  }
  const seq = state.viewSeq;
  const focused = document.activeElement;
  $("btn-save").disabled = true;
  setSaveStatus("Saving…");
  try {
    const existingPatient = Boolean(state.patient);
    const patient = await ensurePatient();
    if (seq !== state.viewSeq) return false;
    const payload = collectRecordPayload();
    const editSeq = state.editSeq;
    let record;
    if (state.recordId === null) {
      payload.patient_id = patient.id;
      if (existingPatient && !(await confirmNotDuplicate(payload))) {
        setSaveStatus("Not saved");
        return false;
      }
      if (seq !== state.viewSeq) return false;
      record = await api("/api/records", { json: payload });
      if (seq !== state.viewSeq) { toast("Record saved"); return true; }
      state.recordId = record.id;
      // A search sent before the save could not leave this record out.
      state.matchRequestSeq += 1;
      scheduleMatch();
      state.editorHash = state.pageHash = "#/record/" + record.id;
      history.replaceState(null, "", state.editorHash);
    } else {
      record = await api("/api/records/" + state.recordId, { method: "PUT", json: payload });
      if (seq !== state.viewSeq) { toast("Record saved"); return true; }
    }
    $("editor-title").textContent = record.patient.name;
    updateStatusChip();
    updateEditorAdminButtons();
    state.dirty = state.editSeq !== editSeq;
    setSaveStatus(state.dirty ? "Unsaved changes" : "All changes saved");
    toast("Record saved");
    return true;
  } catch (err) {
    if (seq === state.viewSeq) setSaveStatus(err.status === 401 ? "Sign in to save" : "Not saved");
    toast("Not saved, but your changes are still on this page. " + err.message, true);
    return false;
  } finally {
    if (seq === state.viewSeq) {
      $("btn-save").disabled = false;
      returnFocus(focused);
    }
  }
}

// The card's fonts cover English, common medical signs, Devanagari and Gujarati.
const UNPRINTABLE = /[\u0590-\u08FF\u0980-\u0A7F\u0B00-\u1CFF\u2E80-\uD7FF\uF900-\uFAFF]|\p{Emoji_Presentation}/u;

function unprintableFields() {
  const names = [];
  const check = (name, text) => {
    if (UNPRINTABLE.test(text) && !names.includes(name)) names.push(name);
  };
  check("Patient name", state.patient ? state.patient.name : $("p-name").value);
  for (const key of SCALAR_FIELDS) {
    const label = document.querySelector('label[for="f-' + key + '"]');
    check(label ? label.textContent.trim() : key, $("f-" + key).value);
  }
  document.querySelectorAll("#record-form [data-tx]").forEach((input) => check("Medicines", input.value));
  return names;
}

// Print always prints what is on screen: unsaved edits are saved first.
async function printRecord() {
  if (state.recordDeleted || state.recordLoading) return;
  if (state.savePromise) await state.savePromise;
  if (!datesFinished("record-form")) return;
  const unprintable = unprintableFields();
  if (unprintable.length && !(await confirmDialog(
    "Some text will not print",
    "The printed card can show English, Hindi, Marathi and Gujarati. Other scripts and emoji print as black boxes. " +
      "Change these first: " + unprintable.join(", ") + ".",
    "Print anyway",
  ))) return;
  let finalising = false;
  if ($("f-status").value === "draft") {
    const answer = await confirmDialog(
      "This record is still a draft",
      "A draft prints with a DRAFT watermark. Mark it final to print a clean discharge card.",
      "Mark final and print", false, "Print draft",
    );
    if (!answer) return;
    finalising = answer === true;
  }
  if (finalising) {
    $("f-status").value = "final";
    updateStatusChip();
    markDirty();
  }
  if ((state.dirty || state.recordId === null) && !(await saveRecord())) {
    if (finalising) { $("f-status").value = "draft"; updateStatusChip(); }
    return;
  }
  if (!window.open("/api/records/" + state.recordId + "/pdf", "_blank")) {
    toast("The record is saved, but the browser blocked the print page. Press Print again.", true);
  }
}

// Before a new record for an existing patient is created: does that patient
// already have one admitted the same day, or one almost identical? Advisory
// only; if the check itself fails, saving goes ahead.
async function confirmNotDuplicate(payload) {
  let check;
  try {
    check = await api("/api/records/duplicate-check", { json: payload });
  } catch (err) {
    if (err.status === 401) throw err;
    return true;
  }
  if (!check.candidates.length) return true;
  const NL = String.fromCharCode(10);
  const lines = check.candidates.slice(0, 3).map((c) => {
    const r = c.record;
    const when = fmtDate(r.admission_date || r.discharge_date) || "No date";
    const why = c.reasons.includes("same_admission_date") ? "admitted the same day" : "almost identical content";
    return "• " + when + ": " + (r.diagnosis || "no diagnosis") + " (" + why + ")";
  });
  return confirmDialog(
    "Possible duplicate record",
    "This patient already has:" + NL + lines.join(NL) + NL + NL +
      "Save this as a separate discharge anyway? To compare first, cancel and open the patient's profile.",
    "Save anyway",
  );
}

async function deleteRecord() {
  if (state.recordId === null) return;
  const ok = await confirmDialog(
    "Delete this discharge record?",
    "It is hidden from lists, the patient's visits and the similar-cases panel. Nothing is erased: an administrator can restore it from the Records list with “Show deleted records”.",
    "Delete record", true,
  );
  if (!ok) return;
  try {
    await api("/api/records/" + state.recordId, { method: "DELETE" });
    state.dirty = false;
    toast("Record deleted");
    navigate("#/");
  } catch (err) {
    toast("Delete failed: " + err.message, true);
  }
}

async function restoreRecord(recordId) {
  try {
    await api("/api/records/" + recordId + "/restore", { method: "POST" });
    toast("Record restored");
    route();
  } catch (err) {
    toast("Restore failed: " + err.message, true);
  }
}

/* ---------- ICD-10-CM codes under Diagnosis ---------- */

function renderDxChips() {
  $("dx-chips").replaceChildren(...state.dxCodes.map((c) =>
    el("span", { class: "dx-chip", title: c.code + " " + c.title },
      el("span", { class: "dx-code", text: c.code }),
      el("span", { class: "dx-title", text: c.title }),
      el("button", {
        type: "button", "aria-label": "Remove code " + c.code,
        onclick: () => removeDxCode(c.code),
      }, iconEl("close")),
    )));
}

function addDxCode(item) {
  if (state.recordDeleted || state.dxCodes.some((c) => c.code === item.code)) return;
  if (state.dxCodes.length >= 10) { toast("At most 10 codes per record", true); return; }
  state.dxCodes.push({ code: item.code, title: item.title });
  renderDxChips();
  markDirty();
  refreshCodeSuggestions();
}

function removeDxCode(code) {
  if (state.recordDeleted) return;
  state.dxCodes = state.dxCodes.filter((c) => c.code !== code);
  renderDxChips();
  markDirty();
  refreshCodeSuggestions();
}

// Suggestions follow the code search box when it has text, otherwise the
// diagnosis itself. A typed code always works; suggestions by meaning start
// once the server has built its code vectors (a one-off, minutes).
async function refreshCodeSuggestions() {
  const box = $("dx-suggest");
  if (state.recordDeleted) { box.replaceChildren(); return []; }
  const typed = $("dx-code-search").value.trim();
  const query = typed || $("f-diagnosis").value.trim();
  const seq = ++state.codeSeq;
  if (query.length < 2) { box.replaceChildren(); return []; }
  let body;
  try {
    body = await api("/api/codes/suggest?" + new URLSearchParams({ q: query, limit: "8" }));
  } catch (err) {
    if (seq !== state.codeSeq) return [];
    box.replaceChildren(el("div", { class: "dx-note", text: "Code suggestions unavailable: " + err.message }));
    return [];
  }
  const chosen = new Set(state.dxCodes.map((c) => c.code));
  const items = body.items.filter((i) => !chosen.has(i.code)).slice(0, typed ? 8 : 5);
  if (seq !== state.codeSeq) return items; // for the text asked about; a newer list is on screen
  const nodes = items.map((i) => el("button", {
    type: "button", class: "dx-option",
    title: "Add " + i.code + " to this record",
    onclick: () => addDxCode(i),
  },
    el("span", { class: "dx-code" }, iconEl("plus"), i.code),
    el("span", { class: "dx-title", text: i.title }),
    i.matched ? el("span", { class: "dx-via", text: "matched “" + i.matched + "”" }) : null,
  ));
  const st = body.status;
  if (st.state === "building" || st.state === "not_started") {
    const pct = st.total ? Math.floor((100 * st.done) / st.total) : 0;
    nodes.push(el("div", { class: "dx-note",
      text: "Suggestions by meaning are being prepared (" + pct + "%). Typing a code works now." }));
  } else if (st.state === "failed") {
    nodes.push(el("div", { class: "dx-note", text: "Suggestions by meaning failed to load: " + (st.error || "") }));
  } else if (!items.length && typed) {
    nodes.push(el("div", { class: "dx-note", text: "No " + st.code_set + " code matches “" + typed + "”." }));
  }
  box.replaceChildren(...nodes);
  return items;
}

// Enter in the code box: the exact code when a code was typed, otherwise the
// best match for the words. Always for the text in the box, never an older list.
async function addTypedCode() {
  const box = $("dx-code-search");
  const typed = box.value.trim();
  if (!typed) return;
  const viewSeq = state.viewSeq;
  const items = await refreshCodeSuggestions();
  if (viewSeq !== state.viewSeq || box.value.trim() !== typed) return;
  const bare = (code) => code.replace(".", "").toUpperCase();
  const isCode = /^[a-z]\d[0-9a-z](\.?[0-9a-z]{1,4})?$/i.test(typed);
  const pick = isCode ? items.find((i) => bare(i.code) === bare(typed)) : items[0];
  if (!pick) return;
  box.value = "";
  addDxCode(pick);
}

const scheduleCodeSuggestions = debounce(refreshCodeSuggestions, 400);

/* ---------- AI draft: course in hospital ---------- */

// Shown only when the server reports drafting is enabled and configured.
async function loadDraftStatus() {
  try {
    const st = await api("/api/draft/status");
    state.draft.enabled = Boolean(st.enabled);
  } catch (_) {
    state.draft.enabled = false;
  }
  $("btn-draft-course").classList.toggle("hidden", !state.draft.enabled);
}

function setDraftBusy(busy) {
  state.draft.busy = busy;
  $("btn-draft-course").disabled = busy || state.recordDeleted;
  $("btn-draft-course-label").textContent = busy ? "Drafting…" : "Draft with AI";
}

function hideDraftPanel() {
  state.draft.seq += 1; // any response still in flight is for a form that is gone
  state.draft.result = null;
  $("draft-panel").classList.add("hidden");
  setDraftBusy(false);
}

async function draftCourse() {
  if (state.draft.busy || state.recordDeleted) return;
  const payload = collectRecordPayload();
  payload.record_id = state.recordId;
  payload.patient_id = state.patient ? state.patient.id : null;
  if (!state.patient) {
    // Unsaved patient: sent only so the server can scrub the name from free text.
    payload.patient_name = $("p-name").value.trim() || null;
    payload.patient_sex = $("p-sex").value || null;
  }
  const seq = ++state.draft.seq;
  setDraftBusy(true);
  try {
    const result = await api("/api/draft/course-in-hospital", { json: payload });
    if (seq !== state.draft.seq) return;
    showDraft(result);
  } catch (err) {
    if (seq !== state.draft.seq) return;
    toast("Could not draft: " + err.message, true);
  } finally {
    if (seq === state.draft.seq) setDraftBusy(false);
  }
}

function showDraft(result) {
  state.draft.result = result;
  const empty = !result.course_in_hospital;
  const text = $("draft-text");
  text.textContent = empty ? "The record holds too little to draft from yet." : result.course_in_hospital;
  text.classList.toggle("is-empty", empty);
  const missing = result.missing_information || [];
  $("draft-missing-list").replaceChildren(...missing.map((q) => el("li", { text: q })));
  $("draft-missing").classList.toggle("hidden", !missing.length);
  const n = result.exemplar_record_ids.length;
  const basis = n
    ? "Written in the style of " + n + " similar past case" + (n === 1 ? "" : "s") + "."
    : (result.exemplar_note || "No similar past cases were used.");
  $("draft-meta").textContent = basis + " Model: " + result.model + ".";
  $("btn-draft-use").disabled = empty;
  $("draft-panel").classList.remove("hidden");
}

async function useDraft() {
  const result = state.draft.result;
  if (!result || !result.course_in_hospital) return;
  const area = $("f-course_in_hospital");
  const current = area.value.trim();
  if (current && current !== result.course_in_hospital) {
    const ok = await confirmDialog(
      "Replace the current text?",
      "Course in hospital already has text. Using the draft replaces it; the current text is not kept.",
      "Replace",
    );
    if (!ok) return;
  }
  area.value = result.course_in_hospital;
  hideDraftPanel();
  markDirty();
  area.focus();
  toast("Draft inserted. Review it before saving.");
}

/* ---------- Similar cases (match panel) ---------- */

function matchQueryText() {
  const treatment = [
    ...readTxTable("tx-hospital", "hospital"),
    ...readTxTable("tx-discharge", "discharge"),
  ].map((t) => [t.drug, t.dose, t.frequency, t.duration].filter(Boolean).join(" ")).join("; ");
  return [
    $("f-diagnosis").value,
    $("f-history").value,
    treatment,
  ].map((s) => s.trim()).filter(Boolean).join("\n");
}

const scheduleMatch = debounce(runMatch, 500);

function updateMatchToggleButton() {
  $("btn-toggle-match").classList.toggle("hidden", !state.matchPanelCollapsed);
}

function toggleMatchPanel() {
  state.matchPanelCollapsed = !state.matchPanelCollapsed;
  localStorage.setItem("mnh:matchPanelCollapsed", state.matchPanelCollapsed ? "1" : "0");
  updateMatchToggleButton();
  if (state.matchPanelCollapsed) {
    $("match-panel-wrap").classList.add("hidden");
    $("editor-layout").classList.remove("has-panel");
  } else {
    state.lastMatchKey = ""; // force a re-fetch now that it's visible again
    state.matchAvailable = true; // and try again if it was unavailable
    runMatch();
  }
}

async function runMatch() {
  if (!state.matchAvailable) return;
  if (state.matchPanelCollapsed) return;
  if (state.recordDeleted) return;
  if ($("view-editor").classList.contains("hidden")) return;
  const text = matchQueryText();
  const wrap = $("match-panel-wrap");
  const list = $("match-list");
  if (text.length < 8) {
    wrap.classList.add("hidden");
    $("editor-layout").classList.remove("has-panel");
    state.lastMatchKey = "";
    return;
  }
  const query = {
    text, limit: 5,
    exclude_record_id: state.recordId,
    patient_id: state.patient ? state.patient.id : null,
    admission_date: $("f-admission_date").value || null,
  };
  const key = JSON.stringify(query);
  if (key === state.lastMatchKey) return;
  state.lastMatchKey = key;

  // A request fired while the embedding model is still cold-loading (seen
  // ~3.5s in practice, vs ~50ms once warm) can resolve AFTER a later,
  // faster request for newer text. Without this guard the stale response
  // wins the race and overwrites the fresher results on screen.
  const requestId = ++state.matchRequestSeq;

  let results;
  try {
    results = await api("/api/match", { json: query });
  } catch (err) {
    if (requestId !== state.matchRequestSeq) return; // superseded by a newer request
    if (err.status === 401) return;
    if (err.status === 503) state.matchAvailable = false;
    state.lastMatchKey = "";
    wrap.classList.remove("hidden");
    $("editor-layout").classList.add("has-panel");
    list.replaceChildren(el("div", { class: "muted", text: "Similar-case search is unavailable: " + err.message }));
    return;
  }
  if (requestId !== state.matchRequestSeq) return; // superseded by a newer request
  wrap.classList.remove("hidden");
  $("editor-layout").classList.add("has-panel");
  if (!results.length) {
    list.replaceChildren(el("div", { class: "muted", text: "No similar past cases yet. Matches appear here as records build up." }));
    return;
  }
  list.replaceChildren(...results.map(renderMatchItem));
}

function renderMatchItem(result) {
  const record = result.record;
  const discharge = record.treatment_items.filter((t) => t.category === "discharge");
  const txText = discharge
    .map((t) => [t.drug, t.dose, t.frequency, t.duration].filter(Boolean).join(" "))
    .join("; ");
  const when = fmtDate(record.discharge_date || record.admission_date);
  return el("div", { class: "match-item" },
    el("div", { class: "m-head" },
      el("span", { class: "m-name", text: record.patient_name + (when ? " · " + when : "") }),
      el("span", { class: "m-score", text: Math.round(result.score * 100) + "%" }),
    ),
    el("div", { class: "m-dx", text: record.diagnosis || "No diagnosis recorded" }),
    txText ? el("div", {
      class: "m-tx",
      text: "Rx (" + (patientSize(record.weight, record.age_at_admission) || "weight not recorded") + "): " + txText,
    }) : null,
    el("div", { class: "m-actions" },
      discharge.length
        ? el("button", {
            class: "btn-secondary", type: "button",
            onclick: () => copyTreatment(record),
          }, iconEl("copy"), "Copy medicines")
        : null,
      el("button", {
        class: "btn-ghost", type: "button", title: "Open this record in a new tab",
        "aria-label": "Open this record in a new tab",
        onclick: () => window.open("#/record/" + record.id, "_blank"),
      }, iconEl("open")),
    ),
  );
}

function copyTreatment(record) {
  const discharge = record.treatment_items.filter((t) => t.category === "discharge");
  const existing = new Set(
    readTxTable("tx-discharge", "discharge").map((t) => (t.drug || "").toLowerCase())
  );
  // Drop the single empty starter row if it is the only one
  const container = $("tx-discharge");
  const rows = container.querySelectorAll(".tx-row:not(.tx-header-row)");
  if (rows.length === 1) {
    if ([...rows[0].querySelectorAll("input")].every((input) => !input.value.trim())) rows[0].remove();
  }
  const added = [];
  for (const item of discharge) {
    if (existing.has(item.drug.toLowerCase())) continue;
    added.push(addTxRow("tx-discharge", item));
  }
  let advice = null;
  if (!$("f-advice").value.trim() && record.advice) {
    $("f-advice").value = record.advice;
    advice = $("f-advice").value;
  }
  if (added.length || advice) {
    state.copiedDoses.push({
      weight: record.weight, age: record.age_at_admission, rows: added, advice,
    });
    state.dosesCheckedAt = null;
    renderDoseCheck();
    $("discharge-title").scrollIntoView({ block: "start" }); // the doses now need checking
  }
  markDirty();
  toast(added.length
    ? "Copied " + added.length + " medicine" + (added.length === 1 ? "" : "s")
    : "Medicines already on the list");
}

/* ---------- Copied doses: compare the two patients' weights ---------- */

// Weight is free text ("22 kg", "22", "850 g"). Returns kilograms, or null
// when it can't be read for certain.
function weightInKg(text) {
  const m = /^(\d+(?:\.\d+)?)\s*(kgs?|kilograms?|g|gms?|grams?)?\.?$/i.exec((text || "").trim());
  if (!m) return null;
  const grams = m[2] && m[2][0].toLowerCase() === "g";
  return Number(m[1]) / (grams ? 1000 : 1);
}

function patientSize(weight, age) {
  if (!(weight || "").trim()) return "";
  const kg = weightInKg(weight);
  const shown = /^[\d.]+$/.test(weight.trim()) && kg !== null ? kg + " kg" : weight.trim();
  return shown + ((age || "").trim() ? ", " + age.trim() : "");
}

function renderDoseCheck() {
  const host = $("dose-check");
  const mine = $("f-weight").value.trim();
  const mineKg = weightInKg(mine);
  const lines = [];
  for (const copy of state.copiedDoses) {
    const drugs = copy.rows
      .filter((row) => row.isConnected)
      .map((row) => row.querySelector('input[data-tx="drug"]').value.trim())
      .filter(Boolean);
    if (copy.advice && $("f-advice").value === copy.advice) drugs.push("Advice");
    if (!drugs.length) continue;
    if (mineKg !== null && weightInKg(copy.weight) === mineKg) continue; // same weight
    const size = patientSize(copy.weight, copy.age);
    lines.push(drugs.join(", ") + ": copied from " +
      (size ? "a patient of " + size + "." : "a patient whose weight was not recorded."));
  }
  if (!lines.length || state.dosesCheckedAt === mine) {
    host.replaceChildren();
    return;
  }
  host.replaceChildren(el("div", { class: "banner banner-warn dose-check" },
    el("strong", { class: "with-icon" }, iconEl("warning"), el("span", {
      text: mine
        ? "Check these doses for this patient, who weighs " + patientSize(mine) + "."
        : "Check these doses. This patient's weight has not been entered.",
    })),
    el("ul", {}, ...lines.map((text) => el("li", { text }))),
    el("button", {
      class: "btn-secondary", type: "button",
      onclick: () => { state.dosesCheckedAt = $("f-weight").value.trim(); renderDoseCheck(); },
    }, "Doses checked"),
  ));
}

/* ---------- Users (admin) ---------- */

function userStatus(u) {
  if (!u.is_active) return el("span", { class: "chip chip-deleted", text: "Inactive" });
  if (u.locked_until && new Date(u.locked_until + "Z") > new Date()) {
    return el("span", {
      class: "chip chip-draft", text: "Locked until " + fmtDateTime(u.locked_until),
      title: "Too many failed sign-ins from at least one device. Unlock clears every block.",
    });
  }
  return el("span", { class: "chip chip-ok", text: "Active" });
}

async function showUsers() {
  showView("view-users");
  const host = $("users-table");
  host.replaceChildren(el("div", { class: "skeleton-row" }), el("div", { class: "skeleton-row" }));
  let users;
  try {
    users = await api("/api/users");
  } catch (err) {
    host.replaceChildren(el("div", { class: "empty-state", text: "Could not load users: " + err.message }));
    return;
  }
  const me = state.user;
  const table = el("table", { class: "data" },
    el("thead", {}, el("tr", {},
      ...["Username", "Name", "Role", "Status", "Last sign-in", "Actions"].map((h) => el("th", { text: h })))),
    el("tbody", {}, ...users.map((u) => {
      const self = me && u.id === me.id;
      const actions = el("div", { class: "row-actions" },
        el("button", { class: "btn-secondary", type: "button", onclick: () => openResetDialog(u) }, "Reset password"),
        u.locked_until ? el("button", {
          class: "btn-secondary", type: "button",
          onclick: (e) => withBusy(e.currentTarget, () => patchUser(u, { unlock: true }, "Account unlocked")),
        }, "Unlock") : null,
        self ? null : el("button", {
          class: "btn-secondary", type: "button",
          onclick: (e) => withBusy(e.currentTarget, () => patchUser(u,
            { role: u.role === "admin" ? "staff" : "admin" },
            u.role === "admin" ? "Now staff" : "Now an administrator")),
        }, u.role === "admin" ? "Make staff" : "Make admin"),
        self ? null : el("button", {
          class: u.is_active ? "btn-danger-ghost" : "btn-secondary", type: "button",
          onclick: (e) => withBusy(e.currentTarget, async () => {
            if (u.is_active) {
              const ok = await confirmDialog("Deactivate " + u.display_name + "?",
                "They are signed out everywhere immediately and cannot sign in again until reactivated. Their name stays on every record and audit entry.",
                "Deactivate", true);
              if (!ok) return;
            }
            await patchUser(u, { is_active: !u.is_active }, u.is_active ? "User deactivated" : "User reactivated");
          }),
        }, u.is_active ? "Deactivate" : "Reactivate"),
      );
      return el("tr", {},
        el("td", { class: "mono", text: u.username + (self ? " (you)" : "") }),
        el("td", { class: "wrap", text: u.display_name }),
        el("td", {}, el("span", { class: "chip chip-role" + (u.role === "admin" ? " is-admin" : ""),
          text: u.role === "admin" ? "Admin" : "Staff" })),
        el("td", {}, userStatus(u)),
        el("td", { text: u.last_login_at ? fmtDateTime(u.last_login_at) : "Never" }),
        el("td", {}, actions),
      );
    })),
  );
  host.replaceChildren(table);
}

async function patchUser(user, patch, successMessage) {
  try {
    await api("/api/users/" + user.id, { method: "PATCH", json: patch });
    toast(successMessage);
    showUsers();
  } catch (err) {
    toast(err.message, true);
  }
}

async function submitNewUser(event) {
  event.preventDefault();
  const payload = {
    username: $("u-username").value.trim().toLowerCase(),
    display_name: $("u-display").value.trim(),
    role: $("u-role").value,
    password: $("u-password").value,
  };
  if (payload.password.length < 12) { showError("u-error", "Temporary password must be at least 12 characters."); return; }
  await guardedSubmit($("form-user"), async () => {
    try {
      await api("/api/users", { json: payload });
    } catch (err) {
      showError("u-error", err.message);
      return;
    }
    $("dlg-user").close();
    toast("User " + payload.username + " created");
    showUsers();
  });
}

let resetTarget = null;

function openResetDialog(user) {
  resetTarget = user;
  openDialog("dlg-reset", () => {
    $("reset-title").textContent = "Reset password for " + user.display_name;
  });
}

async function submitResetPassword(event) {
  event.preventDefault();
  if (!resetTarget) return;
  const pw = $("reset-password").value;
  if (pw.length < 12) { showError("reset-error", "Password must be at least 12 characters."); return; }
  const target = resetTarget;
  await guardedSubmit($("form-reset"), async () => {
    try {
      await api("/api/users/" + target.id + "/reset-password", { json: { new_password: pw } });
    } catch (err) {
      showError("reset-error", err.message);
      return;
    }
    $("dlg-reset").close();
    toast("Password reset for " + target.username);
    showUsers();
  });
}

/* ---------- Audit log (admin) ---------- */

async function showAudit() {
  showView("view-audit");
  const select = $("audit-action");
  if (select.options.length <= 1) {
    try {
      const meta = await api("/api/audit/actions");
      const groups = new Map();
      for (const a of meta.actions) {
        const prefix = a.split(".")[0];
        if (!groups.has(prefix)) groups.set(prefix, []);
        groups.get(prefix).push(a);
      }
      for (const [prefix, actions] of groups) {
        select.append(el("option", { value: prefix + ".", text: "All " + prefix + " events" }));
        for (const a of actions) select.append(el("option", { value: a, text: a }));
      }
    } catch (_) { /* filter stays free-form */ }
  }
  await loadAudit(true);
}

function auditParams() {
  const p = {};
  const username = $("audit-username").value.trim().toLowerCase();
  const action = $("audit-action").value;
  const entityType = $("audit-entity-type").value;
  const entityId = $("audit-entity-id").value.trim();
  const since = $("audit-since").value;
  const until = $("audit-until").value;
  if (username) p.username = username;
  if (action) p.action = action;
  if (entityType) p.entity_type = entityType;
  if (entityId) p.entity_id = entityId;
  if (since) p.since = new Date(since + "T00:00:00").toISOString();
  if (until) p.until = new Date(until + "T23:59:59.999").toISOString();
  return p;
}

function describeDetail(detail) {
  if (!detail) return "";
  return Object.entries(detail).map(([k, v]) =>
    k + "=" + (Array.isArray(v) ? v.join(",") : String(v))).join("  ");
}

async function loadAudit(reset) {
  const host = $("audit-table");
  const more = $("btn-audit-more");
  if (!reset && (state.audit.loading || state.audit.nextBeforeId === null)) return;
  if (reset) {
    const id = $("audit-entity-id").value.trim();
    if (id && !/^\d{1,15}$/.test(id)) {
      toast("Entity # must be a number, such as 12.", true);
      $("audit-entity-id").focus();
      return;
    }
    state.audit.seq += 1;
    state.audit.shown = 0;
    state.audit.nextBeforeId = null;
    state.audit.params = auditParams();
    host.replaceChildren(el("div", { class: "skeleton-row" }), el("div", { class: "skeleton-row" }));
  }
  const seq = state.audit.seq;
  const params = new URLSearchParams(state.audit.params);
  params.set("limit", "100");
  if (!reset) params.set("before_id", String(state.audit.nextBeforeId));
  state.audit.loading = true;
  more.disabled = true;
  let page;
  try {
    page = await api("/api/audit?" + params.toString());
  } catch (err) {
    if (seq !== state.audit.seq) return;
    if (reset) {
      host.replaceChildren(el("div", { class: "empty-state", text: "Could not load audit log: " + err.message }));
      $("audit-count").textContent = "";
      more.classList.add("hidden");
    } else {
      toast("Could not load more: " + err.message, true);
    }
    return;
  } finally {
    if (seq === state.audit.seq) {
      state.audit.loading = false;
      more.disabled = false;
    }
  }
  if (seq !== state.audit.seq) return;
  const rows = page.items.map((r) => el("tr", {},
    el("td", { text: fmtDateTime(r.ts) }),
    el("td", { class: "mono", text: r.username || "—" }),
    el("td", { class: "mono", text: r.action }),
    el("td", { text: r.entity_type ? r.entity_type + (r.entity_id != null ? " #" + r.entity_id : "") : "" }),
    el("td", { class: "mono", text: r.ip || "" }),
    el("td", { class: "wrap mono", text: describeDetail(r.detail) }),
  ));
  let tbody = host.querySelector("tbody");
  if (reset || !tbody) {
    if (!page.items.length) {
      host.replaceChildren(el("div", { class: "empty-state" },
        el("div", { class: "e-title", text: "No audit entries match" })));
      $("audit-count").textContent = "";
      more.classList.add("hidden");
      return;
    }
    const table = el("table", { class: "data" },
      el("thead", {}, el("tr", {},
        ...["Time", "User", "Action", "Entity", "IP", "Detail"].map((h) => el("th", { text: h })))),
      el("tbody", {}, ...rows),
    );
    host.replaceChildren(table);
  } else {
    tbody.append(...rows);
  }
  state.audit.shown += page.items.length;
  state.audit.nextBeforeId = page.next_before_id;
  $("audit-count").textContent = state.audit.shown + " of " + page.total + " entries";
  more.classList.toggle("hidden", page.next_before_id === null);
}

/* ---------- Wire-up ---------- */

function startApp() {
  if (state.booted) { route(); return; }
  state.booted = true;
  updateMatchToggleButton();
  $("btn-toggle-match").addEventListener("click", toggleMatchPanel);
  $("btn-hide-match").addEventListener("click", toggleMatchPanel);
  $("btn-draft-course").addEventListener("click", draftCourse);
  $("f-diagnosis").addEventListener("input", scheduleCodeSuggestions);
  $("dx-code-search").addEventListener("input", (e) => {
    e.stopPropagation(); // searching codes is not an edit; adding one is
    scheduleCodeSuggestions();
  });
  $("dx-code-search").addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault(); // not a form submit
    addTypedCode();
  });
  $("btn-draft-use").addEventListener("click", useDraft);
  $("btn-draft-discard").addEventListener("click", hideDraftPanel);
  loadDraftStatus();

  $("btn-new-record").addEventListener("click", () => navigate("#/record/new"));
  $("nav-records").addEventListener("click", () => navigate("#/"));
  $("nav-patients").addEventListener("click", () => navigate("#/patients"));
  $("nav-follow-ups").addEventListener("click", () => navigate("#/follow-ups"));
  $("follow-ups-show-seen").addEventListener("change", loadFollowUps);
  $("nav-users").addEventListener("click", () => navigate("#/users"));
  $("nav-audit").addEventListener("click", () => navigate("#/audit"));
  $("btn-back").addEventListener("click", () => navigate(state.listHash));
  $("user-menu").addEventListener("click", (e) => {
    if (e.target.closest(".menu button")) $("user-menu").open = false;
  });
  document.addEventListener("click", (e) => {
    if (!$("user-menu").contains(e.target)) $("user-menu").open = false;
  });
  $("btn-save").addEventListener("click", saveRecord);
  $("btn-delete-record").addEventListener("click", deleteRecord);
  $("btn-restore-record").addEventListener("click", (e) => {
    if (state.recordId !== null) withBusy(e.currentTarget, () => restoreRecord(state.recordId));
  });
  $("home-search").addEventListener("input", debounce(() => {
    loadRecordList($("home-search").value.trim());
  }, 300));
  $("home-drafts").addEventListener("change", () => loadRecordList(""));
  $("home-show-deleted").addEventListener("change", () => loadRecordList($("home-search").value.trim()));
  $("home-search-section").addEventListener("change", () => loadRecordList($("home-search").value.trim()));
  $("patients-search").addEventListener("input", debounce(() => {
    loadPatientList($("patients-search").value.trim());
  }, 300));
  $("patients-show-deleted").addEventListener("change", () => loadPatientList($("patients-search").value.trim()));
  $("btn-patient-back").addEventListener("click", () => navigate("#/patients"));
  $("btn-new-for-patient").addEventListener("click", () => {
    if (state.profilePatient) navigate("#/record/new/" + state.profilePatient.id);
  });
  $("btn-save-patient").addEventListener("click", savePatientProfile);
  $("patient-form").addEventListener("input", () => {
    state.profileEdits += 1;
    state.profileDirty = true;
    $("patient-save-status").textContent = "Unsaved changes";
  });
  $("btn-delete-patient").addEventListener("click", deletePatient);
  $("btn-restore-patient").addEventListener("click", (e) => {
    if (state.profilePatient) withBusy(e.currentTarget, () => restorePatient(state.profilePatient.id));
  });

  $("btn-add-hospital").addEventListener("click", () => { addTxRow("tx-hospital").querySelector("input").focus(); markDirty(); });
  $("btn-add-discharge").addEventListener("click", () => { addTxRow("tx-discharge").querySelector("input").focus(); markDirty(); });

  $("p-name").addEventListener("input", () => { suggestPatients(); markDirty(); });
  $("patient-suggestions").parentElement.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    $("p-name").focus();
    hideSuggestions();
  });
  $("patient-suggestions").parentElement.addEventListener("focusout", () => setTimeout(() => {
    if (!$("patient-suggestions").parentElement.contains(document.activeElement)) hideSuggestions();
  }, 200));
  ["p-sex", "p-dob"].forEach((id) => $(id).addEventListener("input", markDirty));
  $("btn-change-patient").addEventListener("click", unlockPatient);

  $("record-form").addEventListener("input", markDirty);
  ["p-dob", "f-admission_date"].forEach((id) => $(id).addEventListener("input", fillAge));
  $("btn-discharge-now").addEventListener("click", () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    $("f-discharge_date").value = now.toISOString().slice(0, 16);
    markDirty();
  });
  $("f-weight").addEventListener("input", renderDoseCheck);
  $("f-advice").addEventListener("input", renderDoseCheck);
  $("f-status").addEventListener("change", () => { updateStatusChip(); markDirty(); });

  $("btn-export-pdf").addEventListener("click", (e) => withBusy(e.currentTarget, printRecord));

  $("btn-add-user").addEventListener("click", () => openDialog("dlg-user", () => { $("u-role").value = "staff"; }));
  $("audit-form").addEventListener("submit", (e) => { e.preventDefault(); loadAudit(true); });
  $("btn-audit-clear").addEventListener("click", () => {
    ["audit-username", "audit-entity-id", "audit-since", "audit-until"].forEach((id) => { $(id).value = ""; });
    $("audit-action").value = "";
    $("audit-entity-type").value = "";
    loadAudit(true);
  });
  $("btn-audit-more").addEventListener("click", () => loadAudit(false));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") $("user-menu").open = false;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "s") {
      const save = !$("view-editor").classList.contains("hidden") ? saveRecord
        : !$("view-patient").classList.contains("hidden") ? savePatientProfile : null;
      if (!save) return;
      e.preventDefault();
      if ($("login-overlay").classList.contains("hidden") && !document.querySelector("dialog[open]")) save();
    }
  });

  window.addEventListener("beforeunload", (e) => {
    if (unsavedView()) e.preventDefault();
  });

  window.addEventListener("hashchange", onHashChange);
  route();
}

async function init() {
  renderIcons();
  wireDialogs();
  $("login-form").addEventListener("submit", submitLogin);
  $("btn-logout").addEventListener("click", logout);
  $("btn-account").addEventListener("click", () => openDialog("dlg-password"));

  api("/api/clinic").then((clinic) => {
    const name = clinic.clinic_name || "Discharge Records";
    const sub = [clinic.doctor_name, clinic.doctor_qualifications].filter(Boolean).join(", ");
    $("clinic-name").textContent = name;
    $("clinic-sub").textContent = sub;
    $("login-clinic").textContent = name;
    $("login-sub").textContent = sub;
    document.title = name + " · Discharge Records";
  }).catch(() => { /* header falls back to defaults */ });

  let user = null;
  let bootError = null;
  try {
    user = await api("/api/auth/me");
  } catch (err) {
    if (err.status !== 401) bootError = err;
  }
  if (user) {
    setUser(user);
    hideLogin();
    startApp();
  } else {
    showLogin(false);
    if (bootError) showError("login-error", bootErrorMessage(bootError));
  }
}

document.addEventListener("DOMContentLoaded", init);
