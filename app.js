// Back end: sign-in, starting balances, entries, and live numbers on Home and Add.
const config = {
  apiKey: "AIzaSyDLXSTQ7a1pn0rM1-4YaTasM5bcR4t-4Ks", authDomain: "sd-xpences.firebaseapp.com",
  projectId: "sd-xpences", storageBucket: "sd-xpences.firebasestorage.app",
  messagingSenderId: "850754169524", appId: "1:850754169524:web:b2305627c44a7366bc05e1"
};
const base = "https://www.gstatic.com/firebasejs/13.5.1/firebase-";
const [{ initializeApp }, A, F] = await Promise.all(["app", "auth", "firestore"].map(m => import(base + m + ".js")));
const app = initializeApp(config), auth = A.getAuth(app);
const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache() });

const page = location.pathname.split("/").pop();
const theme = page.includes("_light") ? "light" : "dark";
const name = page.replace(/_(dark|light)_mode\.html$/, "");
const go = n => location.replace(`${n}_${theme}_mode.html`);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const token = (t, el) => $(`[data-design-text-token="${t}"]`, el);
const taka = n => (n < 0 ? "-৳" : "৳") + Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
const ref = (...p) => F.doc(db, "users", auth.currentUser.uid, ...p);
// Offline, a write only resolves once the internet returns, so wait briefly and move on.
const save = write => Promise.race([write.catch(e => alert(e.message)), new Promise(r => setTimeout(r, 800))]);
let opening = { Cash: 0, bKash: 0 }, entries = [];
const wallets = () => Object.keys(opening);
let loaded = false, filled = false;
// One-shot messages passed from the previous page.
const take = k => { const v = sessionStorage.getItem(k); sessionStorage.removeItem(k); return v; };
const editId = name === "add_transaction" ? take("sdxEdit") : null;
const startTab = name === "add_transaction" ? take("sdxTab") : null;
const pick = { wallet: "Cash", category: "Food", from: "Cash" };


function balances() {
  const b = { ...opening };
  for (const e of entries) {
    b[e.wallet] += e.type === "income" ? e.amount - e.fee : -(e.amount + e.fee);
    if (e.type === "transfer") b[e.to] += e.amount;
  }
  return b;
}

const PALETTE = ["#FF7A33", "#00B4D8", "#A855F7", "#22C55E", "#3B82F6", "#EC4899", "#EF4444", "#FACC15", "#14B8A6", "#94A3B8"];
const NAMES = { Ride: "Transport", Study: "Education", Net: "Internet", Shop: "Shopping", Fun: "Entertainment", Other: "Others" };
let categories = [["Food", "restaurant", "Lunch, Dinner, Groceries, Snacks"], ["Transport", "directions_bus", "Bus, Rickshaw, CNG, Fuel"], ["Education", "school", "Books, Tuition, Courses"], ["Mobile", "smartphone", "Recharge, Data Pack"], ["Internet", "wifi", "Broadband, Router"], ["Shopping", "shopping_bag", "Clothing, Tech, Home"], ["Health", "medical_services", "Medicine, Doctor, Fitness"], ["Entertainment", "movie", "Streaming, Games, Outing"], ["Lent", "handshake", "Friends, Family"], ["Others", "category", "Gifts, Misc"]].map(([name, icon, subs], i) => ({ name, icon, subs, color: PALETTE[i] }));
const colorOf = c => categories.find(x => x.name === c)?.color || "#94A3B8";
let budgets = { monthly: 0, cats: {} }, goals = [], loans = [];
let tags = [], splitting = false, catClasses;
const view = { filter: "all", query: "", newest: true };
const month = () => new Date().toLocaleDateString("en-CA").slice(0, 7);
const label = e => e.type === "transfer" ? `${e.wallet} → ${e.to}` : e.category || "Income";
const dmy = d => { d = new Date(d); return `${d.getDate()} ${d.toLocaleDateString("en-US", { month: "long" })} ${d.getFullYear()}`; };
const clock = d => new Date(d).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const monthSoFar = () => { const d = new Date(); return d.getDate() === 1 ? dmy(d) : `1–${dmy(d)}`; };
const FEE_TYPES = {
  custom: "Custom (type the fee)",
  send: "Send Money",
  priyoSend: "Send Money to Priyo number",
  priyoAgent: "Cash Out, Priyo Agent (1.395%)",
  agent: "Cash Out, other agent (1.85%)",
  atm: "Cash Out, ATM (1.49%)",
  bank: "bKash to Bank (1%)",
  brac: "bKash to BRAC Bank (1.25%)",
  addMoney: "Add Money from bank (free)"
};
const TONE = { income: "#10b981", expense: "#f43f5e", transfer: "#06b6d4" };
const iconOf = e => e.type === "income" ? "arrow_downward" : e.type === "transfer" ? "swap_horiz" : categories.find(c => c.name === e.category)?.icon || "payments";
const toneOf = e => (e.type === "expense" ? colorOf(e.category) : TONE[e.type]);
const signed = e => (e.type === "income" ? "+" : e.type === "expense" ? "-" : "") + taka(e.amount);
const hide = s => $$(s).forEach(el => { el.style.display = "none"; });
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const row = e => `<li data-id="${e.id}" style="display:flex;justify-content:space-between;gap:12px;align-items:center;padding:14px;margin:8px 0;border:1px solid rgba(127,160,255,.25);border-radius:18px"><span class="material-symbols-outlined" style="flex:none;width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:12px;color:${toneOf(e)};background:${toneOf(e)}26">${esc(iconOf(e))}</span><span style="flex:1;min-width:0">${esc(e.note || label(e))}<br><small style="opacity:.7">${esc(label(e))} · ${esc(e.wallet)} · ${clock(e.date)}, ${dmy(e.date)}${e.fee ? " · fee " + taka(e.fee) : ""}${e.sub ? " · " + esc(e.sub) : ""}${e.tags?.length ? " · " + esc(e.tags.join(" ")) : ""}</small></span><b style="color:${TONE[e.type]}">${signed(e)}</b></li>`;

function renderHistory() {
  const q = view.query.toLowerCase(), [kind, value] = view.filter.split(":");
  const f = JSON.parse(sessionStorage.getItem("sdxFilter") || "null");
  const shown = entries.filter(e => (!f || matches(e, f))).filter(e =>
    (kind !== "cat" || e.category === value) &&
    (kind !== "wallet" || e.wallet === value || e.to === value) &&
    (kind !== "date" || e.date.startsWith(month())) &&
    `${e.note} ${label(e)} ${e.sub || ""} ${(e.tags || []).join(" ")} ${e.wallet} ${e.amount}`.toLowerCase().includes(q)
  ).sort((a, b) => (view.newest ? 1 : -1) * b.date.localeCompare(a.date));
  $('section[aria-label="History header and view switch"] [data-design-text-token="label-sm"]').textContent = `${shown.length} transactions`;
  $("#list-view-panel").innerHTML = shown.length ? `<p style="opacity:.7">Tap an entry to view, edit or delete it.</p><ul>${shown.map(row).join("")}</ul>`
    : `<div style="padding:40px 16px;text-align:center"><img src="../icon-192.png" alt="" style="width:64px;height:64px;border-radius:16px;margin:auto"><p>${entries.length ? "Nothing matches" : "No transactions yet"}</p><p style="opacity:.7">${entries.length ? "Change the search or filters." : "Tap + to add your first income or expense."}</p></div>`;
  $("#sdx-clear").hidden = !f;
}

// Which period the Category Breakdown shows. Remembered while the app stays open.
const range = JSON.parse(sessionStorage.sdxRange || "null") || { mode: "month", month: "", from: "", to: "" };
function rangeDates() {
  const now = new Date(), iso = d => d.toLocaleDateString("en-CA");
  if (range.mode === "week") return [iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6)), iso(now)];
  if (range.mode === "all") return ["", "9999-12-31"];
  if (range.mode === "custom") return [range.from, range.to || "9999-12-31"];
  const m = range.month || month();
  return [`${m}-01`, `${m}-31`];
}
function rangeLabel(from, to) {
  if (range.mode === "all") return "All time";
  if (range.mode === "week") return "Last 7 days";
  if (range.mode === "custom") return range.from || range.to ? `${range.from ? dmy(from + "T00:00") : "Start"} – ${range.to ? dmy(to + "T00:00") : "today"}` : "Pick dates";
  if (!range.month || range.month === month()) return monthSoFar();
  return new Date(from + "T00:00").toLocaleDateString("en-US", { month: "long", year: "numeric" });
}
function addRangeControls(card) {
  const look = "background:#111a33;color:#fff;border:1px solid #2b4bb8;border-radius:12px;padding:8px 10px;min-width:0;flex:1 1 140px";
  card.firstElementChild.insertAdjacentHTML("afterend", `<div id="sdx-range" style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0">
    <select data-key="mode" aria-label="Period" style="${look};flex-basis:100%"><option value="week">Weekly</option><option value="month">Monthly</option><option value="all">Lifetime</option><option value="custom">Custom dates</option></select>
    <input data-key="month" type="month" aria-label="Month" style="${look}">
    <input data-key="from" type="date" aria-label="From date" style="${look}">
    <input data-key="to" type="date" aria-label="To date" style="${look}"></div>`);
  $("#sdx-range").addEventListener("change", ev => {
    range[ev.target.dataset.key] = ev.target.value;
    sessionStorage.sdxRange = JSON.stringify(range);
    renderChart();
  });
}

function renderChart() {
  const spent = {};
  const [from, to] = rangeDates();
  for (const e of entries.filter(e => e.type === "expense" && e.date.slice(0, 10) >= from && e.date.slice(0, 10) <= to)) spent[e.category] = (spent[e.category] || 0) + e.amount;
  const total = Object.values(spent).reduce((a, b) => a + b, 0);
  const card = $('svg[aria-label^="Spending donut"], svg[data-donut]').closest("article");
  if (!$("#sdx-range")) addRangeControls(card);
  for (const field of $$("#sdx-range [data-key]")) {
    const key = field.dataset.key;
    field.value = key === "month" ? range.month || month() : range[key];
    field.style.display = key === "mode" || (key === "month" ? range.mode === "month" : range.mode === "custom") ? "" : "none";
  }
  const svg = $("svg", card), legend = svg.parentElement.nextElementSibling;
  svg.dataset.donut = "1"; svg.setAttribute("aria-label", "Spending by category");
  let at = 0;
  svg.innerHTML = '<circle cx="50" cy="50" r="40" fill="none" stroke="rgba(127,127,127,.2)" stroke-width="12"/>' + Object.entries(spent).map(([c, v]) => {
    const len = v / total * 251.33, arc = `<circle cx="50" cy="50" r="40" fill="none" stroke="${colorOf(c)}" stroke-width="12" stroke-dasharray="${len} 251.33" stroke-dashoffset="${-at}"/>`;
    at += len; return arc;
  }).join("");
  token("mono-md", svg.parentElement).textContent = taka(total);
  token("label-sm", card).textContent = rangeLabel(from, to);
  legend.innerHTML = Object.entries(spent).map(([c, v]) => `<div style="display:flex;justify-content:space-between"><span style="color:${colorOf(c)}">● ${c}</span><span>${taka(v)}</span></div>`).join("") || "<div>No spending in this period</div>";
}

