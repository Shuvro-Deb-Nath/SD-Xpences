// Keeps a copy of the app so it opens without internet. Change VERSION after editing files.
const VERSION = "sdx-v6";
const LOCAL = ["./", "index.html", "app.js", "app.css", "nav.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "screens/add_transaction_dark_mode.html", "screens/add_transaction_light_mode.html", "screens/budgets_dark_mode.html", "screens/budgets_light_mode.html", "screens/calculator_keypad_dark_mode.html", "screens/calculator_keypad_light_mode.html", "screens/categories_dark_mode.html", "screens/categories_light_mode.html", "screens/custom_cursor_touchpad.html", "screens/data_backup_dark_mode.html", "screens/data_backup_light_mode.html", "screens/delete_confirmation_dark_mode.html", "screens/delete_confirmation_light_mode.html", "screens/desktop_home_dark_mode.html", "screens/desktop_home_light_mode.html", "screens/desktop_reports_dark_mode.html", "screens/desktop_reports_light_mode.html", "screens/edge_states_dark_mode.html", "screens/edge_states_light_mode.html", "screens/first_time_setup_dark_mode.html", "screens/first_time_setup_light_mode.html", "screens/history_dark_mode.html", "screens/history_light_mode.html", "screens/history_search_filter_dark_mode.html", "screens/history_search_filter_light_mode.html", "screens/home_dark_mode.html", "screens/home_light_mode.html", "screens/lent_borrowed_dark_mode.html", "screens/lent_borrowed_light_mode.html", "screens/more_dark_mode.html", "screens/more_light_mode.html", "screens/reports_dark_mode.html", "screens/reports_light_mode.html", "screens/savings_goals_dark_mode.html", "screens/savings_goals_light_mode.html", "screens/settings_dark_mode.html", "screens/settings_light_mode.html", "screens/sign_in_dark_mode.html", "screens/sign_in_light_mode.html", "screens/splash_dark_mode.html", "screens/splash_light_mode.html", "screens/toast_notifications_dark_mode.html", "screens/toast_notifications_light_mode.html", "screens/transaction_details_dark_mode.html", "screens/transaction_details_light_mode.html", "screens/wallets_dark_mode.html", "screens/wallets_light_mode.html", "screens/images/image_1.png"];
const EXTERNAL = ["https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block", "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@600;700&display=swap", "https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap", "https://fonts.googleapis.com/css2?family=Ubuntu:wght@400;600&display=swap", "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js", "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js", "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js"];
const ASSET_HOSTS = ["www.gstatic.com", "cdn.tailwindcss.com", "cdn.jsdelivr.net", "cdnjs.cloudflare.com", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", e => e.waitUntil((async () => {
  const cache = await caches.open(VERSION);
  await cache.addAll(LOCAL.map(url => new Request(url, { cache: "reload" })));
  await Promise.allSettled(EXTERNAL.map(async url => {
    const res = await fetch(url).catch(() => fetch(url, { mode: "no-cors" }));
    await cache.put(url, res);
  }));
  self.skipWaiting();
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key !== VERSION) await caches.delete(key);
  await self.clients.claim();
})()));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url), own = url.origin === location.origin;
  // Sign-in and database traffic is left alone.
  if (e.request.method !== "GET" || (!own && !ASSET_HOSTS.includes(url.hostname))) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const saved = await cache.match(e.request, { ignoreSearch: own });
    if (!own && saved) return saved;
    const update = fetch(e.request).then(res => {
      if (res.ok || res.type === "opaque") cache.put(e.request, res.clone());
      return res;
    });
    // Our own files open from the saved copy at once, and refresh in the background.
    if (saved) { e.waitUntil(update.catch(() => {})); return saved; }
    return update;
  })());
});
