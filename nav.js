// Front-end navigation between the Stitch screens. No data is saved yet.
(() => {
  const page = location.pathname.split("/").pop().replace(".html", "");
  const theme = page.includes("_light") ? "light" : "dark";
  const name = page.replace(/_(dark|light)_mode$/, "");
  try { localStorage.sdxTheme = theme; } catch {}
  const file = (n, t = theme) => `${n}_${t}_mode.html`;
  const go = n => { location.href = file(n); };

  // Sign-in and saving need app.js. Say so clearly if it cannot run.
  const warn = msg => {
    const box = document.createElement("div");
    box.textContent = msg;
    box.style.cssText = "position:fixed;inset:0 0 auto;z-index:9999;padding:16px;visibility:visible;background:#b91c1c;color:#fff;font:600 15px/1.4 system-ui;text-align:center";
    document.body.append(box);
  };
  if (location.protocol === "file:") return warn("Sign-in cannot work when a file is opened directly. In VS Code, right-click index.html and choose Open with Live Server.");
  setTimeout(() => { if (!window.sdxReady) warn("The app could not load Firebase. Check your internet, then refresh."); }, 10000);

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("../sw.js");

  // Toasts, including ones saved just before a page change, plus offline and online notices.
  window.sdxToast = (message, undo) => {
    const box = document.createElement("div");
    box.setAttribute("role", "status");
    box.style.cssText = "position:fixed;left:16px;right:16px;bottom:104px;max-width:420px;margin:auto;z-index:9998;display:flex;gap:12px;justify-content:space-between;padding:14px 18px;border-radius:18px;background:#101a3d;color:#fff;border:1px solid #2b6bff;box-shadow:0 14px 40px rgba(0,20,90,.55);font:600 14px system-ui";
    box.textContent = message;
    if (undo) {
      const button = document.createElement("button");
      button.textContent = "Undo";
      button.style.color = "#38bdf8";
      button.onclick = () => { box.remove(); window.sdxUndo?.(undo); };
      box.append(button);
    }
    document.body.append(box);
    setTimeout(() => box.remove(), 5000);
  };
  const pending = sessionStorage.getItem("sdxToast");
  if (pending) { sessionStorage.removeItem("sdxToast"); const t = JSON.parse(pending); sdxToast(t.message, t.undo); }
  addEventListener("offline", () => sdxToast("You're offline. Changes are saved on this device."));
  addEventListener("online", () => sdxToast("Back online. Syncing now."));

  // Water-drop cursor glow for mouse and touchpad users.
  if (matchMedia("(pointer: fine)").matches) {
    const glow = document.createElement("div");
    glow.style.cssText = "position:fixed;width:28px;height:28px;margin:-14px 0 0 -14px;border:2px solid #38bdf8;border-radius:50%;pointer-events:none;z-index:10000;box-shadow:0 0 18px #2563ff;transition:transform .15s;left:-50px;top:-50px";
    document.body.append(glow);
    addEventListener("pointermove", e => { glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px"; });
    addEventListener("pointerdown", () => { glow.style.transform = "scale(1.8)"; });
    addEventListener("pointerup", () => { glow.style.transform = ""; });
  }

  if (name === "splash") setTimeout(() => location.replace(file("sign_in")), 800);

  // Developer credit.
  if (["splash", "sign_in", "more", "settings"].includes(name)) {
    const credit = document.createElement("p");
    credit.textContent = "Developed by Shuvro Deb";
    credit.style.cssText = "text-align:center;font:600 13px system-ui;opacity:.75;padding:16px 0;width:100%";
    if (name === "splash") credit.style.cssText += ";position:fixed;left:0;right:0;bottom:env(safe-area-inset-bottom,0px);z-index:60;color:" + (theme === "light" ? "#08102b" : "#e8eeff");
    (document.querySelector("main") || document.body).append(credit);
  }

  // Skeleton placeholders, shown until app.js has the real data (see app.css).
  const shapes = {
    home: ["hero", "row", "card", "card", "line", "line"],
    history: ["title", "bar", "row", "line", "line", "line", "line"],
    reports: ["title", "bar", "hero", "card", "card"],
    more: ["title", "bar", "line", "line", "line", "line", "line", "line"]
  }[name];
  if (shapes && !document.documentElement.classList.contains("sdx-ready")) {
    const skeleton = document.createElement("div");
    skeleton.id = "sdx-skel";
    skeleton.setAttribute("aria-hidden", "true");
    skeleton.innerHTML = ["head", ...shapes].map(kind => `<div class="sk-${kind}">${kind === "row" ? "<i></i><i></i><i></i>" : ""}</div>`).join("");
    document.documentElement.append(skeleton);
  }

  // First match wins. Patterns are tested against the visible text and icon names of what was tapped.
  const routes = [
    [/^(light_mode|dark_mode)$|^(light|dark) mode/i, () => location.replace(file(name, theme === "dark" ? "light" : "dark"))],
    [/^(close|arrow_back|cancel)\b/i, () => (history.length > 1 ? history.back() : go("home"))],
    [/^home\b/i, () => go(innerWidth >= 1024 ? "desktop_home" : "home")],
    [/^(history\b|see all|view all)/i, () => go("history")],
    [/^(bar_chart\s*)?reports/i, () => go(innerWidth >= 1024 ? "desktop_reports" : "reports")],
    [/^(apps\s*)?more$/i, () => go("more")],
    [/^add( add transaction)?$/i, () => go("add_transaction")],
    [/budgets (monthly|&)|^pie_chart budgets/i, () => go("budgets")],
    [/savings goals/i, () => go("savings_goals")],
    [/lent & borrowed/i, () => go("lent_borrowed")],
    [/^(payments )?wallets/i, () => go("wallets")],
    [/^(category )?categories/i, () => go("categories")],
    [/data & backup/i, () => go("data_backup")],
    [/^(tune )?settings/i, () => go("settings")],
    [/^(search|filter_list|tune)$/i, () => name === "history" && go("history_search_filter")],
  ];

  document.addEventListener("click", e => {
    const el = e.target.closest("a, button, .cursor-pointer");
    if (!el) return;
    if (el.matches('a[href="#"], a:not([href])')) e.preventDefault();
    const text = el.innerText.replace(/\s+/g, " ").trim();
    if (el.id === "theme-switch") return location.replace(file(name, theme === "dark" ? "light" : "dark"));
    if (el.matches('a[href^="#wallet-"], a[data-extra]')) { e.preventDefault(); return go("wallets"); }
    // Buttons inside a pop-up close the pop-up; they must not change the page.
    if (el.closest('dialog, [role="dialog"], [id*="modal"], [id*="sheet-modal"]')) return;
    const route = routes.find(([re]) => re.test(text));
    if (route) { e.preventDefault(); route[1](); }
    else if (name === "history" && el.matches(".cursor-pointer")) go("transaction_details");
  });
})();