// Outlines whichever wallet is selected.
function markWallet() {
  const buttons = $$(".wallet-btn"), plain = $('.wallet-btn[data-wallet="bKash"]').className;
  for (const el of buttons) {
    const on = el.dataset.wallet === pick.wallet;
    el.className = plain;
    el.style.outline = on ? "2px solid #00d4ff" : "none";
    el.style.background = on ? "rgba(0,212,255,.14)" : "";
    el.setAttribute("aria-pressed", String(on));
  }
}

function renderWallets(b, total) {
  const extra = wallets().filter(w => w !== "Cash" && w !== "bKash");
  if (name === "home") for (const w of extra) {
    const base = $('a[href="#wallet-bkash"]');
    let card = $$("a[data-extra]").find(a => a.dataset.extra === w);
    if (!card) { card = base.cloneNode(true); card.dataset.extra = w; card.href = "#"; base.parentElement.append(card); }
    token("label-sm", card).textContent = w;
    token("title-md", card).textContent = taka(b[w]);
  }
  if (name === "add_transaction") {
    for (const w of extra) {
      if ($$(".wallet-btn").some(el => el.dataset.wallet === w)) continue;
      const base = $('.wallet-btn[data-wallet="Cash"]'), btn = base.cloneNode(true);
      btn.dataset.wallet = w; btn.setAttribute("aria-pressed", "false");
      token("label-lg", btn).textContent = w;
      base.parentElement.append(btn);
    }
    markWallet();
    const section = $("#wallet-transfer-section");
    if (!$("#sdx-from")) {
      section.lastElementChild.innerHTML = ["from", "to"].map(k => `<label style="flex:1">${k === "from" ? "From" : "To"} <select id="sdx-${k}" style="width:100%;background:#111a33;color:#fff;border-radius:12px"></select></label>`).join("");
    }
    for (const [id, i] of [["#sdx-from", 0], ["#sdx-to", 1]]) {
      const sel = $(id), chosen = sel.value || wallets()[i];
      sel.replaceChildren(...wallets().map(w => new Option(w, w)));
      sel.value = chosen;
    }
  }
  if (name !== "wallets") return;
  $('section[aria-label="Combined wallet balance"] div div span:last-child').textContent = taka(total);
  $("header h1").nextElementSibling.textContent = `${wallets().length} active wallets`;
  const list = $('section[aria-label="Your wallets"]');
  list.sample ??= $("article", list).cloneNode(true);
  $$("article", list).forEach(a => a.remove());
  const ratio = $$('section[aria-label="Combined wallet balance"] [style*="width"]');
  ratio.forEach((part, i) => { const w = i ? "Cash" : "bKash"; part.style.width = `${total > 0 ? Math.max(0, b[w]) / total * 100 : 0}%`; });
  for (const w of wallets()) {
    const card = list.sample.cloneNode(true), button = $("button[data-wallet]", card);
    button.dataset.wallet = w;
    const info = button.parentElement.firstElementChild.lastElementChild;
    info.children[0].textContent = w;
    info.children[1].textContent = w === "Cash" ? "Physical wallet" : "Wallet";
    const icon = $(".material-symbols-outlined", button.parentElement.firstElementChild);
    if (icon) icon.textContent = w === "Cash" ? "payments" : w === "bKash" ? "smartphone" : "account_balance_wallet";
    const amounts = card.lastElementChild;
    amounts.firstElementChild.textContent = taka(b[w]);
    [...amounts.children].slice(1).forEach(x => x.remove());
    list.append(card);
  }
}

function renderDetails() {
  const e = entries.find(x => x.id === sessionStorage.getItem("sdxId"));
  if (!e) return;
  const when = `${clock(e.date)}, ${dmy(e.date)}`;
  if (name === "delete_confirmation") {
    const box = $("#btn-confirm-delete").closest("div").parentElement;
    const text = $$("p", box)[0];
    for (const leaf of $$("body *").filter(n => !n.children.length && !["SCRIPT", "STYLE", "P"].includes(n.tagName))) {
      const value = leaf.textContent.trim();
      const role = leaf.dataset.sdx || (value === "Food · Lunch" ? "title" : /^Cash · Dec/.test(value) ? "meta" : value === "-৳180" ? "amount" : "");
      if (!role) continue;
      leaf.dataset.sdx = role;
      leaf.textContent = role === "title" ? [label(e), e.note].filter(Boolean).join(" · ") : role === "meta" ? `${e.wallet} · ${dmy(e.date)}` : signed(e);
    }
    if (text) text.textContent = `This will remove the ${signed(e)} ${label(e)} entry from ${e.wallet}.`;
    // The page behind the pop-up still holds design samples, so blank it.
    const behind = $("main"); if (behind && !behind.contains(box)) behind.style.visibility = "hidden";
    return;
  }
  const hero = $("main > section");
  $("header h1").nextElementSibling.textContent = when;
  $("p", hero).textContent = signed(e);
  $("h2", hero).textContent = label(e);
  $("p", hero).previousElementSibling.textContent = e.type[0].toUpperCase() + e.type.slice(1);
  const rows = $$('section[aria-label="Transaction metadata"] > div');
  [e.wallet, [label(e), e.sub, ...(e.tags || [])].filter(Boolean).join(" · "), when].forEach((v, i) => { const spans = $$("span", rows[i]); spans[spans.length - 1].textContent = v; });
  $("p", rows[4]).textContent = e.note || "No note";
  const note = $("#delete-modal p"); if (note) note.textContent = `This will remove the ${signed(e)} entry from ${e.wallet}.`;
}

// Puts the entry being edited back into the Add page.
function fillForm() {
  const e = entries.find(x => x.id === editId);
  if (!e || filled) return;
  filled = true;
  $(`[data-tab="${e.type}"]`).click();
  $("#tx-amount").value = e.amount;
  feeInput.value = e.fee || "";
  $("#sdx-fee-type").value = e.feeType || "custom";
  $('input[placeholder*="ote"], textarea').value = e.note;
  $("#sdx-date").value = e.date;
  if (e.type === "transfer") { $("#sdx-from").value = e.wallet; $("#sdx-to").value = e.to; }
  else $$(".wallet-btn").find(el => el.dataset.wallet === e.wallet)?.click();
  if (e.category) { pick.category = e.category; renderCategories(); $("#sdx-sub").value = e.sub || ""; }
  tags = [...(e.tags || [])]; renderTags();
}

