const CACHE_NAME = "amal-shell-v11";
const SHELL_FILES = ["./","./doctor_dashboard.html","./doctor_login.html","./index.html","./login_Patient.html","./Patient_booking_page.html","./html/doctor_dashboard.html","./html/doctor_login.html","./html/index.html","./html/login_Patient.html","./html/Patient_booking_page.html","./css/amal-accessibility.css","./css/booking-style.css","./css/dashboard-style.css","./css/login_style.css","./css/main-style.css","./js/amal-core.js","./js/amal-ui.js","./js/booking-i18n.js","./js/booking-page.js","./js/booking-store.js","./js/doctor-auth.js","./js/doctor-dashboard.js","./js/doctor-i18n.js","./js/doctor-login-feedback.js","./js/doctor-login-i18n.js","./js/emergency-contacts.js","./js/index-i18n.js","./js/index-page.js","./js/patient-auth.js","./js/patient-data.js","./js/patient-i18n.js","./js/pwa.js","./js/reminder-popups.js","./js/bot/medical-assistant.js","./manifest.json","./assets/icon.svg"];
self.addEventListener("install", event => { event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_FILES))); self.skipWaiting(); });
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("amal-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const relative = "./" + url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (!SHELL_FILES.includes(relative)) return;
  event.respondWith(fetch(event.request).then(response => {
    if (response.ok) { const copy = response.clone(); event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy))); }
    return response;
  }).catch(async () => (await caches.match(event.request)) || (await caches.match(relative)) || Response.error()));
});