// Which period Reports shows. Remembered while the app stays open.
const rep = JSON.parse(sessionStorage.sdxReport || "null") || { mode: "month", month: "", year: "", from: "", to: "" };
function showPeriod(changes) {
  Object.assign(rep, changes);
  sessionStorage.sdxReport = JSON.stringify(rep);
  renderReports();
}
function reportDates() {
  if (rep.mode === "year") { const y = rep.year || month().slice(0, 4); return [`${y}-01-01`, `${y}-12-31`]; }
  if (rep.mode === "custom") return [rep.from, rep.to || "9999-12-31"];
  const m = rep.month || month();
  return [`${m}-01`, `${m}-31`];
}
function reportTitle(from, to) {
  if (rep.mode === "custom") return rep.from || rep.to ? `${rep.from ? dmy(from + "T00:00") : "Start"} – ${rep.to ? dmy(to + "T00:00") : "today"}` : "Pick your dates";
  if (rep.mode === "year") return !rep.year || rep.year === month().slice(0, 4) ? `1 January – ${dmy(new Date())}` : rep.year;
  if (!rep.month || rep.month === month()) return monthSoFar();
  return new Date(from + "T00:00").toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

// The drop-down and date boxes above the report.
function reportControls() {
  if (!$("#sdx-period")) {
    const look = "background:#111a33;color:#fff;border:1px solid #2b4bb8;border-radius:12px;padding:10px;min-width:0;flex:1 1 140px";
    const html = `<div id="sdx-period" style="display:flex;flex-wrap:wrap;gap:8px;margin:12px 0">
      <select data-key="mode" aria-label="Period" style="${look};flex-basis:100%"><option value="month">Monthly</option><option value="year">Yearly</option><option value="custom">Custom dates</option></select>
      <input data-key="month" type="month" aria-label="Month" style="${look}">
      <select data-key="year" aria-label="Year" style="${look}"></select>
      <input data-key="from" type="date" aria-label="From date" style="${look}">
      <input data-key="to" type="date" aria-label="To date" style="${look}">
      <small style="flex-basis:100%;opacity:.7">Tap a month in the chart to see its details.</small></div>`;
    if (name === "reports") {
      $('section[aria-label="Income versus expense"]').insertAdjacentHTML("beforebegin", html);
      $("#tab-monthly").parentElement.style.display = "none";
    } else $("main > header").insertAdjacentHTML("afterend", html);
    $("#sdx-period").addEventListener("change", ev => showPeriod({ [ev.target.dataset.key]: ev.target.value }));
  }
  const years = [...new Set([month().slice(0, 4), ...entries.map(e => e.date.slice(0, 4))])].sort().reverse();
  $('#sdx-period [data-key="year"]').replaceChildren(...years.map(y => new Option(y, y)));
  for (const field of $$("#sdx-period [data-key]")) {
    const key = field.dataset.key;
    field.value = key === "month" ? rep.month || month() : key === "year" ? rep.year || years[0] : rep[key];
    field.style.display = key === "mode" || (key === "from" || key === "to" ? rep.mode === "custom" : rep.mode === key) ? "" : "none";
  }
}

// Every income and expense in the chosen period. Tap a group to open it, and an entry for full details.
function reportDetails(list, t, title) {
  if (!$("#sdx-detail")) {
    $("main").insertAdjacentHTML("beforeend", '<div id="sdx-detail" style="margin:18px 0 110px"></div>');
    $("#sdx-detail").addEventListener("click", ev => {
      const item = ev.target.closest("li[data-id]");
      if (item) { sessionStorage.setItem("sdxId", item.dataset.id); go("transaction_details"); }
    });
  }
  const newest = [...list].sort((a, b) => b.date.localeCompare(a.date));
  const opened = new Set($$("#sdx-detail details[open]").map(d => d.dataset.group));
  const group = (key, heading, total, items) => `<details data-group="${esc(key)}" ${opened.has(key) ? "open" : ""} style="margin:10px 0;padding:14px;border-radius:18px;border:1px solid rgba(96,130,255,.35);background:rgba(80,110,220,.1)"><summary style="cursor:pointer;font-weight:700">${heading} <span style="float:right">${taka(total)}</span></summary><ul>${items.map(row).join("")}</ul></details>`;
  const spending = Object.entries(t.cats).sort((a, b) => b[1] - a[1]).map(([c, v]) => {
    const items = newest.filter(e => (c === "Fees" ? e.fee > 0 : e.type === "expense" && e.category === c));
    return group(c, `<span style="color:${colorOf(c)}">●</span> ${esc(c)} <small style="opacity:.7">(${items.length})</small>`, v, items);
  }).join("");
  const income = newest.filter(e => e.type === "income");
  $("#sdx-detail").innerHTML = `<h2 style="font-size:20px;font-weight:700">Details: ${title}</h2>`
    + `<h3 style="margin-top:14px;color:#10b981;font-weight:700">Income ${taka(t.inc)}</h3>${income.length ? group("income", `${income.length} income entries`, t.inc, income) : "<p>No income in this period</p>"}`
    + `<h3 style="margin-top:14px;color:#f43f5e;font-weight:700">Expense ${taka(t.exp)}</h3>${spending || "<p>No expense in this period</p>"}`;
}

function totals(prefix, list = entries.filter(e => e.date.startsWith(prefix))) {
  const t = { inc: 0, exp: 0, incCount: 0, expCount: 0, cats: {}, byWallet: {} };
  for (const e of list) {
    if (e.type === "income") { t.inc += e.amount; t.incCount++; }
    for (const [cat, v] of [[e.type === "expense" ? e.category : null, e.amount], ["Fees", e.fee]]) {
      if (!cat || !v) continue;
      t.exp += v; t.expCount++;
      t.cats[cat] = (t.cats[cat] || 0) + v;
      t.byWallet[e.wallet] = (t.byWallet[e.wallet] || 0) + v;
    }
  }
  return t;
}

function renderReports() {
  reportControls();
  const now = new Date();
  const [from, to] = reportDates();
  const title = reportTitle(from, to);
  const list = entries.filter(e => e.date.slice(0, 10) >= from && e.date.slice(0, 10) <= to);
  const t = totals("", list), net = t.inc - t.exp;
  reportDetails(list, t, title);
  const rate = t.inc ? `${(net / t.inc * 100).toFixed(1)}% saved` : "No income yet";
  const share = (v, all) => all ? Math.round(v / all * 100) : 0;
  const color = colorOf;
  const catRows = Object.entries(t.cats).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div style="margin:12px 0"><div style="display:flex;justify-content:space-between"><span style="color:${color(c)}">● ${c}</span><span>${taka(v)} · ${share(v, t.exp)}%</span></div><div style="height:7px;border-radius:9px;background:rgba(127,127,127,.2)"><div style="height:100%;border-radius:9px;width:${share(v, t.exp)}%;background:${color(c)}"></div></div></div>`).join("") || "<p>No spending yet</p>";
  // The chart ends at this month, or at the chosen period if that is further back.
  let last = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date((to < "9999" ? to.slice(0, 7) : month()) + "-01T00:00");
  if (end < new Date(now.getFullYear(), now.getMonth() - 5, 1)) last = end;
  const months = [5, 4, 3, 2, 1, 0].map(back => {
    const d = new Date(last.getFullYear(), last.getMonth() - back, 1);
    return { key: d.toLocaleDateString("en-CA").slice(0, 7), name: d.toLocaleDateString("en-US", { month: "short" }), ...totals(d.toLocaleDateString("en-CA").slice(0, 7)) };
  });
  const peak = Math.max(1, ...months.flatMap(m => [m.inc, m.exp]));
  chartMonths = months.map(m => m.key);

  if (name === "reports") {
    $("#report-period-label").textContent = title;
    $("#savings-rate-pill").textContent = rate;
    [["#rep-income", t.inc], ["#rep-expense", t.exp], ["#rep-net", net]].forEach(([id, v]) => { $(id).textContent = taka(v); });
    const svg = $('section[aria-label="Income versus expense"] svg');
    $$("rect", svg).forEach((bar, i) => {
      const m = months[Math.floor(i / 2)], h = (i % 2 ? m.exp : m.inc) / peak * 80;
      bar.setAttribute("height", h); bar.setAttribute("y", 100 - h);
    });
    $$("span", svg.nextElementSibling).forEach((el, i) => { el.textContent = months[i].name; });
    const cats = $('section[aria-label="Category breakdown"] article');
    cats.firstElementChild.lastElementChild.textContent = `${Object.keys(t.cats).length} categories`;
    cats.lastElementChild.innerHTML = catRows;
    const box = $('section[aria-label="Spending by wallet"]');
    box.sample ??= box.firstElementChild.cloneNode(true);
    box.replaceChildren(...wallets().map(w => {
      const card = box.sample.cloneNode(true), spans = $$("span", card), spent = t.byWallet[w] || 0;
      spans[0].textContent = `${w} Spent`;
      spans[2].textContent = taka(spent);
      spans[3].textContent = `${share(spent, t.exp)}% of outflow`;
      return card;
    }));
    return;
  }
  $("main > header span").textContent = `${title} · Income, Expenses & Category Breakdown`;
  const cards = $$("main > section > div");
  [[`+${taka(t.inc)}`, `${t.incCount} entries`], [`-${taka(t.exp)}`, `${t.expCount} entries`], [taka(net), rate]].forEach((values, i) => {
    const spans = $$("span", cards[i].firstElementChild);
    spans[1].textContent = values[0]; spans[2].textContent = values[1];
  });
  const [byCat, trend] = $$("main > div > section");
  const svg = $("svg", byCat);
  let at = 0;
  svg.innerHTML = '<circle cx="60" cy="60" r="48" fill="none" stroke="rgba(127,127,127,.2)" stroke-width="14"/>' + Object.entries(t.cats).map(([c, v]) => {
    const len = v / t.exp * 301.6, arc = `<circle cx="60" cy="60" r="48" fill="none" stroke="${color(c)}" stroke-width="14" stroke-dasharray="${len} 301.6" stroke-dashoffset="${-at}"/>`;
    at += len; return arc;
  }).join("");
  svg.nextElementSibling.lastElementChild.textContent = taka(t.exp);
  svg.parentElement.nextElementSibling.innerHTML = catRows;
  byCat.firstElementChild.lastElementChild.textContent = title;
  [...trend.children[1].children].forEach((column, i) => {
    const [a, b] = column.firstElementChild.children;
    a.style.height = `${months[i].inc / peak * 120}px`;
    b.style.height = `${months[i].exp / peak * 120}px`;
    column.lastElementChild.textContent = months[i].name;
  });
  const bal = balances(), all = Object.values(bal).reduce((x, y) => x + y, 0);
  trend.lastElementChild.lastElementChild.innerHTML = wallets().map(w => `<span>${esc(w)} ${taka(bal[w])} (${share(bal[w], all)}%)</span>`).join(" ");
}

const onReports = ["reports", "desktop_reports"].includes(name);
let chartMonths = [];
function openMonth(i) {
  if (!chartMonths[i]) return;
  showPeriod({ mode: "month", month: chartMonths[i] });
  $("#sdx-detail").scrollIntoView({ behavior: "smooth" });
}
// Tapping a bar, or the month name under it, opens that month.
window.addEventListener("click", ev => {
  if (!onReports) return;
  if (name === "reports") {
    const svg = $('section[aria-label="Income versus expense"] svg'), labels = svg.nextElementSibling;
    if (svg.contains(ev.target) || labels.contains(ev.target)) {
      const box = svg.getBoundingClientRect();
      openMonth(Math.floor((ev.clientX - box.left) / box.width * 6));
    }
  } else {
    const columns = [...$$("main > div > section")[1].children[1].children];
    openMonth(columns.findIndex(c => c.contains(ev.target)));
  }
});


const putCategories = list => save(F.setDoc(ref("meta", "categories"), { list }));

function renderCategories() {
  if (name === "categories") {
    $("header h1").nextElementSibling.textContent = `${categories.length} categories`;
    const list = $('section[aria-label="Category list"]');
    list.sample ??= $("article", list).cloneNode(true);
    list.replaceChildren(...categories.map((c, i) => {
      const card = list.sample.cloneNode(true), info = card.firstElementChild;
      card.dataset.index = i;
      const icon = $(".material-symbols-outlined", info);
      icon.textContent = c.icon;
      icon.style.color = c.color;
      icon.parentElement.style.background = c.color + "26";
      icon.parentElement.style.borderColor = c.color + "66";
      info.lastElementChild.children[0].textContent = c.name;
      info.lastElementChild.children[1].textContent = c.subs.split(",").map(x => x.trim()).filter(Boolean).join(" · ");
      return card;
    }));
  }
  if (name !== "add_transaction") return;
  if (!categories.some(c => c.name === pick.category)) pick.category = categories[0].name;
  const grid = catClasses.grid;
  grid.replaceChildren(...categories.map(c => {
    const btn = catClasses.sample.cloneNode(true);
    btn.className = c.name === pick.category ? catClasses.on : catClasses.off;
    btn.children[0].textContent = c.icon;
    btn.lastElementChild.textContent = c.name;
    btn.children[0].style.color = c.color;
    const chosen = c.name === pick.category;
    btn.style.borderColor = chosen ? c.color : "";
    btn.style.background = chosen ? c.color + "33" : "";
    return btn;
  }));
  const select = $("#sdx-sub"), chosen = select.value;
  const subs = categories.find(c => c.name === pick.category).subs.split(",").map(x => x.trim()).filter(Boolean);
  select.replaceChildren(new Option("No subcategory", ""), ...subs.map(x => new Option(x, x)));
  if (subs.includes(chosen)) select.value = chosen;
}

function editCategory(index) {
  const old = categories[index] || { name: "", icon: "category", subs: "", color: PALETTE[categories.length % PALETTE.length] };
  const box = document.createElement("dialog");
  box.style.cssText = "margin:auto;width:min(340px,92vw);padding:20px;border-radius:24px;border:1px solid #2b4bb8;background:#0d1430;color:#fff";
  const field = "width:100%;margin:6px 0 12px;background:#111a33;color:#fff;border-radius:12px;border:1px solid #2b4bb8;padding:10px";
  box.innerHTML = `<form method="dialog">Name<input name="n" maxlength="20" required style="${field}">Subcategories, separated by commas<input name="s" style="${field}">Icon<select name="i" style="${field}">${["category", "restaurant", "directions_bus", "school", "smartphone", "wifi", "shopping_bag", "medical_services", "movie", "handshake", "home", "pets", "flight", "fitness_center", "card_giftcard"].map(x => `<option value="${x}">${x.replaceAll("_", " ")}</option>`).join("")}</select><div style="display:flex;gap:16px;justify-content:flex-end"><button value="delete" formnovalidate>Delete</button><button value="cancel" formnovalidate>Cancel</button><button value="save">Save</button></div></form>`;
  document.body.append(box);
  const form = $("form", box), { n, s: subs, i } = form.elements;
  n.value = old.name; subs.value = old.subs; i.value = old.icon;
  box.addEventListener("close", async () => {
    const action = box.returnValue, newName = n.value.trim();
    box.remove();
    if (action === "delete" && index !== null && categories.length > 1 && confirm(`Delete ${old.name}? Old entries keep the name.`)) return putCategories(categories.filter((_, k) => k !== index));
    if (action !== "save" || !newName) return;
    if (categories.some((c, k) => k !== index && c.name.toLowerCase() === newName.toLowerCase())) return alert("That category already exists");
    const list = [...categories];
    list[index ?? list.length] = { ...old, name: newName, subs: subs.value.trim(), icon: i.value };
    await putCategories(list);
    if (old.name && old.name !== newName) for (const e of entries.filter(e => e.category === old.name)) save(F.setDoc(ref("tx", e.id), { ...e, category: newName }));
  });
  box.showModal();
}

const splitRow = () => {
  const row = document.createElement("div");
  row.className = "sdx-split";
  row.style.cssText = "display:flex;gap:8px;margin:8px 0";
  row.innerHTML = '<select style="flex:1;background:#111a33;color:#fff;border-radius:12px"></select><input type="number" min="0" step="0.01" placeholder="৳" style="width:40%;background:#111a33;color:#fff;border-radius:12px">';
  row.firstChild.append(...categories.map(c => new Option(c.name, c.name)));
  $("#sdx-rows").append(row);
};

function renderTags() {
  const box = $("#sdx-tags");
  box.replaceChildren(...tags.map(t => {
    const chip = document.createElement("button");
    chip.type = "button"; chip.dataset.tag = t; chip.textContent = `${t} ✕`;
    chip.style.cssText = "margin-right:8px;padding:4px 10px;border:1px solid #2b4bb8;border-radius:99px";
    return chip;
  }));
}

function render() {
  renderCategories();
  renderPlanning();
  if (onReports) renderReports();
  if (["transaction_details", "delete_confirmation"].includes(name)) renderDetails();
  if (name === "desktop_home") renderDesktop();
  const b = balances(), total = Object.values(b).reduce((x, y) => x + y, 0);
  renderWallets(b, total);
  const head = $('[aria-hidden="true"] [data-design-text-token="title-md"]');
  if (head?.textContent.includes("৳")) head.textContent = "SD-Xpences · " + taka(total);
  if (name === "history") { renderHistory(); renderCalendar(); }
  const leaves = () => $$("body *").filter(n => !n.children.length && !["SCRIPT", "STYLE"].includes(n.tagName));
  const relabel = (test, text) => leaves().forEach(n => { if (n.dataset.sdx === String(test) || test.test(n.textContent.trim())) { n.dataset.sdx = String(test); n.textContent = text; } });
  if (name === "more") {
    relabel(/^৳–$/, taka(total));
    relabel(/Wallets Active$/, `${wallets().length} Wallets Active`);
    relabel(/^Monthly & category limits/, `Monthly & category limits${budgets.monthly ? ` · ${Math.round(totals(month()).exp / budgets.monthly * 100)}% used` : ""}`);
    relabel(/^Targets & progress/, `Targets & progress · ${taka(goals.reduce((x, g) => x + g.saved, 0))} saved`);
    relabel(/categories, subcategories/, `${categories.length} categories, subcategories & icons`);
  }
  if (name === "data_backup") {
    relabel(/^\d+ tx$/, `${entries.length} tx`);
    relabel(/^Last synced/, "Signed in and syncing");
    showSync();
  }
  if (name === "savings_goals") $("header h1").nextElementSibling.textContent = `${goals.length} goals`;
  if (name === "lent_borrowed") $("header h1").nextElementSibling.textContent = `${loans.length} records`;
  if (name === "more") $$("button, a").forEach(el => {
    if (/Cash ৳/.test(el.textContent)) $$("*", el).filter(n => !n.children.length && n.textContent.includes("Cash ৳")).forEach(n => { n.textContent = `Cash ${taka(b.Cash)} · bKash ${taka(b.bKash)}`; });
  });
  if (name === "add_transaction") {
    $$(".wallet-btn").forEach(el => { token("mono-sm", el).textContent = taka(b[el.dataset.wallet]); });
  }
  if (name !== "home") return;
  const top = $('section[aria-label="Total balance and wallets"]');
  $("h1", top).textContent = taka(total);
  token("title-md", $('a[href="#wallet-cash"]')).textContent = taka(b.Cash);
  token("title-md", $('a[href="#wallet-bkash"]')).textContent = taka(b.bKash);
  let inc = 0, exp = 0;
  for (const e of entries.filter(e => e.date.startsWith(month()))) {
    if (e.type === "income") inc += e.amount;
    exp += e.fee + (e.type === "expense" ? e.amount : 0);
  }
  $$('section[aria-label="Monthly summary"] [data-design-text-token="mono-md"]').forEach((el, i) => { el.textContent = taka([inc, exp, inc - exp][i]); });
  renderChart();

  const list = $('section[aria-label="Recent transactions"] ul');
  list.sample ??= list.firstElementChild.cloneNode(true);
  list.replaceChildren(...[...entries].sort((x, y) => y.date.localeCompare(x.date)).slice(0, 5).map(e => {
    const li = list.sample.cloneNode(true);
    const label = e.type === "transfer" ? `${e.wallet} → ${e.to}` : e.category || "Income";
    token("label-lg", li).textContent = e.note || label;
    token("label-sm", li).textContent = `${label} · ${e.wallet} · ${dmy(e.date)}`;
    token("mono-md", li).textContent = (e.type === "income" ? "+" : e.type === "expense" ? "-" : "") + taka(e.amount);
    token("mono-md", li).style.color = TONE[e.type];
    const icon = $('[aria-hidden="true"] span', li);
    icon.textContent = iconOf(e);
    icon.style.color = toneOf(e);
    icon.closest('[aria-hidden="true"]').style.background = toneOf(e) + "26";
    return li;
  }));
}

// Expense, Income and Transfer each keep their own typed values until Save.
const TYPES = ["expense", "income", "transfer"];
const drafts = {};
let tab = "expense", saving = false;
const noteBox = () => $('input[placeholder*="ote"], textarea');
const readDraft = () => ({ amount: $("#tx-amount").value, fee: feeInput.value, note: noteBox().value, date: $("#sdx-date").value, tags: [...tags], wallet: pick.wallet, feeType: $("#sdx-fee-type").value });
function writeDraft(d = { amount: "", fee: "", note: "", date: "", tags: [], wallet: "Cash", feeType: "custom" }) {
  $("#sdx-fee-type").value = d.feeType;
  $("#tx-amount").value = d.amount;
  feeInput.value = d.fee;
  noteBox().value = d.note;
  $("#sdx-date").value = d.date;
  tags = [...d.tags];
  pick.wallet = d.wallet;
  renderTags();
  markWallet();
}
function showSaveLabel() {
  const filled = TYPES.filter(t => Number(t === tab ? $("#tx-amount").value : drafts[t]?.amount) > 0);
  const list = editId || !filled.length ? [tab] : filled;
  $("#save-label").textContent = list.length === 1 && list[0] === "transfer" ? "Transfer Funds" : "Save " + list.map(t => t[0].toUpperCase() + t.slice(1)).join(" + ");
}

// Turns one tab's values into entries, or returns a message saying what is wrong.
function build(type, d) {
  const amount = Number(d.amount), fee = Number(d.fee) || 0;
  if (!(amount > 0) || fee < 0) return "Enter a valid amount for " + type;
  const now = new Date();
  const e = {
    id: editId || crypto.randomUUID(), type, amount, fee, wallet: d.wallet, note: d.note.trim(), tags: d.tags,
    feeType: d.feeType,
    date: d.date || `${now.toLocaleDateString("en-CA")}T${now.toTimeString().slice(0, 5)}`
  };
  if (type === "transfer") {
    Object.assign(e, { wallet: $("#sdx-from").value, to: $("#sdx-to").value });
    if (e.wallet === e.to) return "Choose two different wallets";
  }
  if (type !== "expense") return [e];
  Object.assign(e, { category: pick.category, sub: $("#sdx-sub").value });
  if (!splitting) return [e];
  const parts = $$(".sdx-split").map(r => ({ category: r.children[0].value, amount: Number(r.children[1].value) })).filter(p => p.amount > 0);
  if (Math.abs(parts.reduce((x, p) => x + p.amount, 0) - amount) > 0.001) return "The split amounts must add up to " + taka(amount);
  return parts.map((p, i) => ({ ...e, ...p, sub: "", fee: i ? 0 : fee, id: i ? crypto.randomUUID() : e.id }));
}

async function addEntry() {
  if (saving) return;
  drafts[tab] = readDraft();
  const filled = editId ? [tab] : TYPES.filter(t => drafts[t] && drafts[t].amount !== "" && Number(drafts[t].amount) !== 0);
  if (!filled.length) return alert("Enter a valid amount");
  const list = [];
  for (const type of filled) {
    const made = build(type, drafts[type]);
    // Nothing is saved unless every tab is correct.
    if (typeof made === "string") { $(`[data-tab="${type}"]`).click(); return alert(made); }
    list.push(...made);
  }
  saving = true;
  await save(Promise.all(list.map(x => F.setDoc(ref("tx", x.id), x))));
  notify(!navigator.onLine ? "Saved offline. It will sync later." : list.length > 1 ? `${list.length} transactions saved` : "Transaction saved");
  go("home");
}

// Runs before nav.js so that data is saved before the page changes.
window.addEventListener("click", ev => {
  const el = ev.target.closest("button, .wallet-btn, article[data-index]");
  if (!el) return;
  const text = el.innerText.replace(/\s+/g, " ").trim();
  if (el.matches(".wallet-btn")) { pick.wallet = el.dataset.wallet; ev.stopImmediatePropagation(); markWallet(); updateFee(); return; }
  if (el.matches(".cat-btn")) { pick.category = el.lastElementChild.textContent.trim(); ev.stopImmediatePropagation(); renderCategories(); return; }
  let action;
  const card = name === "categories" && ev.target.closest("article[data-index]");
  if (card) return editCategory(Number(card.dataset.index));
  if (el.id === "btn-edit-tx") action = () => { sessionStorage.setItem("sdxEdit", sessionStorage.getItem("sdxId")); go("add_transaction"); };
  else if (el.id === "btn-duplicate-tx") action = async () => {
    const e = entries.find(x => x.id === sessionStorage.getItem("sdxId")), id = crypto.randomUUID();
    if (!e) return;
    await save(F.setDoc(ref("tx", id), { ...e, id }));
    go("history");
  };
  else if (el.id === "btn-delete-tx" && name === "transaction_details") action = () => go("delete_confirmation");
  else if (el.id === "btn-cancel-delete" && name === "delete_confirmation") action = () => history.back();
  else if (el.id === "btn-confirm-delete") action = async () => {
    const gone = entries.find(x => x.id === sessionStorage.getItem("sdxId"));
    if (!gone) return;
    await save(F.deleteDoc(ref("tx", gone.id)));
    notify("Transaction deleted", gone);
    go("history");
  };
  else if (el.id === "btn-transfer-wallets") action = () => { sessionStorage.setItem("sdxTab", "transfer"); go("add_transaction"); };
  else if (name === "wallets" && (el.id === "btn-add-wallet" || el.dataset.wallet)) action = () => {
    if (!loaded) return;
    const w = el.dataset.wallet;
    if (w) {
      const current = balances()[w], v = prompt(`Current balance of ${w} (৳)`, current);
      if (v !== null && v.trim() && Number.isFinite(+v)) save(F.setDoc(ref("meta", "opening"), { ...opening, [w]: opening[w] + (+v - current) }));
    } else {
      const n = prompt("New wallet name")?.trim().slice(0, 20);
      if (!n) return;
      if (wallets().some(x => x.toLowerCase() === n.toLowerCase())) return alert("That wallet already exists");
      save(F.setDoc(ref("meta", "opening"), { ...opening, [n]: 0 }));
    }
  };
  else if (el.id === "btn-toggle-split") action = () => {
    if (editId) return alert("Split is only for new entries.");
    splitting = !splitting;
    $("#split-panel").hidden = !splitting;
    $("#split-panel").classList.toggle("hidden", !splitting);
    if (splitting && !$(".sdx-split")) { splitRow(); splitRow(); }
  };
  else if (el.id === "sdx-split-add") action = splitRow;
  else if (el.id === "sdx-add-tag") action = () => {
    const t = prompt("Tag name")?.trim().replace(/^#+/, "").replace(/\s+/g, "-").slice(0, 20);
    if (t && !tags.includes("#" + t)) { tags.push("#" + t); renderTags(); }
  };
  else if (el.dataset.tag) action = () => { tags = tags.filter(t => t !== el.dataset.tag); renderTags(); };
  else if (name === "categories" && el.id === "btn-new-cat") action = () => loaded && editCategory(null);
  else if (el.id === "btn-save-pdf") action = () => print();
  else if (/sign in with google/i.test(text)) action = () => A.signInWithPopup(auth, new A.GoogleAuthProvider().setCustomParameters({ prompt: "select_account" })).catch(e => alert(e.message));
  else if (name === "settings" && /sign out/i.test(text)) action = () => confirm("Sign out?") && A.signOut(auth);
  else if (el.id === "btn-save-tx") action = addEntry;
  else if (el.id === "save-setup-btn") action = async () => {
    await save(F.setDoc(ref("meta", "opening"), { Cash: Number($("#cash-input").value) || 0, bKash: Number($("#bkash-input").value) || 0 }));
    go("home");
  };
  if (action) { ev.preventDefault(); ev.stopImmediatePropagation(); action(); }
}, true);

window.sdxReady = true;
let pending = false, fromServer = false;
function showSync() {
  const at = Number(localStorage.sdxSynced), when = at ? `${clock(at)}, ${dmy(at)}` : "";
  const state = !navigator.onLine ? "Offline" : pending ? "Syncing…" : fromServer ? "Synced" : "Checking…";
  const text = state === "Synced" ? `Synced · ${when}` : when ? `${state} · last synced ${when}` : state;
  for (const n of syncLines) n.textContent = text;
  if (name === "transaction_details") $$('section[aria-label="Transaction metadata"] *').filter(n => !n.children.length && /^(Synced|Offline|Syncing|Checking)/.test(n.textContent.trim())).forEach(n => { n.textContent = text; });
  if (name === "data_backup") $$("body *").filter(n => !n.children.length && /^(Signed in and syncing|Synced|Offline|Syncing|Checking)/.test(n.textContent.trim())).forEach(n => { n.textContent = text; });
}
addEventListener("online", showSync);
addEventListener("offline", showSync);
if (name === "add_transaction") {
  const sheet = $("main");
  sheet.style.flexGrow = "1";
  sheet.parentElement.style.minHeight = "100dvh";
}
const reveal = () => document.documentElement.classList.add("sdx-ready");
// Replace the month typed into the design. The sync line is filled in by showSync().
const syncLines = [];
// The header line sits next to a status dot, so look for the text itself.
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
for (let node; (node = walker.nextNode());) if (/Synced ·/.test(node.textContent)) syncLines.push(node);
for (const n of $$("body *").filter(n => !n.children.length && !["SCRIPT", "STYLE"].includes(n.tagName))) {
  const text = n.textContent.trim();
  if (/Dec(ember)? 2026/.test(text)) {
    n.textContent = n.closest("[data-filter]") ? "This month" : name === "add_transaction" ? dmy(new Date()) : text.replace(/Dec(ember)? 2026/, monthSoFar());
  }
}
if (name === "add_transaction") {
  const buttons = $$(".cat-btn");
  catClasses = { grid: buttons[0].parentElement, sample: buttons[0].cloneNode(true), on: buttons[0].className, off: buttons[1].className };
  const panel = $("#split-panel");
  panel.innerHTML = '<div id="sdx-rows"></div><button type="button" id="sdx-split-add">+ Add part</button>';
  const sample = panel.nextElementSibling.querySelector("label");
  sample.outerHTML = '<select id="sdx-sub" aria-label="Subcategory" style="background:#111a33;color:#fff;border-radius:12px"></select>';
  const tagRow = $('section[aria-label="Note and tags"]').lastElementChild;
  tagRow.innerHTML = '<span id="sdx-tags"></span><button type="button" id="sdx-add-tag">+ Add tag</button>';
}
if (name === "add_transaction") {
  const chip = $$("button").find(x => /calendar_(today|month)/.test(x.textContent));
  chip.outerHTML = '<input id="sdx-date" type="datetime-local" aria-label="Date and time" style="background:#111a33;color:#fff;border-radius:12px">';
}
const feeInput = $('input[placeholder="0"]'); // looked up before placeholders are added below
// Remove the design's sample values before real data arrives.
if (["add_transaction", "first_time_setup"].includes(name)) $$("input:not([type=checkbox]):not([type=radio])").forEach(i => { i.value = ""; i.placeholder ||= "0"; });
if (name === "first_time_setup") $("#total-balance").textContent = "৳0";
if (name === "add_transaction") $$("span").filter(n => !n.children.length && /^Dec 24, /.test(n.textContent.trim())).forEach(n => { n.textContent = "Now"; });
const live = ["splash", "sign_in", "first_time_setup", "home", "add_transaction", "history", "more", "transaction_details", "wallets", "reports", "desktop_reports", "categories", "budgets", "savings_goals", "lent_borrowed", "data_backup", "settings", "history_search_filter", "calculator_keypad", "delete_confirmation", "desktop_home", "edge_states", "toast_notifications"];
if (!live.includes(name) || name === "more") {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) n.textContent = n.textContent.replace(/৳\s?[\d,]+(\.\d+)?/g, "৳–");
  if (name !== "more") document.body.insertAdjacentHTML("afterbegin", '<div style="position:relative;z-index:60;padding:10px;background:#b45309;color:#fff;text-align:center;font:600 14px system-ui">Not connected yet: this page is a design preview.</div>');
}
if (name === "history") {
  $("#history-search").addEventListener("input", e => { view.query = e.target.value; renderHistory(); });
  $("#list-view-panel").innerHTML = "<p>Loading…</p>";
}
window.addEventListener("click", ev => {
  if (name !== "history") return;
  const filter = ev.target.closest("[data-filter]"), item = ev.target.closest("li[data-id]");
  if (filter) view.filter = filter.dataset.filter;
  if (ev.target.closest("#btn-sort")) view.newest = !view.newest;
  if (item) { sessionStorage.setItem("sdxId", item.dataset.id); go("transaction_details"); }
  if (filter || ev.target.closest("#btn-sort")) setTimeout(renderHistory);
});

if (name === "add_transaction") {
  let feeRow = feeInput;
  while (!feeRow.textContent.includes("bKash Fee")) feeRow = feeRow.parentElement;
  feeRow.insertAdjacentHTML("beforebegin", '<select id="sdx-fee-type" aria-label="bKash charge type" style="width:100%;background:#111a33;color:#fff;border-radius:14px;border:1px solid #2b4bb8;padding:12px"></select>');
  $("#sdx-fee-type").append(...Object.entries(FEE_TYPES).map(([value, text]) => new Option(text, value)));
  $("#sdx-fee-type").addEventListener("change", chooseFee);
  feeInput.addEventListener("input", () => { $("#sdx-fee-type").value = "custom"; });
  $("#tx-amount").addEventListener("input", updateFee);
  document.addEventListener("change", ev => { if (ev.target.id === "sdx-from") updateFee(); });
  for (const button of $$(".tx-tab")) button.addEventListener("click", () => {
    const next = button.dataset.tab;
    // When editing one entry, its values move with the chosen type.
    if (!editId && next !== tab) { drafts[tab] = readDraft(); writeDraft(drafts[next]); }
    tab = next;
    showSaveLabel();
    updateFee();
  });
  $("#tx-amount").addEventListener("input", showSaveLabel);
  window.addEventListener("click", ev => { if (ev.target.closest(".quick-amt-btn, #btn-clear-amount")) setTimeout(() => { showSaveLabel(); updateFee(); }); });
}
if (startTab) $(`[data-tab="${startTab}"]`).click();

if (onReports) renderReports();
if (name === "add_transaction") renderCategories();

A.onAuthStateChanged(auth, async user => {
  if (user && name === "settings") {
    const mail = $$("main *").find(n => !n.children.length && n.textContent.includes("@"));
    if (mail) {
      mail.textContent = user.email || "";
      mail.previousElementSibling.textContent = user.displayName || "Signed in";
    }
  }
  if (!user) { if (!["splash", "sign_in"].includes(name)) go("sign_in"); else reveal(); return; }
  const fail = e => alert(e.message);
  if (["sign_in", "first_time_setup"].includes(name)) {
    const s = await F.getDoc(ref("meta", "opening")).catch(fail);
    if (s?.exists()) go("home");
    else if (s && name === "sign_in") go("first_time_setup");
    else reveal();
    return;
  }
  F.onSnapshot(ref("meta", "budgets"), s => { if (s.exists()) budgets = s.data(); render(); }, fail);
  F.onSnapshot(ref("meta", "goals"), s => { if (s.exists()) goals = s.data().list; render(); }, fail);
  F.onSnapshot(ref("meta", "loans"), s => { if (s.exists()) loans = s.data().list; render(); }, fail);
  // A snapshot that came from the server, with nothing waiting to upload, means we are in sync.
  F.onSnapshot(F.collection(db, "users", user.uid, "tx"), { includeMetadataChanges: true }, s => {
    pending = !!s.metadata?.hasPendingWrites;
    fromServer = !s.metadata?.fromCache;
    if (fromServer && !pending) localStorage.sdxSynced = Date.now();
    showSync();
  }, fail);
  F.onSnapshot(ref("meta", "categories"), s => { if (s.exists()) categories = s.data().list; render(); window.sdxRedraw?.(); }, fail);
  F.onSnapshot(ref("meta", "opening"), s => { if (s.exists()) { opening = s.data(); loaded = true; render(); window.sdxRedraw?.(); if (name === "add_transaction" && entries.length) fillForm(); } }, fail);
  const first = r => new Promise(done => F.onSnapshot(r, () => done(), () => done()));
  setTimeout(() => Promise.all([F.collection(db, "users", user.uid, "tx"), ...["opening", "categories", "budgets", "goals", "loans"].map(d => ref("meta", d))].map(first)).then(reveal));
  F.onSnapshot(F.collection(db, "users", user.uid, "tx"), s => { entries = s.docs.map(d => d.data()).map(e => (e.category ? { ...e, category: NAMES[e.category] || e.category } : e)); render(); if (loaded && name === "add_transaction") fillForm(); }, fail);
});

// ---- Budgets, savings goals, lent and borrowed, and the remaining Home cards ----
const sum = list => list.reduce((a, b) => a + b, 0);
const bar = (part, all) => {
  const pct = all ? part / all * 100 : 0, color = pct >= 100 ? "#ef4444" : pct >= 80 ? "#f59e0b" : "#3b82f6";
  return `<div style="height:8px;border-radius:9px;background:rgba(127,127,127,.25);margin:8px 0"><div style="height:100%;border-radius:9px;width:${Math.min(pct, 100)}%;background:${color}"></div></div>`;
};
const card = (body, attrs = "") => `<div ${attrs} style="padding:16px;margin:12px 0;border-radius:22px;border:1px solid rgba(96,130,255,.35);background:rgba(80,110,220,.1);cursor:pointer">${body}</div>`;
const between = (a, b) => `<div style="display:flex;justify-content:space-between;gap:12px"><span>${a}</span><b>${b}</b></div>`;

function renderPlanning() {
  const spent = totals(month());
  const host = () => {
    let el = $("#sdx-main");
    if (!el) {
      const main = $("main");
      [...main.children].forEach(c => { c.style.display = "none"; });
      main.insertAdjacentHTML("beforeend", '<div id="sdx-main"></div>');
      el = $("#sdx-main");
    }
    return el;
  };
  if (name === "budgets") {
    const warn = (part, all) => !all ? "" : part >= all ? "Over budget" : part >= all * 0.8 ? "80% used" : "";
    host().innerHTML = card(between("Monthly budget", budgets.monthly ? `${taka(spent.exp)} / ${taka(budgets.monthly)}` : "Tap to set") + bar(spent.exp, budgets.monthly) + warn(spent.exp, budgets.monthly), 'data-budget=""')
      + Object.entries(budgets.cats).map(([c, limit]) => card(between(esc(c), `${taka(spent.cats[c] || 0)} / ${taka(limit)}`) + bar(spent.cats[c] || 0, limit) + warn(spent.cats[c] || 0, limit), `data-budget="${esc(c)}"`)).join("")
      + '<p style="opacity:.7">Use the add button above for a category budget.</p>';
  }
  if (name === "savings_goals") {
    host().innerHTML = card(between("Total saved", taka(sum(goals.map(g => g.saved))))) + (goals.map((g, i) => card(between(esc(g.name), `${taka(g.saved)} / ${taka(g.target)}`) + bar(g.saved, g.target).replace(/#ef4444|#f59e0b/, "#22c55e"), `data-goal-index="${i}"`)).join("") || "<p>No goals yet</p>");
  }
  if (name === "lent_borrowed") {
    const paid = l => sum(entries.filter(e => e.loanId === l.id && e.id !== l.id).map(e => e.amount));
    const left = type => sum(loans.filter(l => l.type === type).map(l => l.amount - paid(l)));
    host().innerHTML = card(between("Others owe you", taka(left("lent"))) + between("You owe", taka(left("borrowed"))))
      + (loans.map(l => card(between(`${esc(l.person)} · ${l.type}`, taka(l.amount)) + bar(paid(l), l.amount).replace(/#ef4444|#f59e0b/, "#22c55e") + between(`Paid ${taka(paid(l))}`, `Left ${taka(l.amount - paid(l))}`), `data-loan="${l.id}"`)).join("") || "<p>No records yet</p>");
  }
  if (name !== "home") return;
  const now = new Date(), daysLeft = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;
  const left = budgets.monthly - spent.exp;
  $('section[aria-label="Budget and safe to spend"]').style.display = "";
  $('section[aria-label="Budget and safe to spend"] article').innerHTML = budgets.monthly
    ? between("Safe to spend per day", taka(Math.max(0, Math.floor(left / daysLeft)))) + bar(spent.exp, budgets.monthly) + between(`Spent ${taka(spent.exp)} / ${taka(budgets.monthly)}`, `${taka(left)} left`)
    : "<span>Set a monthly budget in More → Budgets to see your safe daily spending.</span>";
  renderDaily();
  const last = new Date(now.getFullYear(), now.getMonth() - 1, 1), before = totals(last.toLocaleDateString("en-CA").slice(0, 7)).exp;
  const top = Object.entries(spent.cats).sort((a, b) => b[1] - a[1])[0];
  const insights = $('section[aria-label="Monthly insights"]');
  insights.style.display = "";
  const [versus, biggest] = $$("article", insights);
  const change = before ? Math.round((spent.exp - before) / before * 100) : null;
  versus.innerHTML = `<span>vs last month</span><br><b>${change === null ? "No data" : `${Math.abs(change)}% ${change > 0 ? "more" : "less"}`}</b><br><small>${taka(before)} then</small>`;
  biggest.innerHTML = `<span>Top spending</span><br><b>${top ? esc(top[0]) : "Nothing yet"}</b><br><small>${top ? taka(top[1]) : ""}</small>`;
}

// A small pop-up form. Resolves with the values, "delete", or null.
function ask(title, fields, canDelete) {
  return new Promise(done => {
    const box = document.createElement("dialog"), look = "width:100%;margin:4px 0 12px;background:#111a33;color:#fff;border-radius:12px;border:1px solid #2b4bb8;padding:10px";
    box.style.cssText = "margin:auto;width:min(340px,92vw);padding:20px;border-radius:24px;border:1px solid #2b4bb8;background:#0d1430;color:#fff";
    box.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2>${fields.map(f => `<label>${f.label}${f.options
      ? `<select name="${f.key}" style="${look}">${f.options.map(o => `<option>${esc(o)}</option>`).join("")}</select>`
      : `<input name="${f.key}" type="${f.type || "text"}" ${f.type === "number" ? 'min="0" step="0.01"' : 'maxlength="30"'} required style="${look}">`}</label>`).join("")}
      <div style="display:flex;gap:16px;justify-content:flex-end">${canDelete ? '<button value="delete" formnovalidate>Delete</button>' : ""}<button value="cancel" formnovalidate>Cancel</button><button value="save">Save</button></div></form>`;
    document.body.append(box);
    const form = $("form", box);
    fields.forEach(f => { if (f.value !== undefined) form.elements[f.key].value = f.value; });
    box.addEventListener("close", () => {
      const out = box.returnValue === "save" ? Object.fromEntries(fields.map(f => [f.key, f.type === "number" ? Number(form.elements[f.key].value) : form.elements[f.key].value.trim()])) : box.returnValue === "delete" ? "delete" : null;
      box.remove(); done(out);
    });
    box.showModal();
  });
}

const put = (doc, data) => save(F.setDoc(ref("meta", doc), data));

async function editBudget(cat) {
  const free = categories.map(c => c.name).filter(c => !(c in budgets.cats));
  const out = await ask(cat === "" ? "Monthly budget" : cat || "Category budget", [
    ...(cat === null ? [{ key: "cat", label: "Category", options: free }] : []),
    { key: "limit", label: "Limit (৳)", type: "number", value: cat === "" ? budgets.monthly || "" : budgets.cats[cat] }
  ], cat !== null);
  if (!out) return;
  const next = { monthly: budgets.monthly, cats: { ...budgets.cats } };
  const key = cat ?? out.cat;
  if (key === "") next.monthly = out === "delete" ? 0 : out.limit;
  else if (out === "delete") delete next.cats[key];
  else next.cats[key] = out.limit;
  put("budgets", next);
}

async function editGoal(index) {
  const g = goals[index];
  const out = await ask(g ? g.name : "New goal", [{ key: "name", label: "Name", value: g?.name }, { key: "target", label: "Target (৳)", type: "number", value: g?.target }, { key: "saved", label: "Saved so far (৳)", type: "number", value: g?.saved ?? 0 }], !!g);
  if (!out) return;
  const list = [...goals];
  if (out === "delete") list.splice(index, 1); else list[index ?? list.length] = out;
  put("goals", { list });
}

async function addLoanEntry(loan, type, amount, wallet, id, note) {
  const now = new Date();
  const e = { id, loanId: loan.id, type, amount, fee: 0, wallet, note, tags: [], date: `${now.toLocaleDateString("en-CA")}T${now.toTimeString().slice(0, 5)}` };
  if (type === "expense") Object.assign(e, { category: loan.type === "lent" ? "Lent" : "Others", sub: "" });
  await save(F.setDoc(ref("tx", id), e));
}

async function editLoan(id) {
  const loan = loans.find(l => l.id === id);
  if (!loan) {
    const out = await ask("New record", [{ key: "person", label: "Person" }, { key: "type", label: "Type", options: ["lent", "borrowed"] }, { key: "amount", label: "Amount (৳)", type: "number" }, { key: "wallet", label: "Wallet", options: wallets() }]);
    if (!out || !(out.amount > 0)) return;
    const record = { id: crypto.randomUUID(), person: out.person, type: out.type, amount: out.amount };
    await put("loans", { list: [...loans, record] });
    return addLoanEntry(record, out.type === "lent" ? "expense" : "income", out.amount, out.wallet, record.id, `${out.type === "lent" ? "Lent to" : "Borrowed from"} ${out.person}`);
  }
  const owed = loan.amount - sum(entries.filter(e => e.loanId === id && e.id !== id).map(e => e.amount));
  const out = await ask(`${loan.person}: add payment`, [{ key: "amount", label: "Amount (৳)", type: "number", value: owed }, { key: "wallet", label: "Wallet", options: wallets() }], true);
  if (!out) return;
  if (out === "delete") {
    if (!confirm("Delete this record and its wallet entries?")) return;
    for (const e of entries.filter(e => e.loanId === id)) save(F.deleteDoc(ref("tx", e.id)));
    return put("loans", { list: loans.filter(l => l.id !== id) });
  }
  if (out.amount > 0 && out.amount <= owed) addLoanEntry(loan, loan.type === "lent" ? "income" : "expense", out.amount, out.wallet, crypto.randomUUID(), `Payment: ${loan.person}`);
  else alert("Enter an amount up to " + taka(owed));
}

window.addEventListener("click", ev => {
  if (!loaded || ev.target.closest("dialog")) return;
  const hit = s => ev.target.closest(s);
  let action;
  if (name === "budgets" && hit("#btn-add-budget")) action = () => editBudget(null);
  else if (hit("[data-budget]")) action = () => editBudget(hit("[data-budget]").dataset.budget);
  else if (name === "savings_goals" && hit("#btn-new-goal")) action = () => editGoal(null);
  else if (hit("[data-goal-index]")) action = () => editGoal(Number(hit("[data-goal-index]").dataset.goalIndex));
  else if (name === "lent_borrowed" && hit("#btn-new-record")) action = () => editLoan(null);
  else if (hit("[data-loan]")) action = () => editLoan(hit("[data-loan]").dataset.loan);
  if (action) { ev.preventDefault(); ev.stopImmediatePropagation(); action(); }
}, true);

// ---- Calendar view ----
let calMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1), calDay = null;
function renderCalendar() {
  const panel = $("#calendar-view-panel");
  const key = calMonth.toLocaleDateString("en-CA").slice(0, 7);
  const count = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0).getDate();
  const cells = Array(calMonth.getDay()).fill("<span></span>");
  for (let d = 1; d <= count; d++) {
    const date = `${key}-${String(d).padStart(2, "0")}`, { exp: spent, inc: got } = totals(date);
    const short = n => "৳" + (n >= 10000 ? +(n / 1000).toFixed(1) + "k" : Math.round(n));
    cells.push(`<button type="button" data-day="${date}" style="padding:6px 0;min-height:48px;border-radius:12px;border:1px solid ${date === calDay ? "#00d4ff" : "rgba(127,160,255,.25)"}">${d}<br><small style="display:block;min-height:24px;font-size:9px;line-height:12px;font-weight:700"><span style="color:#f43f5e">${spent ? short(spent) : ""}</span><br><span style="color:#10b981">${got ? "+" + short(got) : ""}</span></small></button>`);
  }
  const list = calDay ? entries.filter(e => e.date.startsWith(calDay)) : [];
  panel.innerHTML = between('<button type="button" data-move="-1">‹ Previous</button>', `${calMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })} <button type="button" data-move="1">Next ›</button>`)
    + `<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:12px 0;text-align:center">${["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => `<small>${d}</small>`).join("")}${cells.join("")}</div>`
    + (calDay ? `<ul>${list.map(row).join("") || "<li>No entries that day</li>"}</ul>` : "<p style=\"opacity:.7\">Tap a day to see its entries.</p>");
}

// ---- Backup, CSV and delete all ----
const DOCS = ["opening", "categories", "budgets", "goals", "loans"];
const COLUMNS = ["id", "date", "type", "amount", "fee", "wallet", "to", "category", "sub", "note", "tags", "loanId"];

function download(filename, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const readAll = () => F.getDocs(F.collection(db, "users", auth.currentUser.uid, "tx")).then(s => s.docs.map(d => d.data()));
async function readMeta() {
  const out = {};
  for (const d of DOCS) { const s = await F.getDoc(ref("meta", d)).catch(() => null); if (s?.exists()) out[d] = s.data(); }
  return out;
}

const goodId = id => /^[\w-]{1,64}$/.test(id);
const goodEntry = e => e && goodId(e.id) && ["income", "expense", "transfer"].includes(e.type) && e.amount > 0 && e.fee >= 0 && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(e.date) && typeof e.wallet === "string" && e.wallet && (e.type !== "transfer" || e.to);

const toCsv = list => [COLUMNS, ...list.map(e => COLUMNS.map(k => k === "tags" ? (e.tags || []).join(" ") : e[k] ?? ""))]
  // A leading apostrophe stops spreadsheets from running text as a formula.
  .map(r => r.map(v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`).join(",")).join("\r\n");

function fromCsv(text) {
  const rows = [[]];
  for (const m of text.replace(/^\uFEFF/, "").trim().matchAll(/("(?:[^"]|"")*"|[^,\r\n]*)(,|\r?\n|$)/g)) {
    rows.at(-1).push(m[1].startsWith('"') ? m[1].slice(1, -1).replace(/""/g, '"') : m[1]);
    if (!m[2]) break;
    if (m[2] !== ",") rows.push([]);
  }
  const head = rows.shift().map(h => h.trim().toLowerCase());
  return rows.map(r => {
    const e = Object.fromEntries(COLUMNS.map(k => [k, (r[head.indexOf(k.toLowerCase())] ?? "").replace(/^'(?=[=+\-@])/, "")]));
    Object.assign(e, { id: e.id || crypto.randomUUID(), amount: Number(e.amount), fee: Number(e.fee) || 0, tags: e.tags ? e.tags.split(" ") : [] });
    if (e.date.length === 10) e.date += "T12:00";
    if (!e.loanId) delete e.loanId;
    return e;
  });
}

function pickFile(accept, use) {
  const input = document.createElement("input");
  input.type = "file"; input.accept = accept;
  input.onchange = async () => {
    try { await use(await input.files[0].text()); } catch (error) { alert("That file could not be read: " + error.message); }
  };
  input.click();
}

const writeEntries = list => save(Promise.all(list.map(e => F.setDoc(ref("tx", e.id), e))));
const removeEntries = list => save(Promise.all(list.map(e => F.deleteDoc(ref("tx", e.id)))));

async function restore(text) {
  const data = JSON.parse(text), meta = data.meta;
  if (!Array.isArray(data.tx) || !data.tx.every(goodEntry) || !meta?.opening) throw new Error("not an SD-Xpences backup");
  if (meta.categories?.list.some(c => !/^#[0-9a-f]{6}$/i.test(c.color)) || meta.loans?.list.some(l => !goodId(l.id))) throw new Error("the backup has been altered");
  if (!confirm(`Replace everything with this backup of ${data.tx.length} entries?`)) return;
  const keep = new Set(data.tx.map(e => e.id));
  await removeEntries((await readAll()).filter(e => !keep.has(e.id)));
  await writeEntries(data.tx);
  for (const d of DOCS) await save(meta[d] ? F.setDoc(ref("meta", d), meta[d]) : F.deleteDoc(ref("meta", d)));
  alert("Backup restored");
}

async function importCsv(text) {
  const list = fromCsv(text);
  if (!list.length || !list.every(goodEntry)) throw new Error("check the date, type, amount and wallet columns");
  if (!confirm(`Import ${list.length} entries?`)) return;
  const { opening: current = {} } = await readMeta();
  for (const w of list.flatMap(e => [e.wallet, e.to]).filter(Boolean)) current[w] ??= 0;
  await put("opening", current);
  await writeEntries(list);
  alert("Imported");
}

const today = () => new Date().toLocaleDateString("en-CA");
window.addEventListener("click", ev => {
  const hit = s => ev.target.closest(s);
  if (name === "history") {
    if (hit("[data-move]")) { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + Number(hit("[data-move]").dataset.move), 1); calDay = null; renderCalendar(); }
    else if (hit("[data-day]")) { calDay = hit("[data-day]").dataset.day; renderCalendar(); }
    else if (hit("#btn-calendar-view")) renderCalendar();
    return;
  }
  if (name !== "data_backup") return;
  let action;
  if (hit("#btn-backup")) action = async () => download(`sd-xpences-backup-${today()}.json`, JSON.stringify({ tx: await readAll(), meta: await readMeta() }), "application/json");
  else if (hit("#btn-csv")) action = async () => download(`sd-xpences-${today()}.csv`, "\uFEFF" + toCsv(await readAll()), "text/csv");
  else if (hit("#btn-restore")) action = () => pickFile(".json", restore);
  else if (hit("#sdx-import")) action = () => pickFile(".csv", importCsv);
  else if (hit("#btn-confirm-all")) action = async () => {
    await removeEntries(await readAll());
    for (const d of DOCS) await save(F.deleteDoc(ref("meta", d)));
    go("first_time_setup");
  };
  if (action) { ev.preventDefault(); ev.stopImmediatePropagation(); Promise.resolve(action()).catch(e => alert(e.message)); }
}, true);

if (name === "data_backup") $("#btn-csv").insertAdjacentHTML("afterend", '<button type="button" id="sdx-import" style="width:100%;margin:12px 0;padding:16px;border-radius:22px;border:1px solid #2b4bb8">Import CSV</button>');

// ---- Toasts, search filter page, calculator and desktop Home ----
function notify(message, undo) { sessionStorage.setItem("sdxToast", JSON.stringify({ message, undo })); }
window.sdxUndo = async entry => { await save(F.setDoc(ref("tx", entry.id), entry)); window.sdxToast("Transaction restored"); };

function matches(e, f) {
  const day = e.date.slice(0, 10);
  return (!f.wallet || e.wallet === f.wallet || e.to === f.wallet) && (!f.cats.length || f.cats.includes(e.category))
    && (!f.from || day >= f.from) && (!f.to || day <= f.to) && e.amount >= (f.min || 0) && e.amount <= (f.max || Infinity)
    && `${e.note} ${label(e)} ${e.wallet} ${(e.tags || []).join(" ")}`.toLowerCase().includes(f.q.toLowerCase());
}

if (name === "history") {
  $("#btn-sort").insertAdjacentHTML("afterend", '<button type="button" id="sdx-filters" style="padding:8px 12px;border-radius:99px;border:1px solid #2b4bb8">Filters</button><button type="button" id="sdx-clear" hidden style="padding:8px 12px">Clear</button>');
  window.addEventListener("click", ev => {
    if (ev.target.closest("#sdx-filters")) go("history_search_filter");
    if (ev.target.closest("#sdx-clear")) { sessionStorage.removeItem("sdxFilter"); renderHistory(); }
  });
}

if (name === "history_search_filter") {
  const f = JSON.parse(sessionStorage.getItem("sdxFilter") || "null") || { q: "", range: "", from: "", to: "", wallet: "", cats: [], min: "", max: "" };
  const search = $('input[type="search"]'), [min, max] = $$('input[type="number"]');
  const group = label => $(`section[aria-label="${label}"] > div`);
  const dates = group("Date range"), walletBox = group("Wallet filter"), catBox = group("Categories");
  dates.insertAdjacentHTML("afterend", '<div id="sdx-dates" hidden style="gap:8px;margin-top:8px"><input type="date" id="sdx-d1" style="background:#111a33;color:#fff;border-radius:12px"><input type="date" id="sdx-d2" style="background:#111a33;color:#fff;border-radius:12px"></div>');
  const chipLook = dates.children[1].className;
  const chip = (text, data) => { const b = document.createElement("button"); b.type = "button"; b.className = chipLook; b.textContent = text; Object.assign(b.dataset, data); return b; };
  const ranges = [["This Month", "month"], ["This Week", "week"], ["Last 30 Days", "30"], ["Custom Range", "custom"]];
  const day = d => d.toLocaleDateString("en-CA");
  const draw = () => {
    dates.replaceChildren(...ranges.map(([t, v]) => chip(t, { range: v })));
    walletBox.replaceChildren(chip("All", { wallet: "" }), ...wallets().map(w => chip(w, { wallet: w })));
    catBox.replaceChildren(...categories.map(c => chip(c.name, { cat: c.name })));
    $$("[data-range], [data-wallet], [data-cat]").forEach(b => {
      const on = b.dataset.range !== undefined ? b.dataset.range === f.range : b.dataset.wallet !== undefined ? b.dataset.wallet === f.wallet : f.cats.includes(b.dataset.cat);
      b.style.outline = on ? "2px solid #00d4ff" : "none";
    });
    $("#sdx-dates").style.display = f.range === "custom" ? "flex" : "none";
  };
  for (const n of $$("body *").filter(n => !n.children.length && !["SCRIPT", "STYLE"].includes(n.tagName))) {
    if (/^Apply Filters/.test(n.textContent.trim())) n.textContent = "Apply Filters";
    else if (/৳\s?7,750|৳–/.test(n.textContent)) n.textContent = "";
  }
  search.value = f.q; min.value = f.min; max.value = f.max; $("#sdx-d1").value = f.from; $("#sdx-d2").value = f.to;
  draw();
  window.sdxRedraw = draw;
  window.addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    const d = b.dataset, text = b.textContent.trim();
    const mine = d.range !== undefined || d.wallet !== undefined || d.cat !== undefined || /Reset|Apply/.test(text);
    if (!mine) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    if (d.range !== undefined) {
      f.range = f.range === d.range ? "" : d.range;
      const now = new Date(), back = n => day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
      f.from = f.range === "month" ? day(new Date(now.getFullYear(), now.getMonth(), 1)) : f.range === "week" ? back(6) : f.range === "30" ? back(29) : "";
      f.to = f.range && f.range !== "custom" ? day(now) : "";
    } else if (d.wallet !== undefined) f.wallet = d.wallet;
    else if (d.cat !== undefined) f.cats = f.cats.includes(d.cat) ? f.cats.filter(c => c !== d.cat) : [...f.cats, d.cat];
    else if (/Reset/.test(text)) { sessionStorage.removeItem("sdxFilter"); return location.reload(); }
    else {
      Object.assign(f, { q: search.value.trim(), min: Number(min.value) || "", max: Number(max.value) || "" });
      if (f.range === "custom") Object.assign(f, { from: $("#sdx-d1").value, to: $("#sdx-d2").value });
      sessionStorage.setItem("sdxFilter", JSON.stringify(f));
      return go("history");
    }
    draw();
  }, true);
}

// The keypad opens on top of the Add page, so nothing already typed is lost.
if (name === "add_transaction") {
  $('[aria-label="Quick amount adjustments"]').insertAdjacentHTML("beforebegin", '<button type="button" id="sdx-calc" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:12px;border-radius:999px;font-weight:700;color:#fff;background:linear-gradient(90deg,#2563ff,#0891b2);box-shadow:0 6px 18px rgba(37,99,255,.45)"><span class="material-symbols-outlined">calculate</span>Open calculator</button>');
  $("#sdx-calc").addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.id = "sdx-keypad"; frame.title = "Calculator";
    frame.src = `calculator_keypad_${theme}_mode.html`;
    frame.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0;z-index:999";
    document.body.append(frame);
  });
  window.addEventListener("message", ev => {
    if (ev.origin !== location.origin || !ev.data?.sdxCalc) return;
    if (ev.data.value > 0) $("#tx-amount").value = ev.data.value;
    $("#sdx-keypad")?.remove();
    showSaveLabel();
    updateFee();
  });
}
if (name === "calculator_keypad") {
  window.addEventListener("click", ev => {
    const done = ev.target.closest("#calc-done"), close = ev.target.closest('[aria-label="Close keypad"]');
    if (!done && !close) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    if (window.parent !== window) parent.postMessage({ sdxCalc: true, value: done ? Number($("#calc-result").textContent) : 0 }, location.origin);
    else go("add_transaction");
  }, true);
  const chips = $("#calc-expr").closest("section").previousElementSibling;
  if (chips) chips.style.display = "none";
}
if (name === "edge_states") window.addEventListener("click", ev => { if (/retry|try again/i.test(ev.target.closest("button")?.textContent || "")) location.reload(); });

function renderDesktop() {
  const t = totals(month()), bal = balances(), main = $("main");
  const [total, summary] = $$("main > div:first-of-type > section");
  $("p", total).textContent = taka(Object.values(bal).reduce((a, b) => a + b, 0));
  total.lastElementChild.innerHTML = wallets().map(w => between(esc(w), taka(bal[w]))).join("");
  [...summary.children].forEach((c, i) => { c.lastElementChild.lastElementChild.textContent = [`+${taka(t.inc)}`, `-${taka(t.exp)}`, taka(t.inc - t.exp)][i]; });
  const [recent, plans] = $$("main > div:last-of-type > section");
  recent.lastElementChild.innerHTML = [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map(row).join("") || "<p>No transactions yet</p>";
  [...plans.children].slice(1).forEach(c => c.remove());
  const lines = [...Object.entries(budgets.cats).map(([c, v]) => [`${c} budget`, t.cats[c] || 0, v]), ...goals.map(g => [`${g.name} goal`, g.saved, g.target])];
  plans.insertAdjacentHTML("beforeend", lines.map(([n, a, b]) => `<div>${between(esc(n), `${taka(a)} / ${taka(b)}`)}${bar(a, b)}</div>`).join("") || "<p>No budgets or goals yet</p>");
}

// ---- bKash charges (checked December 2026; change these numbers if bKash changes its rates) ----
function bkashFee(type, amount) {
  // Some rates depend on how much was already sent this way in the current month.
  const used = sum(entries.filter(e => e.feeType === type && e.id !== editId && e.date.startsWith(month())).map(e => e.amount));
  const total = used + amount;
  let fee = 0;
  if (type === "send") fee = amount <= 50 ? 0 : total <= 25000 ? 5 : 10;
  if (type === "priyoSend") fee = amount <= 50 || total <= 25000 ? 0 : total <= 50000 ? 5 : 10;
  if (type === "priyoAgent") {
    const cheap = Math.min(amount, Math.max(0, 50000 - used));
    fee = cheap * 0.01395 + (amount - cheap) * 0.0185;
  }
  if (type === "agent") fee = amount * 0.0185;
  if (type === "atm") fee = amount * 0.0149;
  if (type === "bank") fee = amount * 0.01;
  if (type === "brac") fee = amount * 0.0125;
  return Math.round(fee * 100) / 100;
}
function updateFee() {
  const select = $("#sdx-fee-type");
  if (!select) return;
  select.hidden = tab === "income";
  if (tab === "income") select.value = "custom";
  // Charges only apply to money leaving bKash (Add Money is the free way in).
  const source = tab === "transfer" ? $("#sdx-from")?.value : pick.wallet;
  if (!["custom", "addMoney"].includes(select.value) && source !== "bKash") { select.value = "custom"; feeInput.value = ""; }
  if (select.value === "custom") return;
  const amount = Number($("#tx-amount").value) || 0;
  feeInput.value = amount > 0 ? bkashFee(select.value, amount) : "";
}
function chooseFee() {
  const type = $("#sdx-fee-type").value;
  if (type === "custom") { feeInput.value = ""; return feeInput.focus(); }
  if (type !== "addMoney") {
    if (tab === "transfer") {
      $("#sdx-from").value = "bKash";
      if ($("#sdx-to").value === "bKash") $("#sdx-to").value = "Cash";
    } else { pick.wallet = "bKash"; markWallet(); }
  }
  updateFee();
}

// ---- Daily spending on Home: a day, a week (Saturday to Friday) or a month ----
const daily = JSON.parse(sessionStorage.sdxDaily || "null") || { mode: "week", date: "", pick: "" };
const isoDay = d => d.toLocaleDateString("en-CA");
function showDaily(changes) {
  Object.assign(daily, changes);
  sessionStorage.sdxDaily = JSON.stringify(daily);
  renderDaily();
}
function moveDaily(step) {
  const d = new Date((daily.date || isoDay(new Date())) + "T00:00");
  if (daily.mode === "month") d.setMonth(d.getMonth() + step, 1);
  else d.setDate(d.getDate() + step * (daily.mode === "week" ? 7 : 1));
  showDaily({ date: isoDay(d), pick: "" });
}
function renderDaily() {
  const card = $$('section[aria-label="Spending analytics"] > article')[1];
  if (!card.dataset.daily) {
    card.dataset.daily = "1";
    card.addEventListener("click", ev => {
      const move = ev.target.closest("[data-step]"), bar = ev.target.closest("[data-date]"), item = ev.target.closest("li[data-id]");
      if (move) moveDaily(Number(move.dataset.step));
      else if (bar) showDaily({ pick: bar.dataset.date });
      else if (item) { sessionStorage.setItem("sdxId", item.dataset.id); go("transaction_details"); }
    });
    card.addEventListener("change", ev => showDaily({ [ev.target.dataset.key]: ev.target.value, pick: "" }));
  }
  const today = isoDay(new Date()), base = new Date((daily.date || today) + "T00:00");
  let first = new Date(base), count = 1;
  if (daily.mode === "week") { first.setDate(base.getDate() - (base.getDay() + 1) % 7); count = 7; }
  if (daily.mode === "month") { first = new Date(base.getFullYear(), base.getMonth(), 1); count = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate(); }
  const days = Array.from({ length: count }, (_, i) => {
    const d = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i), key = isoDay(d);
    return { d, key, v: totals(key).exp };
  });
  const total = sum(days.map(x => x.v)), peak = Math.max(1, ...days.map(x => x.v)), top = days.find(x => x.v === peak);
  // Average over the days that have happened, not the ones still to come.
  const passed = days.filter(x => x.key <= today).length || 1;
  const chosen = days.some(x => x.key === daily.pick) ? daily.pick : count === 1 ? days[0].key : days.some(x => x.key === today) ? today : (top || days[0]).key;
  const title = count === 1 ? dmy(first) : count === 7 ? `${dmy(first)} – ${dmy(days[6].d)}` : first.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const short = n => "৳" + (n >= 10000 ? +(n / 1000).toFixed(1) + "k" : Math.round(n));
  const look = "background:#111a33;color:#fff;border:1px solid #2b4bb8;border-radius:12px;padding:8px 10px;min-width:0";
  const items = entries.filter(e => e.date.startsWith(chosen) && (e.type === "expense" || e.fee > 0)).sort((a, b) => a.date.localeCompare(b.date));
  const scrolled = $("#sdx-bars", card)?.scrollLeft || 0;
  card.innerHTML = `<b>Daily spending</b>
    <div style="display:flex;gap:8px;margin:10px 0">
      <select data-key="mode" aria-label="View" style="${look};flex:1">${[["day", "Day"], ["week", "Week"], ["month", "Month"]].map(([v, t]) => `<option value="${v}" ${daily.mode === v ? "selected" : ""}>${t}</option>`).join("")}</select>
      <input data-key="date" type="date" aria-label="Go to date" value="${isoDay(base)}" style="${look};flex:1.4"></div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
      <button type="button" data-step="-1" aria-label="Previous" style="${look};padding:6px 14px">‹</button>
      <span style="text-align:center;font-weight:700">${title}</span>
      <button type="button" data-step="1" aria-label="Next" style="${look};padding:6px 14px">›</button></div>
    <div style="display:flex;justify-content:space-between;gap:8px;margin:12px 0;font-size:13px">
      <span>Total<br><b>${taka(total)}</b></span>${count > 1 ? `<span>Average a day<br><b>${taka(Math.round(total / passed))}</b></span><span>Highest<br><b>${total ? `${taka(peak)} · ${top.d.getDate()}` : "–"}</b></span>` : ""}</div>
    ${count > 1 ? `<div id="sdx-bars" style="display:flex;gap:6px;align-items:flex-end;overflow-x:auto;padding-bottom:4px">${days.map(x => `<button type="button" data-date="${x.key}" style="flex:1 0 ${count === 7 ? "0" : "34px"};display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;height:140px;border-radius:10px;font-size:10px;background:${x.key === chosen ? "rgba(0,212,255,.16)" : "transparent"}">
      <span>${x.v ? short(x.v) : ""}</span><span style="width:70%;height:${x.v / peak * 80}px;min-height:3px;border-radius:6px;background:linear-gradient(#00d4ff,#2563ff)"></span>
      <span>${count === 7 ? x.d.toLocaleDateString("en-US", { weekday: "short" }) : ""}<br><b>${x.d.getDate()}</b></span></button>`).join("")}</div>` : ""}
    <p style="margin-top:10px;font-weight:700">${dmy(chosen + "T00:00")}: ${taka(totals(chosen).exp)}</p>
    <ul>${items.map(row).join("") || "<li style=\"opacity:.7\">Nothing spent on this day</li>"}</ul>`;
  // In month view, keep the chosen day in sight.
  const bars = $("#sdx-bars", card);
  if (bars) {
    const bar = $(`[data-date="${chosen}"]`, bars);
    bars.scrollLeft = scrolled || bar.offsetLeft - bars.offsetLeft - bars.clientWidth / 2;
  }
}
